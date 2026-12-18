import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { stepHelp } from '../action/plan'
import { FlightTicketPrompt } from '../plan/FlightDateForm'
import '../plan/plan.css'

function youtubeId(url) {
  const match = String(url || '').match(/(?:youtu\.be\/|v=|embed\/)([A-Za-z0-9_-]{6,})/)
  return match?.[1] || ''
}

function HelpFaq({ faqs }) {
  if (!faqs?.length) return null
  return (
    <div className="dash-help-faqs">
      {faqs.map((faq) => (
        <details key={faq.id || faq.title} className="dash-help-faq">
          <summary>{faq.title}</summary>
          <div className="dash-help-faq-body">
            {faq.paragraphs?.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
            {faq.steps?.length ? (
              <ol className="dash-help-actions">
                {faq.steps.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ol>
            ) : null}
          </div>
        </details>
      ))}
    </div>
  )
}

function HelpVideos({ videos }) {
  if (!videos?.length) return null
  return (
    <section className="dash-help-section dash-help-video-first" aria-label="Vídeo">
      <ul className="dash-help-videos">
        {videos.map((video) => {
          const embedId = video.embed || youtubeId(video.url)
          return (
            <li key={video.url}>
              {embedId ? (
                <div className="dash-help-embed">
                  <iframe
                    src={`https://www.youtube-nocookie.com/embed/${embedId}`}
                    title={video.title}
                    loading="lazy"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                    referrerPolicy="strict-origin-when-cross-origin"
                  />
                </div>
              ) : null}
              <a href={video.url} target="_blank" rel="noopener noreferrer">
                {video.title}
              </a>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

export function StepHelpDialog({ step, answers, country, stageId, stageTitle, onClose, onDone }) {
  const ref = useRef(null)
  const closeRef = useRef(onClose)
  const [busy, setBusy] = useState(false)
  const help = stepHelp(step, answers, country)
  const hasFaqs = Boolean(help?.faqs?.length)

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

      <HelpVideos videos={help?.videos} />

      {!hasFaqs && help?.intro ? <p className="dash-help-intro">{help.intro}</p> : null}

      {!hasFaqs && help?.office ? (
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

      <HelpFaq faqs={help?.faqs} />

      {!hasFaqs && help?.sections?.length
        ? help.sections.map((section) => (
            <section key={section.title} className="dash-help-section">
              <h3>{section.title}</h3>
              {section.paragraphs?.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </section>
          ))
        : null}

      {!hasFaqs && help?.actions?.length ? (
        <section className="dash-help-section">
          <h3>Checklist rápido</h3>
          <ol className="dash-help-actions">
            {help.actions.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ol>
        </section>
      ) : null}

      {help?.tip ? <p className="dash-help-tip">{help.tip}</p> : null}

      {step.id === 'passagem' ? (
        <section className="dash-help-section">
          <h3>Passagem comprada</h3>
          <p className="dash-help-intro">Se sim, informe a data da ida. A contagem regressiva atualiza na hora.</p>
          <FlightTicketPrompt
            ticket={answers?.ticket || ''}
            moveDate={answers?.moveDate || ''}
            compact
          />
        </section>
      ) : null}

      {help?.links?.length ? (
        <section className="dash-help-section">
          <h3>Links oficiais</h3>
          <ul className="dash-help-links">
            {help.links.map((link) => (
              <li key={link.url}>
                {link.internal ? (
                  <Link to={link.url} onClick={() => closeRef.current?.()}>
                    {link.label}
                  </Link>
                ) : (
                  <a href={link.url} target="_blank" rel="noopener noreferrer">
                    {link.label}
                  </a>
                )}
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
            to={`/acao?etapa=${encodeURIComponent(stageId)}`}
            onClick={() => closeRef.current?.()}
          >
            Ver etapa completa
          </Link>
        ) : null}
      </div>
    </dialog>
  )
}
