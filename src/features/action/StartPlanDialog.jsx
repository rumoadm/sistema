import { useEffect, useRef } from 'react'
import { IconPlan } from '../../components/Icons'
import './action.css'

export function StartPlanDialog({ country, onStart, onClose }) {
  const ref = useRef(null)
  const closeRef = useRef(onClose)

  useEffect(() => {
    closeRef.current = onClose
  }, [onClose])

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    dialog.showModal()
    function onCancel(event) {
      event.preventDefault()
      closeRef.current?.()
    }
    dialog.addEventListener('cancel', onCancel)
    return () => {
      dialog.removeEventListener('cancel', onCancel)
      if (dialog.open) dialog.close()
    }
  }, [])

  return (
    <dialog
      className="start-dialog"
      ref={ref}
      aria-labelledby="start-plan-title"
      onClick={(event) => {
        if (event.target === ref.current) closeRef.current?.()
      }}
    >
      <button type="button" className="start-dialog-close" onClick={() => closeRef.current?.()} aria-label="Fechar">
        <svg viewBox="0 0 12 12" width="14" height="14" aria-hidden="true">
          <path d="M2 2l8 8M10 2 2 10" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      </button>
      <div className="start-dialog-icon" aria-hidden="true">
        <IconPlan />
      </div>
      <p className="eyebrow">Plano de ação · {country.name}</p>
      <h1 id="start-plan-title">Vamos começar o seu plano de ação?</h1>
      <p className="lead">
        Faremos algumas perguntas para começar o seu plano de imigração até {country.name}.
      </p>
      <p className="start-dialog-why">
        Perguntamos isso para montar a ordem certa: o que você já tem nasce concluído, e o que falta vira o próximo passo.
      </p>
      <button type="button" className="btn" onClick={onStart}>
        Começar
      </button>
    </dialog>
  )
}
