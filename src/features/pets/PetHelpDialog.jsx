import { useEffect, useRef, useState } from 'react'
import '../dashboard/dashboard.css'

function asList(value) {
  if (!value) return []
  return Array.isArray(value) ? value.filter(Boolean) : [value]
}

export function PetHelpDialog({ task, onClose, onDone, inline = false }) {
  const ref = useRef(null)
  const [busy, setBusy] = useState(false)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (inline) return undefined
    const dialog = ref.current
    if (!dialog) return undefined
    dialog.showModal()
    function onCancel(event) {
      event.preventDefault()
      onClose?.()
    }
    dialog.addEventListener('cancel', onCancel)
    return () => {
      dialog.removeEventListener('cancel', onCancel)
      if (dialog.open) dialog.close()
    }
  }, [inline, onClose])

  async function markDone() {
    setBusy(true)
    await onDone?.()
    setBusy(false)
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }

  if (!task) return null

  const panel = (
    <>
      <button type="button" className="dash-dialog-close" onClick={() => onClose?.()} aria-label="Fechar">
        <svg viewBox="0 0 12 12" width="14" height="14" aria-hidden="true">
          <path d="M2 2l8 8M10 2 2 10" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      </button>
      <p className="eyebrow">{task.stageTitle}</p>
      <h2 id="pet-help-title">{task.title}</h2>

      <section className="dash-help-visible">
        <h3>O que é?</h3>
        {asList(task.whatIs).map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </section>

      <section className="dash-help-visible">
        <h3>Por que isso apareceu no meu plano?</h3>
        {asList(task.whyHere).map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </section>

      {task.example ? (
        <section className="dash-help-visible">
          <h3>Exemplo</h3>
          {asList(task.example).map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </section>
      ) : null}

      {task.timeline?.events?.length ? (
        <section className="pet-timeline" aria-label="Linha do tempo">
          <h3>Linha do tempo</h3>
          <ul>
            {task.timeline.events.map((event) => (
              <li key={event.id} className={`pet-timeline-item is-${event.kind}`}>
                <strong>{event.label}</strong>
                <span>{event.date.toLocaleDateString('pt-BR')}</span>
              </li>
            ))}
          </ul>
          {task.timeline.divergenciaTexto ? <p>{task.timeline.divergenciaTexto}</p> : null}
          {task.timeline.atualizadoEm ? (
            <p className="dash-help-updated">Atualizado em {task.timeline.atualizadoEm}</p>
          ) : null}
        </section>
      ) : null}

      <div className="dash-help-cta-row">
        {task.primaryAction?.url ? (
          <a
            className="btn dash-help-primary"
            href={task.primaryAction.url}
            target="_blank"
            rel="noopener noreferrer"
          >
            {task.primaryAction.label}
          </a>
        ) : null}
        {(task.secondaryActions || []).map((action) => (
          <a
            key={action.url}
            className="btn ghost"
            href={action.url}
            target="_blank"
            rel="noopener noreferrer"
          >
            {action.label}
          </a>
        ))}
        {task.copyModel ? (
          <button type="button" className="btn ghost" onClick={() => copyText(task.copyModel)}>
            {copied ? 'Copiado' : task.copyLabel || 'Copiar mensagem'}
          </button>
        ) : null}
      </div>

      {task.ponto ? (
        <p className="dash-help-tip">
          Contato de {task.ponto.aeroporto}: {task.ponto.email}
          {task.ponto.encerradoDe
            ? ` · encerrado das ${task.ponto.encerradoDe} às ${task.ponto.encerradoAte}`
            : ''}
          . Confira na lista oficial antes de enviar.
        </p>
      ) : null}

      <p className="dash-help-tip">
        Não prometemos embarque garantido. Dúvidas de saúde e aptidão ficam com o veterinário.
      </p>

      <div className="dash-dialog-actions">
        <button type="button" className="btn" disabled={busy} onClick={markDone}>
          {task.done
            ? 'Desmarcar'
            : task.mandatory === false
              ? task.doneLabel || 'Marcar como visto'
              : task.doneLabel || 'Concluir tarefa'}
        </button>
        <button type="button" className="btn ghost" onClick={() => onClose?.()}>
          {inline ? 'Fechar' : 'Voltar à tarefa'}
        </button>
      </div>
    </>
  )

  if (inline) {
    return (
      <section className="dash-help-box" id={`ajuda-${task.checkId}`} aria-labelledby="pet-help-title">
        {panel}
      </section>
    )
  }

  return (
    <dialog
      className="dash-dialog dash-dialog-help"
      ref={ref}
      aria-labelledby="pet-help-title"
      onClick={(event) => {
        if (event.target === ref.current) onClose?.()
      }}
    >
      {panel}
    </dialog>
  )
}
