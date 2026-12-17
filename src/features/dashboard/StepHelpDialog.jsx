import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { stepHelp } from '../action/plan'

export function StepHelpDialog({ step, answers, country, stageId, stageTitle, onClose, onDone }) {
  const ref = useRef(null)
  const closeRef = useRef(onClose)
  const [busy, setBusy] = useState(false)
  const help = stepHelp(step, answers, country)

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

  async function markDone() {
    setBusy(true)
    await onDone?.()
    setBusy(false)
  }

  return (
    <dialog
      className="dash-dialog dash-dialog-help"
      ref={ref}
      aria-labelledby="step-help-title"
      onClick={(event) => {
        if (event.target === ref.current) closeRef.current?.()
      }}
    >
      <button type="button" className="dash-dialog-close" onClick={() => closeRef.current?.()} aria-label="Fechar">
        <svg viewBox="0 0 12 12" width="14" height="14" aria-hidden="true">
          <path d="M2 2l8 8M10 2 2 10" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      </button>
      <p className="eyebrow">{stageTitle || 'Ajuda do passo'}</p>
      <h2 id="step-help-title">{step.title}</h2>
      {help?.why ? <p className="dash-dialog-lead">{help.why}</p> : null}
      {help?.intro ? <p className="dash-help-intro">{help.intro}</p> : null}

      {help?.office ? (
        <section className="dash-help-office" aria-label="Posto de passaporte recomendado">
          <p className="dash-help-office-label">Posto recomendado</p>
          <p className="dash-help-office-name">
            {help.office.name}
            <span>
              {help.office.city}/{help.office.uf}
            </span>
          </p>
          <p className="dash-help-office-address">{help.office.address}</p>
          {help.office.hours ? <p className="dash-help-office-hours">{help.office.hours}</p> : null}
          {help.office.alternatives?.length ? (
            <ul className="dash-help-office-alts">
              {help.office.alternatives.map((alt) => (
                <li key={`${alt.city}-${alt.name}`}>
                  <strong>{alt.city}</strong> — {alt.address}
                </li>
              ))}
            </ul>
          ) : null}
        </section>
      ) : null}

      {help?.sections?.length
        ? help.sections.map((section) => (
            <section key={section.title} className="dash-help-section">
              <h3>{section.title}</h3>
              {section.paragraphs?.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </section>
          ))
        : null}

      {help?.actions?.length ? (
        <section className="dash-help-section">
          <h3>Checklist rápido</h3>
          <ol className="dash-help-actions">
            {help.actions.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ol>
        </section>
      ) : null}

      {help?.videos?.length ? (
        <section className="dash-help-section">
          <h3>Vídeos para acompanhar a tela</h3>
          <ul className="dash-help-videos">
            {help.videos.map((video) => (
              <li key={video.url}>
                <a href={video.url} target="_blank" rel="noopener noreferrer">
                  {video.title}
                </a>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {help?.tip ? <p className="dash-help-tip">{help.tip}</p> : null}

      {help?.links?.length ? (
        <section className="dash-help-section">
          <h3>Links oficiais</h3>
          <ul className="dash-help-links">
            {help.links.map((link) => (
              <li key={link.url}>
                <a href={link.url} target="_blank" rel="noopener noreferrer">
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <div className="dash-dialog-actions">
        <button type="button" className="btn" disabled={busy} onClick={markDone}>
          {step.done ? 'Desmarcar' : 'Marquei como feito'}
        </button>
        {stageId ? (
          <Link
            className="btn ghost"
            to={`/plano/tarefas?etapa=${encodeURIComponent(stageId)}`}
            onClick={() => closeRef.current?.()}
          >
            Ver etapa completa
          </Link>
        ) : null}
      </div>
    </dialog>
  )
}
