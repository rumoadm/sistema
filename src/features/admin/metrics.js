export const PAUSE_HOURS = 48
const HOUR = 60 * 60 * 1000

export function toMillis(value) {
  if (!value) return null
  if (typeof value.toMillis === 'function') return value.toMillis()
  if (value instanceof Date) return value.getTime()
  if (typeof value === 'number') return value
  const parsed = Date.parse(value)
  return Number.isNaN(parsed) ? null : parsed
}

function inRange(ms, start, end) {
  return ms != null && ms >= start.getTime() && ms < end.getTime()
}

export function personResolver(events, users) {
  const linked = new Map()
  users.forEach((user) => {
    if (user.visitorId) linked.set(user.visitorId, user.id)
  })
  events.forEach((event) => {
    if (event.uid && event.visitorId && !linked.has(event.visitorId)) linked.set(event.visitorId, event.uid)
  })
  return (event) => event.uid || linked.get(event.visitorId) || `v:${event.visitorId}`
}

export function signupsByDay(users, from, to, addDays, todayBR) {
  const counts = new Map()
  let day = from
  let guard = 0
  while (day && day <= to && guard < 62) {
    counts.set(day, 0)
    day = addDays(day, 1)
    guard += 1
  }
  for (const user of users) {
    const ms = toMillis(user.createdAt)
    if (ms == null) continue
    const key = todayBR(new Date(ms))
    if (counts.has(key)) counts.set(key, counts.get(key) + 1)
  }
  return [...counts].map(([date, count]) => ({
    date,
    count,
    short: `${date.slice(8, 10)}/${date.slice(5, 7)}`,
  }))
}

export function signups(users, start, end) {
  return {
    count: users.filter((user) => inRange(toMillis(user.createdAt), start, end)).length,
    undated: users.filter((user) => toMillis(user.createdAt) == null).length,
  }
}

export function delta(current, previous) {
  if (previous == null) return null
  if (previous === 0) return current === 0 ? 0 : null
  return Math.round(((current - previous) / previous) * 100)
}

export function visits(events, users, start, end) {
  const visitors = new Set()
  events.forEach((event) => {
    if (event.type === 'page_view' && inRange(toMillis(event.at), start, end)) visitors.add(event.visitorId)
  })
  const linked = new Set(users.filter((user) => user.visitorId && visitors.has(user.visitorId)).map((user) => user.id))
  const fromVisit = users.filter((user) => linked.has(user.id) && inRange(toMillis(user.createdAt), start, end)).length
  return { visitors: visitors.size, fromVisit }
}

export function funnel(users, events, start, end) {
  const cohort = users.filter((user) => inRange(toMillis(user.createdAt), start, end))
  const byUser = new Map()
  events.forEach((event) => {
    if (!event.uid) return
    if (!byUser.has(event.uid)) byUser.set(event.uid, new Set())
    byUser.get(event.uid).add(event.type)
  })
  const reached = [0, 0, 0, 0]
  cohort.forEach((user) => {
    const types = byUser.get(user.id) || new Set()
    const hasPlan = Boolean(user.plan?.countryCode) || types.has('plan_created')
    const steps = [true, hasPlan || types.has('country_choose'), hasPlan || types.has('form_view'), hasPlan]
    for (let index = 0; index < steps.length; index += 1) {
      if (!steps[index]) break
      reached[index] += 1
    }
  })
  return [
    { id: 'conta', label: 'Criou conta', count: reached[0] },
    { id: 'pais', label: 'Escolheu um país', count: reached[1] },
    { id: 'formulario', label: 'Começou o formulário', count: reached[2] },
    { id: 'plano', label: 'Gerou o plano', count: reached[3] },
  ]
}

export function destinations(events, resolve, start, end, codes) {
  const rows = new Map(codes.map((code) => [code, { code, explored: new Set(), chosen: new Set(), plans: new Set() }]))
  events.forEach((event) => {
    if (!event.country || !rows.has(event.country) || !inRange(toMillis(event.at), start, end)) return
    const row = rows.get(event.country)
    const person = resolve(event)
    if (event.type === 'country_view') row.explored.add(person)
    if (event.type === 'country_choose') row.chosen.add(person)
    if (event.type === 'plan_created') row.plans.add(person)
  })
  return [...rows.values()].map((row) => ({
    code: row.code,
    explored: row.explored.size,
    chosen: row.chosen.size,
    plans: row.plans.size,
  }))
}

export function activePlans(users, codes) {
  const counts = Object.fromEntries(codes.map((code) => [code, 0]))
  users.forEach((user) => {
    const code = user.plan?.countryCode
    if (code in counts) counts[code] += 1
  })
  return counts
}

export function formRows(events, resolve, questions, { start, end, now, country, device, version }) {
  const keep = (event) =>
    event.type.startsWith('form_') &&
    (!country || event.country === country) &&
    (!device || event.device === device) &&
    (!version || event.formVersion === version)

  const cutoff = now.getTime() - PAUSE_HOURS * HOUR
  return questions.map((question) => {
    const people = new Map()
    events.forEach((event) => {
      if (!keep(event) || event.question !== question.id) return
      const at = toMillis(event.at)
      if (at == null) return
      const person = resolve(event)
      if (!people.has(person)) people.set(person, { firstView: null, last: 0, answered: false, advanced: false })
      const state = people.get(person)
      state.last = Math.max(state.last, at)
      if (event.type === 'form_view') state.firstView = state.firstView == null ? at : Math.min(state.firstView, at)
      if (event.type === 'form_answer') state.answered = true
      if (event.type === 'form_advance') state.advanced = true
    })

    const reached = [...people.values()].filter((state) => inRange(state.firstView, start, end))
    const matured = reached.filter((state) => state.firstView <= cutoff)
    const paused = matured.filter((state) => !state.advanced && state.last <= cutoff)
    return {
      id: question.id,
      label: question.label,
      viewed: reached.length,
      answered: reached.filter((state) => state.answered).length,
      advanced: reached.filter((state) => state.advanced).length,
      waiting: reached.filter((state) => !state.advanced).length,
      matured: matured.length,
      paused: paused.length,
      pauseRate: matured.length ? Math.round((paused.length / matured.length) * 100) : null,
    }
  })
}

export function firstEventAt(events) {
  let first = null
  events.forEach((event) => {
    const at = toMillis(event.at)
    if (at != null && (first == null || at < first)) first = at
  })
  return first
}
