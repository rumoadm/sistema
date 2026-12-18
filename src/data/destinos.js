import destinos from './destinos.json'

export const DESTINOS = destinos

/** Remove acentos para comparar slug ↔ id (ex.: Setúbal → setubal). */
export function normalizeSlug(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
}

export function destinoPais(code) {
  if (!code) return null
  return DESTINOS.find((item) => item.tipo === 'pais' && item.pais === code) || null
}

export function destinoCidadePt(slugOrId) {
  const slug = normalizeSlug(slugOrId)
  if (!slug) return null
  return DESTINOS.find((item) => item.tipo === 'cidade' && item.pais === 'PT' && item.slug === slug) || null
}

export function destinosAssetUrl(arquivo) {
  if (!arquivo) return ''
  return `${import.meta.env.BASE_URL}${arquivo}`
}
