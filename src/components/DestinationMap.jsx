import { geoCidadePt, geoPais, osmBrowseUrl, osmEmbedSrc } from '../data/geo'
import './destination-map.css'

/**
 * Mapa OpenStreetMap embutido (sem chave de API).
 * variant: world | region | city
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
  let lat = latProp
  let lon = lonProp
  let bbox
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
      bbox = mapVariant === 'world' ? country.worldBbox : country.regionBbox
      zoom = mapVariant === 'world' ? 4 : 7
    }
  }

  if (lat == null || lon == null) return null

  const src = osmEmbedSrc({ lat, lon, variant: mapVariant, bbox })
  const browse = osmBrowseUrl({ lat, lon, zoom })
  const label = title || 'Mapa do destino'

  return (
    <figure className={`destino-map ${className}`.trim()}>
      <div className="destino-map-frame">
        <iframe
          title={label}
          src={src}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          sandbox="allow-scripts allow-same-origin allow-popups"
        />
      </div>
      <figcaption className="destino-map-cap">
        <span>{label}</span>
        <a href={browse} target="_blank" rel="noopener noreferrer">
          Abrir no OpenStreetMap
        </a>
      </figcaption>
    </figure>
  )
}
