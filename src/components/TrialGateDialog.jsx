import { useEffect, useId, useRef, useState } from 'react'
import { BILLING_ON, PLAN_PRICE_LABEL, TRIAL_DAYS, startCheckout } from '../lib/billing'
import { setAccessMode } from '../lib/accessGate'

/**
 * Assinatura: 7 dias grátis e depois R$ 19,90 por mês no Mercado Pago.
 * Sem VITE_BILLING=1, o botão continua só simulando o teste.
 */
export function TrialGateDialog({ open, email, onClose }) {
  const ref = useRef(null)
  const titleId = useId()
  const closeRef = useRef(onClose)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    closeRef.current = onClose
  }, [onClose])

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return undefined
    if (open) {
      if (!dialog.open) dialog.showModal()
    } else if (dialog.open) {
      dialog.close()
    }
    function onCancel(event) {
      event.preventDefault()
      closeRef.current()
    }
    dialog.addEventListener('cancel', onCancel)
    return () => dialog.removeEventListener('cancel', onCancel)
  }, [open])

  if (!open) return null

  async function start() {
    if (!BILLING_ON || import.meta.env.DEV) {
      setAccessMode('paid')
      closeRef.current()
      return
    }
    setBusy(true)
    setError('')
    try {
      const result = await startCheckout()
      if (result?.entitled) {
        closeRef.current()
        return
      }
      if (!result?.checkoutUrl) {
        setError('O Mercado Pago não abriu o pagamento. Tente de novo.')
        return
      }
      window.location.assign(result.checkoutUrl)
    } catch (err) {
      setError(err?.message || 'Não foi possível abrir o pagamento agora.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <dialog
      ref={ref}
      className="trial-gate-dialog"
      aria-labelledby={titleId}
      data-access-exempt="true"
      onClick={(event) => {
        if (event.target === ref.current) closeRef.current()
      }}
    >
      <div className="trial-gate-card">
        <p className="trial-gate-tag">Assinatura</p>
        <h2 id={titleId}>Teste {TRIAL_DAYS} dias grátis</h2>
        <p>
          Depois do formulário, o plano fica disponível para explorar. Para usar reserva, tarefas,
          ajuda e o restante, comece o teste. Depois dos {TRIAL_DAYS} dias, a assinatura custa{' '}
          {PLAN_PRICE_LABEL} por mês no cartão, pelo Mercado Pago.
        </p>
        {error ? <p className="trial-gate-error">{error}</p> : null}
        <div className="trial-gate-actions">
          <button type="button" className="btn" data-access-exempt="true" disabled={busy} onClick={start}>
            {busy ? 'Abrindo o Mercado Pago…' : 'Começar teste grátis'}
          </button>
          <button
            type="button"
            className="btn ghost"
            data-access-exempt="true"
            onClick={() => closeRef.current()}
          >
            Agora não
          </button>
        </div>
        <p className="trial-gate-note">
          {BILLING_ON && !import.meta.env.DEV
            ? `O cartão fica no Mercado Pago. Use o e-mail ${email || 'da sua conta'} no pagamento. A primeira cobrança acontece só depois do teste.`
            : 'Neste computador o botão só libera o teste, sem cobrança.'}
        </p>
      </div>
    </dialog>
  )
}
