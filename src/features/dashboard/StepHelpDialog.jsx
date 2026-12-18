import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { stepHelp } from '../action/plan'
import { FlightTicketPrompt } from '../plan/FlightDateForm'
import '../plan/plan.css'

function youtubeId(url) {
  const match = String(url || '').match(/(?:youtu\.be\/|v=|embed\/)([A-Za-z0-9_-]{6,})/)
  return match?.[1] || ''
}

function asList(value) {
  if (!value) return []
  return Array.isArray(value) ? value.filter(Boolean) : [value]
}

function HelpParagraphs({ paragraphs }) {
  return asList(paragraphs).map((paragraph) => <p key={paragraph}>{paragraph}</p>)
}

function TaskVideoCard({ video }) {
  const [open, setOpen] = useState(false)
  const [loaded, setLoaded] = useState(false)
  const embedId = video.embed || youtubeId(video.url)
  const canEmbed = Boolean(embedId) && (video.status === 'ativo' || video.status === 'candidato')
  const pending = video.status === 'candidato' || video.revisaoIntegral === false

  return (
    <div className="dash-task-video">
      <button
        type="button"
        className="dash-task-video-toggle"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        Ver como fazer
      </button>
      {open ? (
        <div className="dash-task-video-body">
          {video.faixaAntesDaHora ? (
            <p className="dash-task-video-banner">{video.faixaAntesDaHora}</p>
          ) : null}
          {pending ? (
            <p className="dash-task-video-status">
              Vídeo {video.status === 'candidato' ? 'candidato' : 'em revisão'} — assistir não conclui a
              tarefa.
            </p>
          ) : (
            <p className="dash-task-video-status">Assistir não conclui a tarefa.</p>
          )}
          {video.texto ? <p className="dash-task-video-text">{video.texto}</p> : null}
          {canEmbed && !loaded ? (
            <button type="button" className="btn ghost" onClick={() => setLoaded(true)}>
              Carregar vídeo
            </button>
          ) : null}
          {canEmbed && loaded ? (
            <div className="dash-help-embed">
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${embedId}?rel=0`}
                title={video.titulo || video.title}
                loading="lazy"
                allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                referrerPolicy="strict-origin-when-cross-origin"
              />
            </div>
          ) : null}
          <div className="dash-task-video-actions">
            {video.url ? (
              <a className="btn ghost" href={video.url} target="_blank" rel="noopener noreferrer">
                Abrir no YouTube
              </a>
            ) : null}
            {video.servico?.url ? (
              <a className="btn" href={video.servico.url} target="_blank" rel="noopener noreferrer">
                {video.servico.label}
              </a>
            ) : null}
          </div>
          {video.alternativaTexto ? <p className="dash-help-tip">{video.alternativaTexto}</p> : null}
        </div>
      ) : null}
    </div>
  )
}

function HelpVideos({ videos }) {
  if (!videos?.length) return null
  return (
    <div className="dash-help-videos-block" aria-label="Ajuda em vídeo">
      {videos.map((video) => (
        <TaskVideoCard key={video.id || video.url || video.titulo} video={video} />
      ))}
    </div>
  )
}

function HelpFaq({ faqs }) {
  if (!faqs?.length) return null
  return (
    <div className="dash-help-faqs">
      {faqs.map((faq) => (
        <details key={faq.id || faq.title} className="dash-help-faq" open={Boolean(faq.open)}>
          <summary>{faq.title}</summary>
          <div className="dash-help-faq-body">
            <HelpParagraphs paragraphs={faq.paragraphs} />
            {faq.steps?.length ? (
              <ol className="dash-help-actions">
                {faq.steps.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ol>
            ) : null}
            {faq.links?.length
              ? faq.links.map((link) =>
                  link.internal ? (
                    <p key={link.url}>
                      <Link to={link.url}>{link.label}</Link>
                    </p>
                  ) : (
                    <p key={link.url}>
                      <a href={link.url} target="_blank" rel="noopener noreferrer">
                        {link.label}
                      </a>
                    </p>
                  ),
                )
              : null}
            {faq.copyModel ? <p className="dash-help-tip">{faq.copyModel}</p> : null}
            {faq.videos?.length ? <HelpVideos videos={faq.videos} /> : null}
          </div>
        </details>
      ))}
    </div>
  )
}

function PrimaryCta({ action, onNavigate }) {
  if (!action?.label || !action?.url) return null
  if (action.internal) {
    return (
      <Link className="btn dash-help-primary" to={action.url} onClick={onNavigate}>
        {action.label}
      </Link>
    )
  }
  return (
    <a
      className="btn dash-help-primary"
      href={action.url}
      target="_blank"
      rel="noopener noreferrer"
      onClick={onNavigate}
    >
      {action.label}
    </a>
  )
}

function VisibleBlock({ title, paragraphs }) {
  const list = asList(paragraphs)
  if (!list.length) return null
  return (
    <section className="dash-help-visible">
      {title ? <h3>{title}</h3> : null}
      <HelpParagraphs paragraphs={list} />
    </section>
  )
}

export function StepHelpDialog({
  step,
  answers,
  country,
  stageId,
  stageTitle,
  showStageLink = false,
  onClose,
  onDone,
}) {
  const ref = useRef(null)
  const closeRef = useRef(onClose)
  const [busy, setBusy] = useState(false)
  const help = stepHelp(step, answers, country)
  const hasFaqs = Boolean(help?.faqs?.length)
  const doneLabel = help?.doneLabel || (step.done ? 'Desmarcar' : 'Concluir tarefa')
  const primary = help?.primaryAction || help?.links?.[0] || null
  const secondary = help?.secondaryActions || []
  const doneChoices = help?.doneChoices || []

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

  async function chooseDone(choice) {
    if (!choice?.completes) return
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
      <p className="eyebrow">O que fazer agora{stageTitle ? ` · ${stageTitle}` : ''}</p>
      <h2 id="step-help-title">{help?.headline || step.title}</h2>

      <VisibleBlock title="O que é?" paragraphs={help?.whatIs} />
      <VisibleBlock title="Por que isso apareceu no meu plano?" paragraphs={help?.whyHere || help?.why} />
      <VisibleBlock title="Exemplo" paragraphs={help?.example} />

      <HelpVideos videos={help?.videos} />

      <div className="dash-help-cta-row">
        <PrimaryCta action={primary} onNavigate={() => {}} />
        {secondary.map((action) => (
          <PrimaryCta key={`${action.label}-${action.url}`} action={action} onNavigate={() => {}} />
        ))}
        {help?.linkKind && primary ? <p className="dash-help-link-kind">{help.linkKind}</p> : null}
      </div>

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
          {help.office.hours ? (
            <p className="dash-help-office-hours">{help.office.hours}</p>
          ) : (
            <p className="dash-help-office-hours">Confira o horário no agendamento</p>
          )}
          {help.office.alternatives?.length ? (
            <details className="dash-help-faq">
              <summary>Outros postos</summary>
              <ul className="dash-help-office-alts">
                {help.office.alternatives.map((alt) => (
                  <li key={`${alt.city}-${alt.name}`}>
                    <strong>{alt.city}</strong> — {alt.address}
                  </li>
                ))}
              </ul>
            </details>
          ) : null}
        </section>
      ) : null}

      <HelpFaq faqs={help?.faqs} />

      {!hasFaqs && help?.sections?.length
        ? help.sections.map((section) => (
            <details key={section.title} className="dash-help-faq">
              <summary>{section.title}</summary>
              <div className="dash-help-faq-body">
                <HelpParagraphs paragraphs={section.paragraphs} />
              </div>
            </details>
          ))
        : null}

      {!hasFaqs && help?.actions?.length ? (
        <details className="dash-help-faq" open>
          <summary>Como fazer</summary>
          <div className="dash-help-faq-body">
            <ol className="dash-help-actions">
              {help.actions.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ol>
          </div>
        </details>
      ) : null}

      {help?.copyModel ? (
        <details className="dash-help-faq">
          <summary>Modelo de mensagem</summary>
          <div className="dash-help-faq-body">
            <p className="dash-help-tip">{help.copyModel}</p>
          </div>
        </details>
      ) : null}

      {help?.tip ? <p className="dash-help-tip">{help.tip}</p> : null}
      {help?.updatedAt ? <p className="dash-help-updated">Atualizado em {help.updatedAt}</p> : null}

      {step.id === 'passagem' ? (
        <section className="dash-help-section">
          <h3>Passagem comprada</h3>
          <p className="dash-help-intro">Se sim, informe a data da ida. A contagem regressiva atualiza na hora.</p>
          <FlightTicketPrompt ticket={answers?.ticket || ''} moveDate={answers?.moveDate || ''} compact />
        </section>
      ) : null}

      {help?.links?.length && !primary ? (
        <details className="dash-help-faq">
          <summary>Onde resolver</summary>
          <div className="dash-help-faq-body">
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
          </div>
        </details>
      ) : null}

      <div className="dash-dialog-actions">
        {doneChoices.length ? (
          doneChoices.map((choice) =>
            choice.completes ? (
              <button
                key={choice.id || choice.label}
                type="button"
                className="btn"
                disabled={busy}
                onClick={() => chooseDone(choice)}
              >
                {choice.label}
              </button>
            ) : (
              <button
                key={choice.id || choice.label}
                type="button"
                className="btn ghost"
                disabled={busy}
                onClick={() => {}}
              >
                {choice.label}
              </button>
            ),
          )
        ) : (
          <button type="button" className="btn" disabled={busy} onClick={markDone}>
            {step.done ? 'Desmarcar' : doneLabel}
          </button>
        )}
        {showStageLink && stageId ? (
          <Link
            className="btn ghost"
            to={`/acao?etapa=${encodeURIComponent(stageId)}`}
            onClick={() => closeRef.current?.()}
          >
            Ver outras tarefas desta etapa
          </Link>
        ) : null}
        <button type="button" className="btn ghost" onClick={() => closeRef.current?.()}>
          Voltar à tarefa
        </button>
      </div>
    </dialog>
  )
}
