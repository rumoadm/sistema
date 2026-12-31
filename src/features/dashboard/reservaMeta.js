import { portugal } from '../../data/countries/portugal'
import { trabalhoPortugal } from '../../data/trabalho/portugal'
import { partyHas, partyWhoOf } from '../action/plan'

export const COTACAO_PADRAO = 6.12
export const COTACAO_DATA = '2026-12-17'

const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro']

const TETO_RENDA = {
  ate2: 2000,
  ate5: 5000,
  ate10: 10000,
  ate20: 20000,
  acima20: 30000,
  '10a20': 20000,
  '20a30': 30000,
  acima30: 40000,
}

function primeiroEuro(texto) {
  const match = String(texto || '').match(/(\d+(?:[.,]\d+)?)/)
  if (!match) return 0
  return Number(match[1].replace(',', '.'))
}

function secaoCasa() {
  return portugal.portrait?.sections?.find((section) => section.id === 'casa') || null
}

export function custosPortugal() {
  const casa = secaoCasa()
  const aluguel = casa?.painel?.blocos
    ?.find((bloco) => bloco.titulo === 'Aluguel')
    ?.cards?.find((card) => card.id === 'apartamento')
  const visto = trabalhoPortugal.cenarios?.['emprego-sem-area']?.custos?.find((item) => item.nome === 'Taxa do visto')
  return {
    aluguel: primeiroEuro(aluguel?.valor),
    contas: primeiroEuro(casa?.painel?.destaque?.valor),
    visto: primeiroEuro(visto?.valor),
  }
}

export function pessoasDoPlano(answers = {}) {
  const who = partyWhoOf(answers)
  const adultos = 1 + (partyHas(answers, 'conjuge') ? 1 : 0)
  const filhos = who.includes('filhos') ? Math.max(1, Number(answers.kids) || 1) : 0
  return { adultos, filhos }
}

export function familiaDeReferencia(adultos, filhos) {
  return Number(adultos) === 2 && Number(filhos) === 0
}

export function parseCotacao(value) {
  const bruto = String(value || '').trim()
  const texto = bruto.includes(',') ? bruto.replace(/\./g, '').replace(',', '.') : bruto
  const numero = Number(texto)
  if (!Number.isFinite(numero) || numero <= 0) return 0
  return Math.round(numero * 100) / 100
}

export function formatCotacao(value) {
  return Number(value || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

export function formatEuro(value) {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 0,
  })
    .format(Number(value) || 0)
    .replace(/\s/g, ' ')
}

export function custosIniciais(answers = {}) {
  const base = custosPortugal()
  const pessoas = pessoasDoPlano(answers)
  return {
    adultos: pessoas.adultos,
    filhos: pessoas.filhos,
    meses: 3,
    aluguelEur: base.aluguel,
    contasEur: base.contas,
    caucaoEur: base.aluguel * 2,
    vistoEur: base.visto,
    passagensBrl: 0,
    outrosEur: 0,
  }
}

export function totalEuro(custos) {
  const meses = Number(custos.meses) || 0
  const pessoas = (Number(custos.adultos) || 0) + (Number(custos.filhos) || 0)
  return (
    (Number(custos.aluguelEur) || 0) * meses +
    (Number(custos.contasEur) || 0) * meses +
    (Number(custos.caucaoEur) || 0) +
    (Number(custos.vistoEur) || 0) * pessoas +
    (Number(custos.outrosEur) || 0)
  )
}

export function metaEmReais(custos, cotacao) {
  const euro = totalEuro(custos)
  const taxa = Number(cotacao) || COTACAO_PADRAO
  return Math.round(euro * taxa) + (Number(custos.passagensBrl) || 0)
}

export function euroDaMeta(metaBrl, cotacao) {
  const taxa = Number(cotacao) || COTACAO_PADRAO
  if (!taxa) return 0
  return Math.round((Number(metaBrl) || 0) / taxa)
}

export function guardarPorMes(meta, salvo, meses) {
  const falta = Math.max(0, (Number(meta) || 0) - (Number(salvo) || 0))
  if (!falta) return 0
  const prazo = Number(meses)
  if (!Number.isFinite(prazo) || prazo <= 0) return falta
  return Math.ceil(falta / prazo)
}

export function dataDeChegada(falta, mensal, now = new Date()) {
  const restante = Math.max(0, Number(falta) || 0)
  const ritmo = Number(mensal) || 0
  if (!restante) return null
  if (ritmo <= 0) return null
  const meses = Math.ceil(restante / ritmo)
  const data = new Date(now.getFullYear(), now.getMonth() + meses, 1)
  return {
    meses,
    texto: `${MESES[data.getMonth()]} de ${data.getFullYear()}`,
  }
}

export function rendaAperta(mensal, income) {
  const teto = TETO_RENDA[income]
  if (!teto || !mensal) return false
  return mensal > teto
}

export function itensCobertura(custos, cotacao) {
  const taxa = Number(cotacao) || COTACAO_PADRAO
  const pessoas = (Number(custos.adultos) || 0) + (Number(custos.filhos) || 0)
  const meses = Number(custos.meses) || 0
  const itens = [
    { id: 'vistos', label: 'Vistos', brl: Math.round((Number(custos.vistoEur) || 0) * pessoas * taxa) },
    { id: 'passagens', label: 'Passagens', brl: Number(custos.passagensBrl) || 0 },
    { id: 'caucao', label: 'Caução', brl: Math.round((Number(custos.caucaoEur) || 0) * taxa) },
  ]
  for (let mes = 1; mes <= meses; mes += 1) {
    itens.push({
      id: `mes-${mes}`,
      label: `${mes}º mês`,
      brl: Math.round(((Number(custos.aluguelEur) || 0) + (Number(custos.contasEur) || 0)) * taxa),
    })
  }
  if (Number(custos.outrosEur) > 0) {
    itens.push({ id: 'outros', label: 'Outros', brl: Math.round(Number(custos.outrosEur) * taxa) })
  }
  const meta = metaEmReais(custos, taxa)
  const soma = itens.reduce((total, item) => total + item.brl, 0)
  if (itens.length && soma !== meta) itens[itens.length - 1].brl += meta - soma
  let acumulado = 0
  return itens.map((item) => {
    acumulado += item.brl
    return { ...item, ate: acumulado }
  })
}

export function formatDataCotacao(iso = COTACAO_DATA) {
  const [ano, mes, dia] = String(iso).split('-')
  if (!ano || !mes || !dia) return iso
  return `${dia}/${mes}/${ano}`
}

export function hojeIso(now = new Date()) {
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
}

export function formatDataCurta(iso) {
  const [ano, mes, dia] = String(iso || '').split('-')
  if (!ano || !mes || !dia) return ''
  return `${dia}/${mes}/${ano}`
}
