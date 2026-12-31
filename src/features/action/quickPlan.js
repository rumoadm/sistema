import { saveIntake, startActionPlan } from '../../lib/session'
import { stepReady, stepsFor } from './plan'

/** Só no servidor local. O site publicado continua com o formulário completo. */
export const QUICK_PLAN_ON = import.meta.env.DEV

const PREFERRED = {
  goal: 'morar',
  passport: 'valido',
  civil: 'solteiro',
  nameChange: 'nao',
  sustain: 'emprego',
  jobKnown: 'nao',
  reserve: 'pretendo',
  income: 'pular',
  ticket: 'nao',
  when: '12m',
  pet: 'nao',
  party: 'so',
  cdam: 'nao',
  descent: 'nao',
}

function personName(displayName) {
  const name = String(displayName || '').trim()
  return name.length >= 3 ? name : 'Pessoa Teste'
}

function fillMissing(step, answers, name) {
  const next = { ...answers }
  if (step.kind === 'choice') {
    const preferred = PREFERRED[step.field]
    const match = step.options?.some((option) => option.id === preferred)
    next[step.field] = match ? preferred : step.options?.[0]?.id
    return next
  }
  if (step.kind === 'text') {
    next[step.field] = step.field === 'name' ? name : 'Teste local'
    return next
  }
  if (step.kind === 'place') {
    next.city = 'São Paulo'
    next.state = 'SP'
    return next
  }
  if (step.kind === 'identity') {
    next.birth = '1990-05-20'
    next.sex = 'feminino'
    return next
  }
  if (step.kind === 'have') {
    next.have = ['nada']
    return next
  }
  if (step.kind === 'party') {
    next.party = 'so'
    next.partyWho = []
    return next
  }
  if (step.kind === 'when') {
    next.when = '12m'
    return next
  }
  if (step.kind === 'picks' && step.options?.[0]) {
    next[step.field] = [step.options[0].id]
    return next
  }
  if (step.kind === 'education') {
    next.education = 'medio'
    next.area = 'Atendimento'
    next.years = '2'
    return next
  }
  return next
}

export function quickAnswers(country, displayName) {
  const name = personName(displayName)
  const now = new Date()
  let answers = { name }
  for (let guard = 0; guard < 40; guard += 1) {
    const steps = stepsFor(country, answers)
    const missing = steps.find((step) => !stepReady(step, answers, now))
    if (!missing) return answers
    const filled = fillMissing(missing, answers, name)
    if (JSON.stringify(filled) === JSON.stringify(answers)) {
      throw new Error('Não deu para completar o formulário rápido.')
    }
    answers = filled
  }
  throw new Error('O formulário rápido ficou incompleto.')
}

export async function startQuickPlan(user, country) {
  const answers = quickAnswers(country, user?.name)
  const saved = await saveIntake({
    countryCode: country.code,
    answers,
    stepIndex: 0,
    status: 'done',
    updatedAt: new Date().toISOString(),
  })
  if (!saved.ok) return saved
  return startActionPlan(country.code, answers)
}
