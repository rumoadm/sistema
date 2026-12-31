import { doc, onSnapshot } from 'firebase/firestore'
import { httpsCallable } from 'firebase/functions'
import { db, functions } from './firebase'

export const BILLING_ON = import.meta.env.VITE_BILLING === '1'
export const PLAN_PRICE_LABEL = 'R$ 19,90'
export const TRIAL_DAYS = 7
export const BILLING_SYNC_AFTER_MS = 12 * 60 * 60 * 1000

function syncedAtMs(record) {
  const value = record?.updatedAt
  if (!value) return 0
  if (typeof value.toMillis === 'function') return value.toMillis()
  if (typeof value.seconds === 'number') return value.seconds * 1000
  const parsed = Date.parse(value)
  return Number.isNaN(parsed) ? 0 : parsed
}

/** Sem webhook, pausa, cancelamento e renovação só aparecem na próxima conferência. */
export function billingNeedsSync(record, now = Date.now()) {
  if (!record?.preapprovalId) return false
  return now - syncedAtMs(record) >= BILLING_SYNC_AFTER_MS
}

export function billingLabel(status) {
  return (
    {
      authorized: 'Ativa',
      pending: 'Aguardando pagamento',
      paused: 'Pausada',
      cancelled: 'Cancelada',
    }[status] || 'Sem cobrança'
  )
}

export function subscribeBilling(uid, listener) {
  if (!uid) {
    listener(null)
    return () => {}
  }
  return onSnapshot(
    doc(db, 'billing', uid),
    (snap) => listener(snap.exists() ? snap.data() : null),
    () => listener(null),
  )
}

function billingError(error) {
  const message = String(error?.message || '')
  if (error?.code === 'functions/unauthenticated') return 'Entre de novo para assinar.'
  if (error?.code === 'functions/failed-precondition') {
    return message.replace(/^Firebase:\s*/i, '').replace(/\s*\(.*\)$/, '') || 'A conta precisa de um e-mail para assinar.'
  }
  if (message && !/internal|unavailable/i.test(message)) {
    return message.replace(/^Firebase:\s*/i, '').replace(/\s*\(.*\)$/, '')
  }
  return 'Não foi possível abrir o Mercado Pago agora. Tente de novo.'
}

export async function startCheckout() {
  try {
    const call = httpsCallable(functions, 'createCheckout')
    const result = await call()
    return result.data
  } catch (error) {
    throw new Error(billingError(error))
  }
}

export async function refreshBilling() {
  try {
    const call = httpsCallable(functions, 'syncBilling')
    const result = await call()
    return result.data
  } catch (error) {
    throw new Error(billingError(error))
  }
}
