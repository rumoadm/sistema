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
  const [size, setSize] = useState({ w: 0, h: 0 })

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
    if (!node) return undefined

    const update = () => {
      const w = Math.round(node.clientWidth)
      const h = Math.round(node.clientHeight)
      setSize((prev) => (prev.w === w && prev.h === h ? prev : { w, h }))
    }

    update()
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(update) : null
    observer?.observe(node)
    window.addEventListener('resize', update)
    return () => {
      observer?.disconnect()
      window.removeEventListener('resize', update)
    }
  }, [])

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
        {ready && size.w > 0 && size.h > 0 ? (
          <iframe
            title={title}
            src={src}
            width={size.w}
            height={size.h}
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
