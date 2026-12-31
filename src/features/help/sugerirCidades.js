import { AEROPORTO_LABEL, CIDADES_PT, cidadePtById } from '../../data/cidades-pt'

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

export const CITY_SUGGEST_HIDDEN_INTRO =
  'Escolhemos estas cidades considerando sua área de trabalho e o orçamento informado.'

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
  if (Array.isArray(answers.partyWho)) return answers.partyWho.includes('filhos')
  return answers.party === 'filhos' || answers.party === 'ambos'
}

function areaLabel(answers) {
  return String(answers.job || answers.area || '').trim()
}

function airportShort(city) {
  return AEROPORTO_LABEL[city.aeroporto_mais_proximo] || city.aeroporto_mais_proximo || ''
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

function cityReasonVisible(city, answers, index, ids) {
  const area = areaLabel(answers)
  const sustain = answers.sustain
  const airport = airportShort(city)
  if (sustain === 'emprego' && area) {
    const hooks = {
      porto: `Porto concentra vagas em ${area} e tem boa ligação ao aeroporto${airport ? ` (${airport})` : ''}.`,
      braga: `Braga costuma ser porta de entrada com vida mais tranquila — útil enquanto você organiza ${area}.`,
      aveiro: `Aveiro fica entre Porto e Lisboa, com indústria e serviços para quem busca ${area}.`,
      leiria: `Leiria tem polo industrial e logístico — opção para ${area} fora dos grandes centros.`,
      viseu: `Viseu oferece ritmo menor no interior, com opções em comércio e serviços ligados a ${area}.`,
      lisboa: `Lisboa concentra empresas em ${area}, com mais concorrência e oferta de transporte.`,
    }
    if (hooks[city.id]) return hooks[city.id]
  }
  if (sustain === 'remoto') {
    const hooks = {
      braga: 'Interior com custo de vida costuma ser mais baixo — ajuda quem trabalha remoto.',
      viseu: 'Cidade menor no centro, boa para quem precisa de foco e internet estável.',
      aveiro: 'Tamanho intermediário, entre praia e Porto — bom para rotina remota.',
      porto: 'Mais serviços e voos no aeroporto — prático para viajar quando precisar.',
    }
    if (hooks[city.id]) return hooks[city.id]
  }
  if (airport) {
    return `${city.nome} tem acesso facilitado pelo aeroporto ${airport}.`
  }
  if (city.comunidade_brasileira === 'grande') {
    return `${city.nome} tem comunidade brasileira grande — rede de apoio no começo.`
  }
  return index === 0 ? buildReason(answers, ids) : `Opção ${index + 1} na lista para comparar perfil e custo de vida.`
}

function cityReasonHidden(city, answers, index) {
  const area = areaLabel(answers)
  const sustain = answers.sustain
  const airport = airportShort(city)
  if (sustain === 'emprego' && area) {
    const hooks = {
      porto: `Mercado variado para ${area} e voos internacionais${airport ? ` via ${airport}` : ''}.`,
      braga: `Cidade compacta no norte — boa para começar a rede em ${area}.`,
      aveiro: `Meio-termo entre grandes polos, com indústria e universidade.`,
      leiria: `Polo industrial na região central — alternativa a capitais.`,
      viseu: `Interior com qualidade de vida — opção para reorganizar a rotina.`,
      lisboa: `Maior concentração de empresas em ${area} — compare concorrência e ritmo.`,
    }
    if (hooks[city.id]) return hooks[city.id]
  }
  if (sustain === 'remoto' && airport) {
    return `Boa ligação a ${airport} para viagens pontuais.`
  }
  if (sustain === 'estudo') {
    return city.id === 'coimbra' || city.id === 'braga'
      ? 'Tradição universitária e vida de estudante.'
      : 'Compare oferta de cursos e tamanho da cidade.'
  }
  if (sustain === 'empreender') {
    return city.id === 'porto' || city.id === 'lisboa'
      ? 'Ecossistema de startups e serviços para negócios.'
      : 'Custo operacional costuma ser menor que nas capitais.'
  }
  if (airport) return `Acesso ao aeroporto ${airport}.`
  if (city.comunidade_brasileira === 'grande') return 'Comunidade brasileira grande na região.'
  const fallbacks = [
    'Tamanho intermediário — equilíbrio entre serviços e ritmo.',
    'Opção no norte com boa infraestrutura.',
    'Alternativa para comparar distâncias e estilo de vida.',
  ]
  return fallbacks[index] || fallbacks[fallbacks.length - 1]
}

/**
 * Sugere até 3 cidades com base nas respostas do formulário.
 * @returns {{ city: object, reason: string, notice: string|null, hiddenIntro?: boolean }[]}
 */
export function sugerirCidades(answers = {}, catalog = CIDADES_PT, options = {}) {
  const hidden = Boolean(options.hidden)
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
    ids = ['braga', 'porto', 'aveiro']
  }

  ids = pickThree(ids, kids)

  const sharedReason = hidden ? null : buildReason(answers, ids)
  const notice = kids
    ? hidden
      ? 'Com filhos, compare também opções maiores na cidade — um quarto sozinho costuma não bastar.'
      : 'Com filhos, compare também o custo de um T2/T3 na cidade — o valor de um quarto sozinho costuma não bastar.'
    : null

  return ids
    .map((id) => byId[id])
    .filter(Boolean)
    .map((city, index) => ({
      city,
      reason: hidden
        ? cityReasonHidden(city, answers, index)
        : cityReasonVisible(city, answers, index, ids) || sharedReason,
      notice: index === 0 ? notice : null,
      hiddenIntro: hidden && index === 0,
    }))
}