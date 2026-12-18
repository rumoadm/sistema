import { CIDADES_PT, cidadePtById } from '../../data/cidades-pt'

const incomeAte5 = new Set(['ate2', 'ate5'])
const incomeAcima10 = new Set(['ate20', 'acima20', '10a20', '20a30', 'acima30'])

const incomeLabel = {
  ate2: 'até R$ 2 mil',
  ate5: 'até R$ 5 mil',
  ate10: 'até R$ 10 mil',
  ate20: 'até R$ 20 mil',
  acima20: 'acima de R$ 20 mil',
  '10a20': 'R$ 10 a 20 mil',
  '20a30': 'R$ 20 a 30 mil',
  acima30: 'acima de R$ 30 mil',
}

function norm(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
}

export function isTechOrOfficeArea(text) {
  const t = norm(text)
  if (!t) return false
  return /(tech|tecnolog|software|ti\b|inform|market|escrit|admin|digital|dados|data|dev|program|design|rh\b|comercial|vendas|financ|contab|jurid|juríd|gestao|gestão|produto|ux\b|ui\b)/.test(
    t,
  )
}

export function isIndustryArea(text) {
  const t = norm(text)
  if (!t) return false
  return /(industr|constru|oficio|ofício|logist|logíst|fabric|fábric|mecan|mecân|eletr|obra|soldad|operador|producao|produção|manutenc|manutenç|armazem|armazém)/.test(
    t,
  )
}

function withKids(answers) {
  return answers.party === 'filhos' || answers.party === 'ambos'
}

function areaLabel(answers) {
  return String(answers.job || answers.area || '').trim()
}

function uniqueIds(ids) {
  const seen = new Set()
  const out = []
  for (const id of ids) {
    if (!id || seen.has(id)) continue
    if (!cidadePtById(id)) continue
    seen.add(id)
    out.push(id)
  }
  return out
}

function pickThree(ids, kids) {
  let list = uniqueIds(ids)
  if (kids) {
    list = uniqueIds(['braga', 'aveiro', ...list])
  }
  while (list.length < 3) {
    for (const fallback of ['braga', 'porto', 'aveiro', 'viseu', 'leiria']) {
      if (list.length >= 3) break
      if (!list.includes(fallback)) list.push(fallback)
    }
    break
  }
  return list.slice(0, 3)
}

function buildReason(answers, ids) {
  const parts = []
  const sustain = answers.sustain
  const area = areaLabel(answers)
  const income = answers.income
  const kids = withKids(answers)

  if (sustain === 'emprego') {
    if (area) parts.push(`você vai procurar emprego em ${area}`)
    else parts.push('você vai procurar emprego')
  } else if (sustain === 'remoto') {
    parts.push('você trabalha (ou pretende trabalhar) remoto')
  } else if (sustain === 'empreender') {
    parts.push('você pretende empreender')
  } else if (sustain === 'estudo') {
    parts.push('sua rota envolve estudo')
  } else {
    parts.push('você ainda está decidindo a rota')
  }

  if (income && income !== 'pular' && incomeLabel[income]) {
    parts.push(`informou renda ${incomeLabel[income]}`)
  }

  if (kids) {
    parts.push('vai com filhos (priorizei cidades costuma mais tranquilas para começar)')
  }

  const names = ids.map((id) => cidadePtById(id)?.nome).filter(Boolean)
  if (!parts.length) {
    return `Sugeridas para comparar: ${names.join(', ')}.`
  }
  return `Sugerida porque ${parts.join(' e ')}.`
}

/**
 * Sugere até 3 cidades com base nas respostas do formulário.
 * Função pura e testável.
 * @returns {{ city: object, reason: string, notice: string|null }[]}
 */
export function sugerirCidades(answers = {}, catalog = CIDADES_PT) {
  const byId = Object.fromEntries(catalog.map((city) => [city.id, city]))
  const area = areaLabel(answers)
  const kids = withKids(answers)
  const sustain = answers.sustain
  const income = answers.income

  let ids = []

  if (sustain === 'emprego') {
    if (isIndustryArea(area)) {
      ids = ['aveiro', 'leiria', 'braga']
    } else {
      // escritório/tecnologia ou área ainda genérica
      ids = ['braga', 'porto', 'aveiro']
    }
  } else if (sustain === 'remoto') {
    if (incomeAte5.has(income)) {
      ids = ['braga', 'viseu', 'aveiro']
    } else if (incomeAcima10.has(income)) {
      ids = ['porto', 'lisboa', 'braga']
    } else {
      ids = ['braga', 'porto', 'aveiro']
    }
  } else if (sustain === 'empreender') {
    ids = ['porto', 'braga', 'lisboa']
  } else {
    // indeciso, estudo, sem rota
    ids = ['braga', 'porto', 'aveiro']
  }

  ids = pickThree(ids, kids)

  const reason = buildReason(answers, ids)
  const notice = kids
    ? 'Com filhos, compare também o custo de um T2/T3 na cidade — o valor de um quarto sozinho costuma não bastar.'
    : null

  return ids
    .map((id) => byId[id])
    .filter(Boolean)
    .map((city) => ({
      city,
      reason,
      notice,
    }))
}
