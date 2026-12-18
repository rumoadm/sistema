/** Modo de teste: bloqueado (paywall) ou pago (liberado). */
const KEY = 'rumo.access.test.v1'
const listeners = new Set()

export function getAccessMode() {
  try {
    return localStorage.getItem(KEY) === 'locked' ? 'locked' : 'paid'
  } catch {
    return 'paid'
  }
}

export function isAccessLocked() {
  return getAccessMode() === 'locked'
}

export function setAccessMode(mode) {
  const next = mode === 'locked' ? 'locked' : 'paid'
  try {
    localStorage.setItem(KEY, next)
  } catch {
    /* só até recarregar */
  }
  listeners.forEach((listener) => listener(next))
  window.dispatchEvent(new Event('rumo-access-change'))
}

export function toggleAccessMode() {
  const next = getAccessMode() === 'locked' ? 'paid' : 'locked'
  setAccessMode(next)
  return next
}

export function subscribeAccessMode(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/** Após o formulário/plano, o gate pode valer. */
export function shouldGateUser(user) {
  if (!user) return false
  const hasPlan = Boolean(user?.plan?.countryCode)
  const hasIntake = user?.intake?.status === 'done' && Boolean(user?.intake?.countryCode)
  return hasPlan || hasIntake
}
