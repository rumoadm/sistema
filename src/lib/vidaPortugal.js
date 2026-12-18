import dados from '../data/vida-em-portugal.json'
import { formatEuroCentimos } from './portugalCards'

const CIDADE_TARIFA = {
  lisboa: 'Lisboa',
  porto: 'Porto',
  braga: 'Braga',
}

export function vidaPortugal() {
  return dados
}

export function formatPctAbs(pct) {
  return Math.abs(Number(pct)).toLocaleString('pt-BR', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 1,
  })
}

/** Adapta subiu/caiu/ficou estável ao sinal; usa módulo da %. */
export function fraseVariacao(pct, { plural = false } = {}) {
  const n = formatPctAbs(pct)
  if (pct > 0) return plural ? `subiram ${n}%` : `subiu ${n}%`
  if (pct < 0) return plural ? `caíram ${n}%` : `caiu ${n}%`
  return 'ficou estável'
}

export function tarifaCidadeKey(cityIdOrName) {
  if (!cityIdOrName) return null
  const raw = String(cityIdOrName)
  if (CIDADE_TARIFA[raw]) return CIDADE_TARIFA[raw]
  const found = Object.keys(dados.transporte.cidades).find(
    (nome) => nome.toLocaleLowerCase('pt') === raw.toLocaleLowerCase('pt'),
  )
  return found || null
}

export function tarifaCidade(key) {
  return dados.transporte.cidades[key] || null
}

export function transporteAnoAtual(now = new Date()) {
  return Number(dados.transporte.ano) >= now.getFullYear()
}

export function formatCentimosEuro(centimos, { hidden = false } = {}) {
  return formatEuroCentimos(centimos, { hidden })
}

export function totalBilhetes(dias, bilhetesPorDia, tarifaCentimos) {
  if (dias == null || bilhetesPorDia == null || tarifaCentimos == null) return null
  if (dias < 0 || bilhetesPorDia < 0 || tarifaCentimos < 0) return null
  return dias * bilhetesPorDia * tarifaCentimos
}

/** Em Braga, bilhete e passe devem ter a mesma contagem de coroas. */
export function bragaCoroasCompativeis(bilheteLabel, passeLabel) {
  const b = String(bilheteLabel).match(/(\d)\s*coroa/)?.[1]
  const p = String(passeLabel).match(/(\d)\s*coroa/)?.[1]
  if (!b || !p) return true
  return b === p
}

export function celtaPorAno(ano) {
  return dados.lazer.celta.find((row) => Number(row.ano) === Number(ano)) || null
}

export function anosCelta() {
  return dados.lazer.celta.map((row) => row.ano)
}

export function telHref(numero) {
  const digits = String(numero || '').replace(/\D/g, '')
  return digits ? `tel:${digits}` : null
}

export function faceSeguranca() {
  const { indicePaz } = dados.seguranca
  return {
    value: `${indicePaz.PT}º no Índice Global da Paz`,
    label: 'O que isso diz sobre o dia a dia?',
  }
}

export function faceSaude() {
  return {
    value: 'Onde buscar ajuda?',
    label: 'Emergência, consulta e remédios',
  }
}

export function faceTransporte(cityId) {
  const key = tarifaCidadeKey(cityId)
  if (key && tarifaCidade(key)) {
    return {
      value: key,
      label: 'Veja o preço do passe e do bilhete',
    }
  }
  return {
    value: 'Dá para viver sem carro?',
    label: 'Compare passes e trajetos',
  }
}

export function faceLazer() {
  return {
    value: 'Seu próximo fim de semana',
    label: 'Praia, montanha ou uma viagem à Espanha?',
  }
}
