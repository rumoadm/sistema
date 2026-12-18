import { useEffect, useRef, useState } from 'react'
import { geoCidadePt, geoPais, mapEmbedSrc, osmBrowseUrl } from '../data/geo'
import './destination-map.css'

/**
 * Mapa embutido com rótulos em português (sem chave de API).
 * variant: world | region | city
 * O iframe só monta quando a faixa entra na tela, para a página abrir mais leve.
 */
export function DestinationMap({
  countryCode,
  cityId,
  lat: latProp,
  lon: lonProp,
  variant = 'city',
  title,
  className = '',
}) {
  const frameRef = useRef(null)
  const [ready, setReady] = useState(false)

  let lat = latProp
  let lon = lonProp
  let place
  let zoom = 12
  let mapVariant = variant

  if (cityId) {
    const city = geoCidadePt(cityId)
    if (city) {
      lat = city.lat
      lon = city.lon
      mapVariant = 'city'
      zoom = 12
    }
  } else if (countryCode) {
    const country = geoPais(countryCode)
    if (country) {
      lat = country.lat
      lon = country.lon
      place = country.label
      zoom = mapVariant === 'world' ? 4 : 7
    }
  }

  useEffect(() => {
    const node = frameRef.current
    if (!node || ready) return undefined

    if (typeof IntersectionObserver === 'undefined') {
      setReady(true)
      return undefined
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return
        setReady(true)
        observer.disconnect()
      },
      { rootMargin: '120px 0px', threshold: 0.01 },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [ready])

  if (lat == null || lon == null) return null

  const src = mapEmbedSrc({ lat, lon, variant: mapVariant, place })
  const browse = osmBrowseUrl({ lat, lon, zoom })
  const label = title || 'Mapa do destino'
  const compact = className.split(/\s+/).includes('is-compact')

  return (
    <figure className={`destino-map ${className}`.trim()}>
      <div className="destino-map-frame" ref={frameRef}>
        {ready ? (
          <iframe
            title={label}
            src={src}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            sandbox="allow-scripts allow-same-origin allow-popups"
          />
        ) : (
          <div className="destino-map-skel" aria-hidden="true">
            <span>Mapa</span>
          </div>
        )}
      </div>
      <figcaption className="destino-map-cap">
        {compact ? (
          <span>Onde fica no mapa</span>
        ) : (
          <span>{label}</span>
        )}
        <a href={browse} target="_blank" rel="noopener noreferrer">
          Abrir mapa completo
        </a>
      </figcaption>
    </figure>
  )
}
