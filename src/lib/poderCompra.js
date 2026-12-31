import dados from '../data/poder-de-compra-2026.json'
import { salarioFontePt, salarioMinimoPtCentimos, salarioPortugal } from './portugalCards'

const PREFS_PREFIX = 'rumo.poderCompra.prefs.'

const ORDEM_F = ['good', 'serum', 'nike-f', 'air', 'vie', 'iphone', 'gasolina', 'sauvage', 'spider', 'nike-m', 'gt']
const ORDEM_M = ['sauvage', 'spider', 'nike-m', 'air', 'gt', 'iphone', 'gasolina', 'good', 'serum', 'nike-f', 'vie']
const ORDEM_MISTA = ['good', 'sauvage', 'serum', 'spider', 'nike-f', 'air', 'gt', 'vie', 'nike-m', 'iphone', 'gasolina']

export function poderCompraDados() {
  return dados
}

export function salarioCentavos(pais) {
  if (pais === 'PT') {
    const unificado = salarioMinimoPtCentimos()
    if (unificado != null) return unificado
  }
  const raw = dados.salarios?.[pais]?.centavos
  const n = Number(raw)
  return Number.isFinite(n) && n > 0 ? n : null
}

export function salarioFonte(pais) {
  if (pais === 'PT') return salarioFontePt() || dados.salarios?.PT?.fonte || null
  return dados.salarios?.[pais]?.fonte || null
}

export function salariosNoPeriodo(now = new Date()) {
  const sal = salarioPortugal()
  if (sal?.ano && now.getFullYear() > Number(sal.ano)) return false
  const fim = dados.validadeSalarios
  if (!fim) return Number(sal?.ano) === now.getFullYear()
  const limite = new Date(`${fim}T23:59:59`)
  return Number.isFinite(limite.getTime()) && now <= limite
}

export function rotuloAnoExemplo() {
  const ano = String(dados.validadeSalarios || dados.atualizadoEm || '').slice(0, 4)
  return ano ? `Exemplo de ${ano}` : 'Exemplo histórico'
}

/** Preço ÷ salário × 100. Arredonda só na formatação. */
export function percentualSalario(precoCentavos, salario) {
  if (precoCentavos == null || salario == null || salario <= 0) return null
  return (precoCentavos * 100) / salario
}

export function formatPercentual(pct) {
  if (pct == null || !Number.isFinite(pct) || pct <= 0) return 'menos de 0,01%'
  if (pct < 0.01) return 'menos de 0,01%'
  if (pct < 0.1) {
    return `${pct.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}%`
  }
  return `${pct.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%`
}

export function formatSalariosInteiros(pct) {
  if (pct == null || !Number.isFinite(pct)) return null
  return (pct / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

export function formatDinheiro(centavos, pais) {
  const v = Number(centavos) / 100
  if (!Number.isFinite(v)) return '—'
  if (pais === 'BR') {
    return v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
  }
  const numero = v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  return `€ ${numero}`
}

/** Até 100%: "92,5% do salário". Acima disso: "1,8 salário" ou "8 salários". */
export function formatPesoSalario(pct) {
  if (pct == null || !Number.isFinite(pct) || pct <= 0) return 'menos de 0,01% do salário'
  if (pct <= 100) return `${formatPercentual(pct)} do salário`
  const salarios = Math.round((pct / 100) * 10) / 10
  const texto = salarios.toLocaleString('pt-BR', {
    minimumFractionDigits: Number.isInteger(salarios) ? 0 : 1,
    maximumFractionDigits: 1,
  })
  return `${texto} ${salarios < 2 ? 'salário' : 'salários'}`
}

export function percentualImposto(produto, pais) {
  const raw = produto?.impostoPct?.[pais]
  if (raw == null || raw === '') return null
  const n = Number(raw)
  return Number.isFinite(n) && n >= 0 ? n : null
}

export function temImposto(produto) {
  return percentualImposto(produto, 'BR') != null && percentualImposto(produto, 'PT') != null
}

export function formatImposto(produto, pais) {
  const pct = percentualImposto(produto, pais)
  if (pct == null) return null
  if (produto?.impostoEstimativa?.[pais]) {
    const numero = Number.isInteger(pct)
      ? String(pct)
      : pct.toLocaleString('pt-BR', { maximumFractionDigits: 1 })
    return `cerca de ${numero}%`
  }
  const base = formatPercentual(pct)
  return produto?.impostoAte?.[pais] ? `até ${base}` : base
}

function mesmoDia(iso, now) {
  if (!iso) return false
  const d = new Date(iso)
  if (!Number.isFinite(d.getTime())) return false
  return (
    d.getUTCFullYear() === now.getUTCFullYear() &&
    d.getUTCMonth() === now.getUTCMonth() &&
    d.getUTCDate() === now.getUTCDate()
  )
}

/**
 * Preço cheio por padrão. Oferta só com data final válida
 * ou rechecagem do dia (ofertas sem data).
 */
export function precoResolvido(produto, pais, now = new Date()) {
  const regular = produto?.precoCentavos?.[pais]
  if (regular == null) return null
  const oferta = produto.ofertaCentavos
  if (!oferta || oferta[pais] == null) {
    return { centavos: regular, oferta: false, condicao: null }
  }
  const fim = pais === 'BR' ? oferta.fimBR : oferta.fimPT
  if (fim) {
    const fimDate = new Date(fim)
    if (Number.isFinite(fimDate.getTime()) && now <= fimDate) {
      return { centavos: oferta[pais], oferta: true, condicao: oferta.condicao || null }
    }
    return { centavos: regular, oferta: false, condicao: null }
  }
  if (oferta.rechecadoEm && mesmoDia(oferta.rechecadoEm, now)) {
    return { centavos: oferta[pais], oferta: true, condicao: oferta.condicao || null }
  }
  return { centavos: regular, oferta: false, condicao: null }
}

export function estadoProduto(produto) {
  const br = produto?.precoCentavos?.BR
  const pt = produto?.precoCentavos?.PT
  if (br == null || pt == null) return 'incompleto'
  if (!produto?.fontes?.BR || !produto?.fontes?.PT || !produto?.atualizadoEm) return 'atualizando'
  return 'ok'
}

export function categoriasDisponiveis() {
  const cats = [...new Set(dados.produtos.map((p) => p.categoria))].sort((a, b) => a.localeCompare(b, 'pt'))
  return cats.includes('Tecnologia') ? ['Tecnologia', ...cats.filter((cat) => cat !== 'Tecnologia')] : cats
}

export function perfilSugestao(sex) {
  if (sex === 'feminino') return 'F'
  if (sex === 'masculino') return 'M'
  return 'T'
}

function ordemIds(perfil) {
  if (perfil === 'F') return ORDEM_F
  if (perfil === 'M') return ORDEM_M
  return ORDEM_MISTA
}

export function ordenarProdutos(produtos, { perfil = 'T', categorias = null } = {}) {
  let lista = [...produtos]
  if (categorias?.length) {
    const set = new Set(categorias)
    lista = lista.filter((p) => set.has(p.categoria))
  }
  const rank = new Map(ordemIds(perfil).map((id, i) => [id, i]))
  lista.sort((a, b) => {
    const ra = rank.has(a.id) ? rank.get(a.id) : 900
    const rb = rank.has(b.id) ? rank.get(b.id) : 900
    if (ra !== rb) return ra - rb
    return a.nome.localeCompare(b.nome, 'pt')
  })
  return lista
}

export function compararProduto(produto, now = new Date()) {
  const estado = estadoProduto(produto)
  if (estado !== 'ok') return { estado, produto }

  const salBR = salarioCentavos('BR')
  const salPT = salarioCentavos('PT')
  if (salBR == null || salPT == null) {
    return { estado: 'salario', produto }
  }

  const precoBR = precoResolvido(produto, 'BR', now)
  const precoPT = precoResolvido(produto, 'PT', now)
  if (!precoBR || !precoPT) {
    return { estado: 'incompleto', produto }
  }

  const pctBR = percentualSalario(precoBR.centavos, salBR)
  const pctPT = percentualSalario(precoPT.centavos, salPT)
  const escala = Math.max(100, pctBR, pctPT)

  return {
    estado: 'ok',
    produto,
    precoBR,
    precoPT,
    pctBR,
    pctPT,
    escala,
    salBR,
    salPT,
  }
}

export function lerPrefsPoderCompra(userId) {
  const key = `${PREFS_PREFIX}${userId || 'anon'}`
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return { mode: 'auto', categorias: [] }
    const parsed = JSON.parse(raw)
    return {
      mode: parsed.mode === 'all' || parsed.mode === 'custom' ? parsed.mode : 'auto',
      categorias: Array.isArray(parsed.categorias) ? parsed.categorias.filter(Boolean) : [],
    }
  } catch {
    return { mode: 'auto', categorias: [] }
  }
}

export function gravarPrefsPoderCompra(userId, prefs) {
  const key = `${PREFS_PREFIX}${userId || 'anon'}`
  try {
    localStorage.setItem(
      key,
      JSON.stringify({
        mode: prefs.mode || 'auto',
        categorias: prefs.categorias || [],
      }),
    )
  } catch {
    /* ignore */
  }
}
