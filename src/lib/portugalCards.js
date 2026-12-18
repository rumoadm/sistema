import cards from '../data/portugal-cards.json'

export const MESES_PT = [
  'janeiro',
  'fevereiro',
  'março',
  'abril',
  'maio',
  'junho',
  'julho',
  'agosto',
  'setembro',
  'outubro',
  'novembro',
  'dezembro',
]

const CIDADE_PARA_CLIMA = {
  braga: 'Braga',
  lisboa: 'Lisboa',
  porto: 'Porto',
  faro: 'Faro',
  aveiro: 'Aveiro',
  coimbra: 'Coimbra',
  viseu: 'Viseu',
  setubal: 'Setúbal',
  leiria: 'Leiria',
}

export function portugalCards() {
  return cards
}

export function salarioPortugal() {
  return cards.salario
}

/** Mínimo continental do JSON unificado (região + ano). */
export function salarioMinimoPtCentimos() {
  const n = Number(cards.salario?.minimoMensalBrutoCentimos)
  return Number.isFinite(n) && n > 0 ? n : null
}

export function salarioFontePt() {
  return cards.salario?.fonte || null
}

export function salarioAnoAtual(now = new Date()) {
  return Number(cards.salario?.ano) === now.getFullYear()
}

export function formatEuroCentimos(centimos, { hidden = false } = {}) {
  if (hidden) return '€ ••••'
  const v = Number(centimos) / 100
  if (!Number.isFinite(v)) return '—'
  return v.toLocaleString('pt-PT', { style: 'currency', currency: 'EUR' })
}

export function parseEuroInput(raw) {
  if (raw == null || String(raw).trim() === '') return null
  const normalized = String(raw)
    .trim()
    .replace(/\s/g, '')
    .replace(/€/g, '')
    .replace(/\./g, '')
    .replace(',', '.')
  const n = Number(normalized)
  if (!Number.isFinite(n) || n < 0) return null
  return Math.round(n * 100)
}

export function percentualGasto(gastoCentimos, baseCentimos) {
  if (gastoCentimos == null || baseCentimos == null || baseCentimos <= 0) return null
  return (gastoCentimos * 100) / baseCentimos
}

export function formatPercentualPt(pct) {
  if (pct == null || !Number.isFinite(pct)) return null
  return `${pct.toLocaleString('pt-BR', { minimumFractionDigits: 0, maximumFractionDigits: 1 })}%`
}

export function climaCidadeKey(cityIdOrName) {
  if (!cityIdOrName) return null
  const raw = String(cityIdOrName)
  if (CIDADE_PARA_CLIMA[raw]) return CIDADE_PARA_CLIMA[raw]
  const found = Object.keys(cards.clima.cidades).find(
    (nome) => nome.toLocaleLowerCase('pt') === raw.toLocaleLowerCase('pt'),
  )
  return found || null
}

export function climaCidades() {
  return Object.keys(cards.clima.cidades)
}

export function climaDados(cidadeKey) {
  return cards.clima.cidades[cidadeKey] || null
}

export function formatTemp(n) {
  return Number(n).toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })
}

export function dicaClimaMes(serie, mesIndex) {
  if (!serie?.media?.length) return 'Compare a mínima com a máxima para decidir se vale levar uma camada extra de roupa.'
  let frio = 0
  let quente = 0
  serie.media.forEach((v, i) => {
    if (v < serie.media[frio]) frio = i
    if (v > serie.media[quente]) quente = i
  })
  if (mesIndex === frio) {
    return 'Antes de alugar, pergunte se a casa tem aquecimento e como ele é cobrado.'
  }
  if (mesIndex === quente) {
    return 'Pergunte se o quarto recebe sol à tarde e se tem ventilação.'
  }
  return 'Compare a mínima com a máxima para decidir se vale levar uma camada extra de roupa.'
}

export function textoChuva(mesNome, dias) {
  if (dias < 1) {
    return `Em ${mesNome}, a média é de menos de um dia de chuva.`
  }
  const arred = Math.round(dias)
  return `Em ${mesNome}, costuma chover em cerca de ${arred} dias. Isso não significa que chova o dia inteiro.`
}

function zonedParts(date, timeZone) {
  const fmt = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  })
  const map = {}
  for (const part of fmt.formatToParts(date)) {
    if (part.type !== 'literal') map[part.type] = part.value
  }
  return {
    year: Number(map.year),
    month: Number(map.month),
    day: Number(map.day),
    hour: Number(map.hour),
    minute: Number(map.minute),
    second: Number(map.second),
  }
}

/** Instantâneo UTC correspondente a um horário de parede no fuso. */
export function wallTimeToUtc(year, month, day, hour, minute, timeZone) {
  const wanted = Date.UTC(year, month - 1, day, hour, minute, 0)
  let guess = wanted
  for (let i = 0; i < 4; i += 1) {
    const got = zonedParts(new Date(guess), timeZone)
    const gotMs = Date.UTC(got.year, got.month - 1, got.day, got.hour, got.minute, got.second)
    const delta = wanted - gotMs
    guess += delta
    if (delta === 0) break
  }
  return new Date(guess)
}

export function formatHora(date, timeZone) {
  return new Intl.DateTimeFormat('pt-BR', {
    timeZone,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(date)
}

export function formatHoraCurta(date, timeZone) {
  const p = zonedParts(date, timeZone)
  return `${String(p.hour).padStart(2, '0')}h`
}

/** Diferença em horas inteiras (destino − referência), com datas completas. */
export function diferencaHoras(date, destinoZone, referenciaZone) {
  const a = zonedParts(date, destinoZone)
  const b = zonedParts(date, referenciaZone)
  const aMs = Date.UTC(a.year, a.month - 1, a.day, a.hour, a.minute)
  const bMs = Date.UTC(b.year, b.month - 1, b.day, b.hour, b.minute)
  return Math.round((aMs - bMs) / 3_600_000)
}

export function rotuloDiferenca(horas) {
  const n = Math.abs(horas)
  const unidade = n === 1 ? 'hora' : 'horas'
  if (horas > 0) return `${n} ${unidade} à frente`
  if (horas < 0) return `${n} ${unidade} atrás`
  return 'mesmo horário'
}

export function diaRelativo(origemParts, destinoParts) {
  const o = Date.UTC(origemParts.year, origemParts.month - 1, origemParts.day)
  const d = Date.UTC(destinoParts.year, destinoParts.month - 1, destinoParts.day)
  const diff = Math.round((d - o) / 86_400_000)
  if (diff === 1) return 'amanhã'
  if (diff === -1) return 'ontem'
  return null
}

/**
 * Snapshot de horários BR × PT no mesmo instante.
 * Nunca trata a hora do dispositivo como Brasília — usa o fuso do JSON.
 */
export function snapshotFusos(now = new Date(), { origemZone } = {}) {
  const destino = cards.curiosidades.fusoDestino
  const referencia = origemZone || cards.curiosidades.fusoReferencia
  const horaExemplo = Number(cards.curiosidades.horaExemplo) || 20

  const partsDestino = zonedParts(now, destino)
  const partsRef = zonedParts(now, referencia)
  const diff = diferencaHoras(now, destino, referencia)

  const exemploUtc = wallTimeToUtc(
    partsDestino.year,
    partsDestino.month,
    partsDestino.day,
    horaExemplo,
    0,
    destino,
  )
  const convertidoParts = zonedParts(exemploUtc, referencia)
  const relativo = diaRelativo(partsDestino, convertidoParts)

  return {
    destinoZone: destino,
    referenciaZone: referencia,
    horaPT: formatHora(now, destino),
    horaBR: formatHora(now, referencia),
    horaExemplo: `${String(horaExemplo).padStart(2, '0')}h`,
    horaConvertida: formatHoraCurta(exemploUtc, referencia),
    convertidoRelativo: relativo,
    diferenca: diff,
    rotuloDiff: rotuloDiferenca(diff),
    partsDestino,
    partsRef,
    fontes: cards.curiosidades.fontes,
  }
}

export { cards as portugalCardsRaw, zonedParts }
