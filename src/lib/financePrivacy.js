const HIDE_KEY = 'rumo.finance.hide'
const listeners = new Set()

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

/** Esconde faixas de renda em textos do plano. */
export function maskFinanceNote(note, hidden) {
  if (!hidden || !note) return note
  if (!/^Renda informada:/i.test(note)) return note
  return note.replace(/Renda informada:\s*[^.]+/i, 'Renda informada: •••••')
}
