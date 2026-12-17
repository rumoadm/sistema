function fold(value) {
  return value
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLocaleLowerCase('pt-BR')
    .trim()
}

export async function statesForCity(name) {
  const query = String(name || '').trim()
  if (query.length < 3) return []
  const response = await fetch(`https://brasilapi.com.br/api/cptec/v1/cidade/${encodeURIComponent(query)}`)
  if (!response.ok) return []
  const list = await response.json()
  if (!Array.isArray(list)) return []
  const wanted = fold(query)
  const codes = list
    .filter((item) => fold(item.nome || '') === wanted)
    .map((item) => item.estado)
    .filter(Boolean)
  return [...new Set(codes)]
}
