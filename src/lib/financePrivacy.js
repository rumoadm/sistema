const HIDE_KEY = 'rumo.finance.hide'
const listeners = new Set()

const moneyBrl = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
  maximumFractionDigits: 0,
})

export const SHOW_VALUES_TO_EDIT = 'Mostrar valores para editar'

export function readFinanceHidden() {
  try {
    return localStorage.getItem(HIDE_KEY) === '1'
  } catch {
    return false
  }
}

export function writeFinanceHidden(hidden) {
  try {
    localStorage.setItem(HIDE_KEY, hidden ? '1' : '0')
  } catch {
    /* ignore */
  }
  listeners.forEach((listener) => listener(Boolean(hidden)))
}

export function subscribeFinanceHidden(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function revealFinanceValues(setHidden) {
  setHidden(false)
  writeFinanceHidden(false)
}

export function formatMoneyBrl(value) {
  return moneyBrl.format(Number(value) || 0).replace(/\s/g, ' ')
}

export function showMoneyBrl(value, hidden) {
  if (hidden) return 'R$ ••••'
  return formatMoneyBrl(value)
}

export function parseMoneyDigits(value) {
  const digits = String(value || '').replace(/\D/g, '')
  if (!digits) return 0
  return Number(digits)
}

export function formatMoneyInput(value) {
  if (!value && value !== 0) return ''
  return formatMoneyBrl(value)
}

/** Esconde faixas de renda e valores em textos do plano. */
export function maskFinanceNote(note, hidden) {
  if (!hidden || !note) return note
  let out = String(note)
  out = out.replace(/Renda informada:\s*[^.]+/gi, 'Renda informada: •••••')
  out = out.replace(/até\s*R\$\s*[\d.]+\s*mil/gi, '•••••')
  out = out.replace(/R\$\s*[\d.]+\s*a\s*[\d.]+\s*mil/gi, '•••••')
  out = out.replace(/acima\s*de\s*R\$\s*[\d.]+\s*mil/gi, '•••••')
  out = out.replace(/R\$\s*[\d.,]+/g, 'R$ ••••')
  out = out.replace(/€\s*[\d.,]+/g, '€ ••••')
  out = out.replace(/[\d.,]+\s*€/g, '•••• €')
  return out
}

export function maskFinanceCardValue(card, hidden) {
  if (!hidden || !card) return card?.value
  if (card.id === 'income') return '•••••'
  return card.value
}