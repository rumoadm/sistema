import { useEffect, useRef, useState } from 'react'
import { geoCidadePt, geoPais, mapEmbedSrc, osmBrowseUrl } from '../data/geo'
import './destination-map.css'

/**
 * Mapa embutido com rótulos em português (sem chave de API).
 * variant: world | region | city
 * No mapa-múndi, a foto aparece na hora e o iframe carrega por baixo.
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
  const eager = variant === 'world'
  const [ready, setReady] = useState(false)
  const [loadedSrc, setLoadedSrc] = useState(null)
  const [failedPreview, setFailedPreview] = useState(null)
  const [size, setSize] = useState({ w: 0, h: 0 })
  const [stable, setStable] = useState(false)

  let lat = latProp
  let lon = lonProp
  let place
  let zoom = 12
  let mapVariant = variant
  let preview = null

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
      if (mapVariant === 'world' && country.previewMundo) {
        preview = `${import.meta.env.BASE_URL}${country.previewMundo}`
      }
    }
  }

  const src = lat != null && lon != null ? mapEmbedSrc({ lat, lon, variant: mapVariant, place }) : null
  const mapLoaded = loadedSrc === src
  const fotoOk = failedPreview !== preview
  const sized = size.w > 0 && size.h > 0
  const showFrame = sized && stable && (eager || ready)

  useEffect(() => {
    const node = frameRef.current
    if (!node) return undefined

    let visto = { w: 0, h: 0 }
    let timer = 0
    const update = () => {
      const w = Math.round(node.clientWidth)
      const h = Math.round(node.clientHeight)
      if (w < 1 || h < 1) return
      if (w === visto.w && h === visto.h) return
      visto = { w, h }
      setStable(false)
      window.clearTimeout(timer)
      timer = window.setTimeout(() => {
        setSize({ w, h })
        setStable(true)
      }, 120)
    }

    update()
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(update) : null
    observer?.observe(node)
    window.addEventListener('resize', update)
    return () => {
      window.clearTimeout(timer)
      observer?.disconnect()
      window.removeEventListener('resize', update)
    }
  }, [])

  useEffect(() => {
    setLoadedSrc(null)
  }, [size.w, size.h])

  useEffect(() => {
    const node = frameRef.current
    if (!node || ready || eager) return undefined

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
  }, [ready, eager])

  if (lat == null || lon == null) return null

  const browse = osmBrowseUrl({ lat, lon, zoom })
  const label = title || 'Mapa do destino'
  const compact = className.split(/\s+/).includes('is-compact')
  const mostrarFoto = Boolean(preview && fotoOk && !mapLoaded)

  return (
    <figure className={`destino-map ${className}`.trim()}>
      <div className="destino-map-frame" ref={frameRef}>
        {mostrarFoto ? (
          <img
            className="destino-map-foto"
            src={preview}
            alt=""
            decoding="async"
            fetchPriority="high"
            onError={() => setFailedPreview(preview)}
          />
        ) : null}
        {showFrame ? (
          <iframe
            key={`${size.w}x${size.h}`}
            title={label}
            src={src}
            width={size.w}
            height={size.h}
            loading={preview ? 'eager' : 'lazy'}
            referrerPolicy="no-referrer-when-downgrade"
            sandbox="allow-scripts allow-same-origin allow-popups"
            onLoad={() => setLoadedSrc(src)}
          />
        ) : mostrarFoto ? null : (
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
