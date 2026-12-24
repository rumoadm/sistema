import { STUDY_FACULTIES } from '../../data/portugal/estudo'

const AREA_LABEL = {
  enemL: 'Linguagens',
  enemH: 'Humanas',
  enemN: 'Natureza',
  enemM: 'Matemática',
  enemR: 'Redação',
}

function scoreOf(answers, id) {
  const raw = String(answers?.[id] || '').trim().replace(',', '.')
  if (!raw) return null
  const value = Number(raw)
  return Number.isFinite(value) ? value : null
}

function fold(text) {
  return String(text || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
}

function matchingCourses(faculty, area) {
  const query = fold(area)
  if (!query || !faculty.courses?.length) return []
  return faculty.courses.filter((course) => fold(course.name).includes(query) || query.includes(fold(course.name)))
}

function yearFits(faculty, year) {
  if (!year) return false
  if (faculty.enemFrom && year < faculty.enemFrom) return false
  if (faculty.enemTo && year > faculty.enemTo) return false
  return true
}

function areaCheck(answers, areas, minimum) {
  const missing = []
  const low = []
  for (const id of areas) {
    const value = scoreOf(answers, id)
    if (value == null) missing.push(AREA_LABEL[id])
    else if (value < minimum) low.push(`${AREA_LABEL[id]} ${value}`)
  }
  return { missing, low }
}

function enemFit(faculty, answers, courses) {
  if (answers.enem !== 'sim') {
    return {
      tone: 'wait',
      text:
        faculty.id === 'iseg'
          ? 'Sem ENEM válido, o ISEG marca prova de Matemática na primeira fase. Na segunda fase essa prova não acontece.'
          : 'Sem a nota do ENEM, confira no edital se esta faculdade aceita outra prova.',
    }
  }

  const year = Number(answers.enemYear)
  if (!yearFits(faculty, year)) {
    const range =
      faculty.enemFrom && faculty.enemTo
        ? `${faculty.enemFrom} a ${faculty.enemTo}`
        : 'as edições aceitas no edital'
    return { tone: 'no', text: `O ENEM de ${answers.enemYear || 'ano não informado'} fica fora de ${range}.` }
  }

  if (faculty.id === 'iseg') {
    const math = scoreOf(answers, 'enemM')
    const writing = scoreOf(answers, 'enemR')
    if (math == null || writing == null) return { tone: 'wait', text: 'Faltam as notas de Matemática e Redação.' }
    const weighted = math * 0.8 + writing * 0.2
    const rounded = Math.round(weighted)
    if (weighted >= 700) {
      return { tone: 'ok', text: `A conta publicada dá ${rounded}. O mínimo é 700. Isso não garante a vaga.` }
    }
    return { tone: 'no', text: `A conta publicada dá ${rounded}, abaixo de 700. Ainda existe a prova de Matemática na primeira fase.` }
  }

  if (faculty.id === 'ualg') {
    const writing = scoreOf(answers, 'enemR')
    const others = ['enemL', 'enemH', 'enemN', 'enemM']
    const check = areaCheck(answers, others, 475)
    if (writing == null || check.missing.length) return { tone: 'wait', text: 'Faltam notas para conferir o mínimo do Algarve.' }
    if (writing < 500 || check.low.length) {
      return {
        tone: 'no',
        text: `O Algarve pede redação de pelo menos 500 e 475 nas outras áreas. ${writing < 500 ? `Redação ${writing}. ` : ''}${check.low.join(', ')}`.trim(),
      }
    }
    return { tone: 'ok', text: 'As notas passam no mínimo publicado. A nota final também usa a média do ensino médio, e isso não garante a vaga.' }
  }

  if (faculty.id === 'ipcb') {
    const course = courses[0]
    if (!course) {
      return { tone: 'wait', text: 'Escreva o nome do curso para conferir quais áreas do ENEM entram e o mínimo de 475.' }
    }
    const check = areaCheck(answers, course.areas, 475)
    if (check.missing.length) return { tone: 'wait', text: `Falta a nota de ${check.missing.join(' e ')} para ${course.name}.` }
    if (check.low.length) return { tone: 'no', text: `${course.name} pede pelo menos 475. Abaixo disso: ${check.low.join(', ')}.` }
    return { tone: 'ok', text: `${course.name} pede ${course.areas.map((id) => AREA_LABEL[id]).join(' e ')}, com mínimo 475. Isso não garante a vaga.` }
  }

  const medicine = /medicin/.test(fold(answers.studyArea))
  const minimum = medicine ? 700 : 500
  const values = ['enemL', 'enemH', 'enemN', 'enemM', 'enemR'].map((id) => scoreOf(answers, id)).filter((value) => value != null)
  if (!values.length) return { tone: 'wait', text: 'Faltam as notas do ENEM.' }
  const lowest = Math.min(...values)
  if (medicine && lowest < 700) {
    return { tone: 'wait', text: 'Medicina e Medicina Dentária pedem 700. Confira na tabela do curso quais provas entram nessa conta.' }
  }
  if (!medicine && lowest < minimum) {
    return { tone: 'wait', text: `A menor nota informada é ${lowest}. Coimbra publica mínimo 500, e só as provas do curso entram. Confira a tabela.` }
  }
  return { tone: 'ok', text: `As notas informadas ficam em ${minimum} ou mais. Coimbra usa só as provas do curso. Isso não garante a vaga.` }
}

function moneyLine(faculty) {
  const year = faculty.monthEur * 12
  const tuition = faculty.tuitionEur != null ? ` Anuidade de referência: ${faculty.tuitionEur} euros.` : ' A anuidade ainda precisa ser confirmada no edital.'
  return `Custo básico de vida: cerca de ${faculty.monthEur} euros por mês, cerca de ${year} euros em 12 meses.${tuition} Taxa de candidatura: ${faculty.feeEur} euros.`
}

export function compareStudy(answers = {}) {
  const area = String(answers.studyArea || '').trim()
  return STUDY_FACULTIES.map((faculty) => {
    const courses = matchingCourses(faculty, area)
    return {
      id: faculty.id,
      name: faculty.name,
      city: faculty.city,
      deadline: faculty.deadline,
      tuition: faculty.tuition,
      rule: faculty.rule,
      url: faculty.url,
      money: moneyLine(faculty),
      courses: courses.map((course) => course.name),
      fit: enemFit(faculty, answers, courses),
    }
  })
}

export function facultyById(id) {
  return STUDY_FACULTIES.find((item) => item.id === id) || null
}
