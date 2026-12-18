import { useEffect, useId, useRef } from 'react'
import { setAccessMode } from '../lib/accessGate'

/**
 * Paywall de teste: 7 dias grátis.
 * Aparece quando o modo está bloqueado e a pessoa tenta usar o app após o formulário.
 */
export function TrialGateDialog({ open, onClose }) {
  const ref = useRef(null)
  const titleId = useId()
  const closeRef = useRef(onClose)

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
        <h2 id={titleId}>Teste 7 dias grátis</h2>
        <p>
          Depois do formulário, o plano fica disponível para explorar. Para usar as ações do
          dashboard — reserva, tarefas, ajuda e o restante — comece o teste gratuito de 7 dias.
        </p>
        <div className="trial-gate-actions">
          <button
            type="button"
            className="btn"
            data-access-exempt="true"
            onClick={() => {
              setAccessMode('paid')
              closeRef.current()
            }}
          >
            Começar teste grátis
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
          Botão de cadeado na barra: bloqueado para testar o aviso, aberto para simular quem já
          pagou ou está no teste.
        </p>
      </div>
    </dialog>
  )
}
