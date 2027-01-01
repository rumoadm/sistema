import { countryOf } from '../../data/countries'
import { stepsFor } from '../action/plan'

export function formState(user) {
  const intake = user?.intake
  if (intake?.status === 'done') {
    return { id: 'done', label: 'Concluiu o formulário' }
  }
  if (!intake?.answers && intake?.status !== 'draft') {
    return { id: 'none', label: 'Não começou' }
  }
  const country = countryOf(intake.countryCode)
  const steps = country ? stepsFor(country, intake.answers || {}) : []
  const index = Math.min(Math.max(Number(intake.stepIndex) || 0, 0), Math.max(steps.length - 1, 0))
  const title = steps[index]?.title
  return {
    id: 'draft',
    label: title ? `Parou em: ${title}` : 'Formulário em andamento',
    step: title || 'Formulário em andamento',
  }
}

export function formSummary(users) {
  const finished = []
  const waiting = []
  const stops = new Map()
  let draft = 0
  let none = 0

  users.forEach((user) => {
    const state = formState(user)
    if (state.id === 'done') {
      finished.push(user)
      return
    }
    waiting.push({ ...user, form: state })
    if (state.id === 'none') {
      none += 1
      return
    }
    draft += 1
    const label = state.step || state.label
    stops.set(label, (stops.get(label) || 0) + 1)
  })

  const stopped = [...stops.entries()]
    .map(([label, count]) => ({ label, count }))
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label, 'pt-BR'))

  const byName = (a, b) => (a.name || '').localeCompare(b.name || '', 'pt-BR')

  return {
    total: users.length,
    done: finished.length,
    draft,
    none,
    finished: finished.sort(byName),
    waiting: waiting.sort((a, b) => {
      if (a.form.id !== b.form.id) return a.form.id === 'draft' ? -1 : 1
      return byName(a, b)
    }),
    stopped,
    topStop: stopped[0] || null,
  }
}

export function billingSummary(users, billing) {
  const byUser = Object.fromEntries(billing.map((item) => [item.id, item]))
  const count = (status) => billing.filter((item) => item.status === status).length
  return {
    active: count('authorized'),
    pending: count('pending'),
    paused: count('paused'),
    cancelled: count('cancelled'),
    none: users.filter((user) => !byUser[user.id]).length,
  }
}
