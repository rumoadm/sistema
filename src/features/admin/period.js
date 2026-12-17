const TZ = 'America/Sao_Paulo'
const DAY = 24 * 60 * 60 * 1000

export const PRESETS = [
  { id: 'hoje', label: 'Hoje', days: 1 },
  { id: '7d', label: 'Últimos 7 dias', days: 7 },
  { id: '30d', label: 'Últimos 30 dias', days: 30 },
  { id: 'custom', label: 'Personalizado' },
]

export function todayBR(now = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' }).format(now)
}

// O Brasil não tem horário de verão desde 2019, então o dia de Brasília começa sempre às 03:00 UTC.
export function startOfDayBR(ymd) {
  return new Date(`${ymd}T00:00:00-03:00`)
}

export function addDays(ymd, amount) {
  const date = new Date(`${ymd}T12:00:00Z`)
  date.setUTCDate(date.getUTCDate() + amount)
  return date.toISOString().slice(0, 10)
}

export function rangeFor(preset, custom, now = new Date()) {
  const today = todayBR(now)
  let from = today
  let to = today
  const fixed = PRESETS.find((item) => item.id === preset && item.days)
  if (fixed) {
    from = addDays(today, -(fixed.days - 1))
  } else if (custom?.from && custom?.to) {
    from = custom.from <= custom.to ? custom.from : custom.to
    to = custom.from <= custom.to ? custom.to : custom.from
    if (to > today) to = today
    if (from > to) from = to
  }
  const start = startOfDayBR(from)
  const dayEnd = startOfDayBR(addDays(to, 1))
  const end = new Date(Math.min(dayEnd.getTime(), now.getTime()))
  const days = Math.round((dayEnd - start) / DAY)
  return {
    from,
    to,
    days,
    start,
    end,
    prevStart: new Date(start.getTime() - days * DAY),
    prevEnd: new Date(end.getTime() - days * DAY),
  }
}

export function formatDateTime(date) {
  return new Intl.DateTimeFormat('pt-BR', {
    timeZone: TZ,
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}

export function formatDate(date) {
  return new Intl.DateTimeFormat('pt-BR', { timeZone: TZ, day: '2-digit', month: 'short', year: 'numeric' }).format(date)
}

export function formatRange(start, end) {
  return `${formatDateTime(start)} até ${formatDateTime(end)}`
}
