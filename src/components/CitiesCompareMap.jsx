import { useEffect, useMemo, useRef, useState } from 'react'
import { geoCidadePt, mapCompareEmbedSrc, osmBrowsePointsUrl } from '../data/geo'
import './destination-map.css'

/**
 * Um mapa só, com as cidades da comparação ligadas.
 * cities: [{ id, nome }]
 */
export function CitiesCompareMap({ cities = [], title = 'Distância entre as cidades' }) {
  const frameRef = useRef(null)
  const [ready, setReady] = useState(false)

  const points = useMemo(
    () =>
      cities
        .map((city) => {
          const geo = geoCidadePt(city.id)
          if (!geo) return null
          return { ...geo, nome: city.nome }
        })
        .filter(Boolean),
    [cities],
  )

  const src = useMemo(() => mapCompareEmbedSrc(points), [points])
  const browse = useMemo(() => osmBrowsePointsUrl(points), [points])
  const names = points.map((p) => p.nome).join(' · ')

  useEffect(() => {
    setReady(false)
  }, [src])

  useEffect(() => {
    const node = frameRef.current
    if (!node || ready || !src) return undefined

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
  }, [ready, src])

  if (!src) return null

  return (
    <figure className="destino-map is-compare">
      <div className="destino-map-frame" ref={frameRef}>
        {ready ? (
          <iframe
            title={title}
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
        <span>{names || title}</span>
        <a href={browse} target="_blank" rel="noopener noreferrer">
          Abrir mapa completo
        </a>
      </figcaption>
    </figure>
  )
}
