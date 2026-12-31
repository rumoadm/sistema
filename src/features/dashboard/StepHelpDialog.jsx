import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { stepHelp } from '../action/plan'
import { FlightTicketPrompt } from '../plan/FlightDateForm'
import '../plan/plan.css'
import './dashboard.css'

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

function isPlayableVideo(video) {
  return video?.status === 'ativo' && video.revisaoIntegral !== false
}

function TaskVideoCard({ video }) {
  const [open, setOpen] = useState(false)
  const embedId = video.embed || youtubeId(video.url)
  const canEmbed = Boolean(embedId)
  const title =
    video.tituloPublico ||
    video.titulo ||
    video.title ||
    'Como emitir e conferir sua certidão no site da Polícia Federal'

  return (
    <div className="dash-task-video">
      <button
        type="button"
        className="dash-task-video-toggle"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        {open ? 'Ocultar vídeo' : title}
      </button>
      {open ? (
        <div className="dash-task-video-body">
          <p className="dash-task-video-status">Assistir não conclui a tarefa.</p>
          {video.texto ? <p className="dash-task-video-text">{video.texto}</p> : null}
          {canEmbed ? (
            <div className="dash-help-embed">
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${embedId}?rel=0`}
                title={title}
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
  const playable = videos.filter(isPlayableVideo)
  if (playable.length) {
    return (
      <div className="dash-help-videos-block" aria-label="Ajuda em vídeo">
        {playable.map((video) => (
          <TaskVideoCard key={video.id || video.url || video.titulo} video={video} />
        ))}
      </div>
    )
  }
  const alts = videos.map((video) => video.alternativaTexto).filter(Boolean)
  if (!alts.length) return null
  return (
    <div className="dash-help-videos-block" aria-label="Alternativa em texto">
      {alts.map((text) => (
        <p key={text} className="dash-help-tip">
          {text}
        </p>
      ))}
    </div>
  )
}

function HelpFaq({ faqs, openFaqId = '' }) {
  if (!faqs?.length) return null
  return (
    <div className="dash-help-faqs">
      {faqs.map((faq) => (
        <details
          key={faq.id || faq.title}
          className="dash-help-faq"
          open={Boolean(faq.open) || (openFaqId && faq.id === openFaqId)}
        >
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

function PrimaryCta({ action, onNavigate, onAction }) {
  if (!action?.label) return null
  if (action.action && onAction) {
    return (
      <button type="button" className="btn dash-help-primary" onClick={() => onAction(action)}>
        {action.label}
      </button>
    )
  }
  if (!action?.url) return null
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

function formatIsoDate(iso) {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(String(iso))) return ''
  const [year, month, day] = String(iso).split('-')
  return `${day}/${month}/${year}`
}

export function StepHelpDialog({
  step,
  answers,
  country,
  destinationCity = null,
  finance = null,
  stageId,
  stageTitle,
  showStageLink = false,
  inline = false,
  onClose,
  onDone,
  onPatchAnswers,
}) {
  const ref = useRef(null)
  const closeRef = useRef(onClose)
  const [busy, setBusy] = useState(false)
  const [openFaqId, setOpenFaqId] = useState('')
  const [showDeliveryDate, setShowDeliveryDate] = useState(false)
  const [deliveryDate, setDeliveryDate] = useState('')
  const [showHelpBranch, setShowHelpBranch] = useState(false)
  const savedDeliveryDate = /^\d{4}-\d{2}-\d{2}$/.test(String(answers?.visaDeliveryDate || ''))
    ? String(answers.visaDeliveryDate)
    : ''
  const help = stepHelp(step, answers, country, { destinationCity, finance })
  const hasFaqs = Boolean(help?.faqs?.length)
  const doneLabel = help?.doneLabel || (step.done ? 'Desmarcar' : 'Concluir tarefa')
  const primary = help?.primaryAction || help?.links?.[0] || null
  const secondary = help?.secondaryActions || []
  const doneChoices = help?.doneChoices || []

  useEffect(() => {
    closeRef.current = onClose
  }, [onClose])

  useEffect(() => {
    if (savedDeliveryDate) setDeliveryDate(savedDeliveryDate)
  }, [savedDeliveryDate])

  useEffect(() => {
    if (help?.needsDeliveryDate && !savedDeliveryDate) {
      setShowDeliveryDate(true)
    }
  }, [help?.needsDeliveryDate, savedDeliveryDate])

  useEffect(() => {
    if (inline) return undefined
    const dialog = ref.current
    if (!dialog) return undefined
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
  }, [inline])

  async function markDone() {
    setBusy(true)
    await onDone?.()
    setBusy(false)
  }

  function runPrimaryAction(action) {
    if (action?.action === 'discover-doc') {
      setShowHelpBranch(true)
      setOpenFaqId('agora')
      return
    }
    if (action?.action === 'open-faq' && action.faqId) {
      setOpenFaqId(action.faqId)
    }
  }

  async function chooseDone(choice) {
    if (choice?.action === 'ask-delivery-date') {
      setShowDeliveryDate(true)
      return
    }
    if (choice?.action === 'numeros-mark' && choice.key && onPatchAnswers) {
      setBusy(true)
      const prev = answers?.numerosHave || {}
      await onPatchAnswers({
        numerosHave: { ...prev, [choice.key]: !prev[choice.key] },
      })
      setBusy(false)
      return
    }
    if (choice?.id === 'ajuda' && help?.helpBranch?.length) {
      setShowHelpBranch(true)
      return
    }
    if (!choice?.completes) return
    setBusy(true)
    await onDone?.()
    setBusy(false)
  }

  async function saveDeliveryDate(event) {
    event.preventDefault()
    if (!deliveryDate || !onPatchAnswers) return
    setBusy(true)
    await onPatchAnswers({ visaDeliveryDate: deliveryDate })
    setShowDeliveryDate(false)
    setBusy(false)
  }

  const panel = (
    <>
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
        <PrimaryCta action={primary} onNavigate={() => {}} onAction={runPrimaryAction} />
        {secondary.map((action) => (
          <PrimaryCta
            key={`${action.label}-${action.url}`}
            action={action}
            onNavigate={() => {}}
            onAction={runPrimaryAction}
          />
        ))}
      </div>

      {savedDeliveryDate && !showDeliveryDate ? (
        <section className="dash-help-section" aria-label="Data de entrega do visto">
          <p className="dash-help-intro">
            Data de entrega: <strong>{formatIsoDate(savedDeliveryDate)}</strong>
          </p>
          <button
            type="button"
            className="btn ghost"
            onClick={() => {
              setDeliveryDate(savedDeliveryDate)
              setShowDeliveryDate(true)
            }}
          >
            Alterar data
          </button>
        </section>
      ) : null}

      {showDeliveryDate ? (
        <section className="dash-help-section" aria-label="Data de entrega do visto">
          <form className="dash-help-date-form" onSubmit={saveDeliveryDate}>
            <h3>Em que dia você vai apresentar os documentos do visto?</h3>
            <p className="dash-help-intro">
              Informe a data do atendimento na VFS ou equivalente. Usamos só para orientar quando pedir a certidão.
            </p>
            <label className="field">
              <span>Data</span>
              <input
                type="date"
                value={deliveryDate}
                onChange={(event) => setDeliveryDate(event.target.value)}
                required
              />
            </label>
            <div className="dash-dialog-actions">
              <button type="submit" className="btn" disabled={busy || !deliveryDate}>
                Salvar a data
              </button>
              <button
                type="button"
                className="btn ghost"
                onClick={() => {
                  setShowDeliveryDate(false)
                  if (!savedDeliveryDate) setDeliveryDate('')
                }}
              >
                Ainda não sei
              </button>
            </div>
          </form>
        </section>
      ) : null}

      {showHelpBranch && help?.helpBranch?.length ? (
        <section className="dash-help-section" aria-label="Ajuda por situação">
          <h3>Qual dessas dúvidas você tem?</h3>
          <div className="dash-dialog-actions">
            {help.helpBranch.map((branch) => (
              <button
                key={branch.id}
                type="button"
                className="btn ghost"
                onClick={() => branch.faqId && setOpenFaqId(branch.faqId)}
              >
                {branch.label}
              </button>
            ))}
          </div>
        </section>
      ) : null}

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

      <HelpFaq faqs={help?.faqs} openFaqId={openFaqId} />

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
                onClick={() => chooseDone(choice)}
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
          {inline ? 'Fechar' : 'Voltar à tarefa'}
        </button>
      </div>
    </>
  )

  if (inline) {
    return (
      <section className="dash-help-box" id={`ajuda-${step.id}`} aria-labelledby="step-help-title">
        {panel}
      </section>
    )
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
      {panel}
    </dialog>
  )
}
