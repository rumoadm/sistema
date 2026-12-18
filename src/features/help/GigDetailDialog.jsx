import { useEffect, useRef, useState } from 'react'
import { toggleActionStep } from '../../lib/session'
import '../dashboard/dashboard.css'
import './extra-income.css'

function checkId(jobId, index) {
  return `gig-${jobId}-${index}`
}

function ListBlock({ title, items }) {
  if (!items?.length) return null
  return (
    <section className="dash-help-section">
      <h3>{title}</h3>
      <ul className="gig-bullet-list">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </section>
  )
}

function passoOf(item) {
  if (!item) return { titulo: '', detalhe: '' }
  if (typeof item === 'string') return { titulo: item, detalhe: '' }
  return {
    titulo: String(item.titulo || item.title || '').trim(),
    detalhe: String(item.detalhe || item.detail || '').trim(),
  }
}

export function GigDetailDialog({ job, checks = {}, sellingCar, onClose }) {
  const ref = useRef(null)
  const closeRef = useRef(onClose)
  const [busy, setBusy] = useState(false)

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

  async function toggleStep(index, currentlyDone) {
    setBusy(true)
    await toggleActionStep(checkId(job.id, index), currentlyDone)
    setBusy(false)
  }

  const links = (job.onde_se_cadastrar || []).filter((row) => row.url)
  const plainPlaces = (job.onde_se_cadastrar || []).filter((row) => !row.url)
  const videos = job.videos || []

  return (
    <dialog
      className="dash-dialog dash-dialog-help gig-dialog"
      ref={ref}
      aria-labelledby="gig-help-title"
      onClick={(event) => {
        if (event.target === ref.current) closeRef.current?.()
      }}
    >
      <button type="button" className="dash-dialog-close" onClick={() => closeRef.current?.()} aria-label="Fechar">
        <svg viewBox="0 0 12 12" width="14" height="14" aria-hidden="true">
          <path d="M2 2l8 8M10 2 2 10" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      </button>

      <p className="eyebrow">Trabalho extra</p>
      <h2 id="gig-help-title">{job.titulo}</h2>
      {job.resumo ? <p className="dash-dialog-lead">{job.resumo}</p> : null}

      {sellingCar && job.id === 'motorista' ? (
        <p className="gig-sell-car-note">
          Você marcou que vai vender o carro. Defina até quando vai rodar antes de anunciar.
        </p>
      ) : null}

      <ListBlock title="Como funciona" items={job.como_funciona} />
      <ListBlock title="O que você precisa" items={job.o_que_precisa} />
      {job.id === 'motorista' ? (
        <p className="dash-help-tip">
          O CRLV (Certificado de Registro e Licenciamento do Veículo) é o documento que comprova que o carro está
          licenciado para circular — os aplicativos pedem que ele esteja em dia.
        </p>
      ) : null}

      {(links.length || plainPlaces.length) ? (
        <section className="dash-help-section">
          <h3>Onde se cadastrar</h3>
          {links.length ? (
            <ul className="gig-signup-links">
              {links.map((row) => (
                <li key={row.nome + row.url}>
                  <a className="btn ghost gig-signup-btn" href={row.url} target="_blank" rel="noopener noreferrer">
                    {row.nome}
                  </a>
                  {row.obs ? <span className="gig-signup-obs">{row.obs}</span> : null}
                </li>
              ))}
            </ul>
          ) : null}
          {plainPlaces.length ? (
            <ul className="gig-plain-places">
              {plainPlaces.map((row) => (
                <li key={row.nome}>
                  <strong>{row.nome}</strong>
                  {row.obs ? ` — ${row.obs}` : ''}
                </li>
              ))}
            </ul>
          ) : null}
        </section>
      ) : null}

      {job.passo_a_passo?.length ? (
        <section className="dash-help-section" aria-label="Passo a passo">
          <h3>Passo a passo</h3>
          <p className="gig-steps-lead">Marque conforme for concluindo. Um passo de cada vez.</p>
          <ol className="gig-checklist">
            {job.passo_a_passo.map((raw, index) => {
              const item = passoOf(raw)
              const id = checkId(job.id, index)
              const done = Boolean(checks[id])
              return (
                <li key={id} className={done ? 'is-done' : undefined}>
                  <label className="gig-check">
                    <input
                      type="checkbox"
                      checked={done}
                      disabled={busy}
                      onChange={() => toggleStep(index, done)}
                    />
                    <span className="gig-check-copy">
                      <span className="gig-check-num">Passo {index + 1}</span>
                      <strong>{item.titulo}</strong>
                      {item.detalhe ? <span className="gig-check-detail">{item.detalhe}</span> : null}
                    </span>
                  </label>
                </li>
              )
            })}
          </ol>
        </section>
      ) : null}

      <ListBlock title="Custos e cuidados" items={job.custos_e_cuidados} />

      {job.combina_com_a_mudanca ? (
        <section className="dash-help-section">
          <h3>Combina com a sua mudança?</h3>
          <p className="dash-help-tip">{job.combina_com_a_mudanca}</p>
        </section>
      ) : null}

      {videos.length ? (
        <section className="dash-help-section" aria-label="Vídeo">
          <h3>Vídeo</h3>
          <ul className="dash-help-videos">
            {videos.map((video) => (
              <li key={video.youtubeId}>
                <div className="dash-help-embed">
                  <iframe
                    src={`https://www.youtube-nocookie.com/embed/${video.youtubeId}`}
                    title={video.titulo}
                    loading="lazy"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                    referrerPolicy="strict-origin-when-cross-origin"
                  />
                </div>
                <a
                  href={`https://www.youtube.com/watch?v=${video.youtubeId}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {video.titulo}
                </a>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <p className="gig-footer">
        Atualizado em {job.atualizado_em}. Confira os requisitos no site oficial antes de começar.
      </p>
    </dialog>
  )
}
