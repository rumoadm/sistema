/** Coordenadas aproximadas do centro de cada cidade (WGS84). */
export const GEO_CIDADES_PT = {
  aveiro: { lat: 40.6405, lon: -8.6538 },
  braga: { lat: 41.5454, lon: -8.4265 },
  coimbra: { lat: 40.2033, lon: -8.4103 },
  faro: { lat: 37.0194, lon: -7.9322 },
  leiria: { lat: 39.7436, lon: -8.8071 },
  lisboa: { lat: 38.7223, lon: -9.1393 },
  porto: { lat: 41.1579, lon: -8.6291 },
  setubal: { lat: 38.5244, lon: -8.8882 },
  viseu: { lat: 40.6566, lon: -7.9122 },
}

/** Portugal no mapa-múndi (marcador no centro aproximado do país). */
export const GEO_PAISES = {
  PT: {
    lat: 39.5,
    lon: -8.0,
    label: 'Portugal',
    /** Vista ampla: Atlântico e Europa, para situar o país no mundo. */
    worldBbox: [-50, 15, 25, 62],
    /** Vista do país. */
    regionBbox: [-9.7, 36.8, -6.1, 42.2],
    /** Foto do mapa-múndi, mostrada enquanto o mapa interativo carrega. */
    previewMundo: 'mapas/portugal-mundo.webp',
  },
}

export function geoCidadePt(id) {
  return GEO_CIDADES_PT[id] || null
}

export function geoPais(code) {
  return GEO_PAISES[code] || null
}

/** Distância em linha reta (Haversine), em km. */
export function distanceKm(a, b) {
  if (!a || !b) return null
  const toRad = (deg) => (deg * Math.PI) / 180
  const r = 6371
  const dLat = toRad(b.lat - a.lat)
  const dLon = toRad(b.lon - a.lon)
  const lat1 = toRad(a.lat)
  const lat2 = toRad(b.lat)
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2
  return r * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h))
}

export function formatDistanceKm(km) {
  if (km == null || !Number.isFinite(km)) return null
  if (km < 10) return `${Math.round(km * 10) / 10} km`
  return `${Math.round(km)} km`
}

/** Pares únicos de distância entre as cidades selecionadas. */
export function cityDistancePairs(cities) {
  const pairs = []
  for (let i = 0; i < cities.length; i += 1) {
    for (let j = i + 1; j < cities.length; j += 1) {
      const left = cities[i]
      const right = cities[j]
      const a = geoCidadePt(left.id) || (left.lat != null ? left : null)
      const b = geoCidadePt(right.id) || (right.lat != null ? right : null)
      const km = distanceKm(a, b)
      if (km == null) continue
      pairs.push({
        from: left.nome,
        to: right.nome,
        km,
        label: formatDistanceKm(km),
      })
    }
  }
  return pairs
}

function cityBbox(lat, lon, pad = 0.18) {
  return [lon - pad, lat - pad * 0.7, lon + pad, lat + pad * 0.7]
}

/**
 * URL do embed OpenStreetMap (sem API key).
 * variant: world | region | city
 * Nota: os tiles Mapnik usam nomes locais (España, France…); para rótulos em PT use mapEmbedSrc.
 */
export function osmEmbedSrc({ lat, lon, variant = 'city', bbox }) {
  let box = bbox
  if (!box) {
    if (variant === 'world') box = [-50, 15, 25, 62]
    else if (variant === 'region') box = [-9.7, 36.8, -6.1, 42.2]
    else box = cityBbox(lat, lon)
  }
  const [minLon, minLat, maxLon, maxLat] = box
  const params = new URLSearchParams({
    bbox: `${minLon},${minLat},${maxLon},${maxLat}`,
    layer: 'mapnik',
    marker: `${lat},${lon}`,
  })
  return `https://www.openstreetmap.org/export/embed.html?${params.toString()}`
}

/**
 * Embed com rótulos em português (Google Maps, sem chave).
 * variant: world | region | city
 */
export function mapEmbedSrc({ lat, lon, variant = 'city', place }) {
  const zoom = variant === 'world' ? 4 : variant === 'region' ? 6 : 12
  const params = new URLSearchParams({
    q: place || `${lat},${lon}`,
    ll: `${lat},${lon}`,
    z: String(zoom),
    hl: 'pt',
    output: 'embed',
  })
  if (variant !== 'world') {
    params.set('markers', `${lat},${lon}`)
  }
  return `https://maps.google.com/maps?${params.toString()}`
}

export function osmBrowseUrl({ lat, lon, zoom = 12 }) {
  return `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lon}#map=${zoom}/${lat}/${lon}`
}

/**
 * Embed Google com as cidades ligadas (sem API key), para comparar distância no mapa.
 * points: [{ lat, lon }]
 */
export function mapCompareEmbedSrc(points) {
  if (!Array.isArray(points) || points.length < 2) return null
  const clean = points.filter((p) => p && Number.isFinite(p.lat) && Number.isFinite(p.lon))
  if (clean.length < 2) return null
  const [first, second, ...rest] = clean
  let daddr = `${second.lat},${second.lon}`
  for (const point of rest) {
    daddr += `+to:${point.lat},${point.lon}`
  }
  return `https://maps.google.com/maps?saddr=${first.lat},${first.lon}&daddr=${daddr}&hl=pt&output=embed`
}

/** Link OSM centrado na área que cobre as cidades. */
export function osmBrowsePointsUrl(points, zoom = 9) {
  if (!Array.isArray(points) || !points.length) return 'https://www.openstreetmap.org/'
  const clean = points.filter((p) => p && Number.isFinite(p.lat) && Number.isFinite(p.lon))
  if (!clean.length) return 'https://www.openstreetmap.org/'
  const lats = clean.map((p) => p.lat)
  const lons = clean.map((p) => p.lon)
  const midLat = (Math.min(...lats) + Math.max(...lats)) / 2
  const midLon = (Math.min(...lons) + Math.max(...lons)) / 2
  const span = Math.max(Math.max(...lats) - Math.min(...lats), Math.max(...lons) - Math.min(...lons))
  const z = span > 3 ? 7 : span > 1.2 ? 8 : zoom
  return `https://www.openstreetmap.org/#map=${z}/${midLat.toFixed(4)}/${midLon.toFixed(4)}`
}
