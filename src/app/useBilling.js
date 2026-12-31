import { useEffect, useRef, useState } from 'react'
import { BILLING_ON, billingNeedsSync, refreshBilling, subscribeBilling } from '../lib/billing'

export function useBilling(uid) {
  const [state, setState] = useState({ ready: !BILLING_ON || !uid, record: null })
  const checkedUid = useRef('')

  useEffect(() => {
    if (!BILLING_ON || !uid) {
      setState({ ready: true, record: null })
      return undefined
    }
    checkedUid.current = ''
    setState({ ready: false, record: null })
    return subscribeBilling(uid, (record) => setState({ ready: true, record }))
  }, [uid])

  useEffect(() => {
    if (!BILLING_ON || !uid || !state.ready) return undefined
    if (checkedUid.current === uid) return undefined
    checkedUid.current = uid
    if (!billingNeedsSync(state.record)) return undefined
    refreshBilling().catch(() => {})
    return undefined
  }, [uid, state.ready, state.record])

  return state
}
