import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useSession } from '../../app/useSession.jsx'
import { countryOf, pathOf } from '../../data/countries'
import { DOC_STATUS } from '../../lib/format'
import { cycleActionDocument, cycleDocument, planStats, startActionPlan } from '../../lib/session'
import { actionDocumentList, buildPlan, withActionChecks } from '../action/plan'
import './plan.css'

function stampNow() {
  return new Date()
}

export function DocumentsPage() {
  const user = useSession()
  const [now] = useState(stampNow)
  const [openId, setOpenId] = useState(null)
  const country = countryOf(user.plan?.countryCode || user.intake?.countryCode)
  const path = pathOf(user.plan)
  const intakeReady =
    user.intake &&
    user.intake.status !== 'draft' &&
    user.intake.countryCode === country?.code &&
    user.intake.answers
  const actionRaw = intakeReady && country ? buildPlan(country, user.intake.answers, now) : null
  const action = actionRaw ? withActionChecks(actionRaw, user.plan?.actionChecks || {}) : null
  const actionDocs = action ? actionDocumentList(action, user.plan?.actionDocs || {}) : []
  const pathStats = path ? planStats(user.plan, path) : null
  const readyCount = actionDocs.filter((doc) => doc.status === 'pronto').length

  useEffect(() => {
    document.title = 'Documentos · Rumo'
  }, [])

  useEffect(() => {
    if (user.plan?.countryCode) return
    if (user.intake?.status !== 'done' || !user.intake?.countryCode) return
    startActionPlan(user.intake.countryCode, user.intake.answers || {})
  }, [user.plan?.countryCode, user.intake])

  if (!country) {
    return (
      <div className="page plan">
        <h1>Documentos</h1>
        <p className="lead">Escolha um destino para organizar a papelada do processo.</p>
        <Link className="btn" to="/paises">
          Ver destinos
        </Link>
      </div>
    )
  }

  if (!actionDocs.length && !pathStats?.documents?.length) {
    return (
      <div className="page plan">
        <p className="eyebrow">{country.name}</p>
        <h1>Documentos</h1>
        <p className="lead">A lista de documentos abre com o plano de ação. Conte sua situação para saber o que separar.</p>
        <Link className="btn" to={`/paises/${country.code}`}>
          Montar plano
        </Link>
      </div>
    )
  }

  return (
    <div className="page plan">
      <p className="eyebrow">
        Meu plano <span aria-hidden="true">/</span> {country.name}
      </p>
      <header className="plan-head">
        <div>
          <h1>Documentos</h1>
          <p className="lead">Toque no status para avançar. Abra o detalhe só quando precisar.</p>
        </div>
        {actionDocs.length ? (
          <p className="plan-progress">
            {readyCount}/{actionDocs.length}
          </p>
        ) : null}
      </header>

      {actionDocs.length ? (
        <section className="plan-board" aria-label="Documentos do processo">
          <ul className="plan-list docs-list">
            {actionDocs.map((document) => {
              const open = openId === document.id
              return (
                <li key={document.id} className={`plan-item doc-item is-${document.status}`}>
                  <div className="plan-item-row">
                    <button
                      type="button"
                      className="plan-item-main"
                      aria-expanded={open}
                      onClick={() => setOpenId(open ? null : document.id)}
                    >
                      <span className="plan-item-title">{document.name}</span>
                      <span className="plan-item-hint">{open ? 'Fechar' : 'Ver mais'}</span>
                    </button>
                    <button
                      type="button"
                      className={`status status-${document.status}`}
                      onClick={() => cycleActionDocument(document.id, document.status)}
                      aria-label={`${document.name}: ${DOC_STATUS[document.status]}. Toque para mudar.`}
                    >
                      {DOC_STATUS[document.status]}
                    </button>
                  </div>
                  {open ? <p className="plan-item-detail">{document.note}</p> : null}
                </li>
              )
            })}
          </ul>
        </section>
      ) : null}

      {pathStats?.documents?.length ? (
        <section className="plan-board" aria-label="Documentos do caminho">
          <div className="plan-board-head">
            <h2>{path.name}</h2>
            <p>Documentos do caminho aberto</p>
          </div>
          <ul className="plan-list docs-list">
            {pathStats.documents.map((document) => (
              <li key={document.id} className={`plan-item doc-item is-${document.status}`}>
                <div className="plan-item-row">
                  <div className="plan-item-main static">
                    <span className="plan-item-title">{document.name}</span>
                    <span className="plan-item-detail always">{document.note}</span>
                  </div>
                  <button
                    type="button"
                    className={`status status-${document.status}`}
                    onClick={() => cycleDocument(document.id)}
                    aria-label={`${document.name}: ${DOC_STATUS[document.status]}. Toque para mudar.`}
                  >
                    {DOC_STATUS[document.status]}
                  </button>
                </div>
              </li>
            ))}
          </ul>
          {path.official?.url ? (
            <p className="notice">
              A lista muda conforme o caminho. Veja o{' '}
              <a href={path.official.url} target="_blank" rel="noopener noreferrer">
                {path.official.label}
              </a>
              .
            </p>
          ) : null}
        </section>
      ) : null}

      <p className="notice">O Rumo organiza a papelada. Confira sempre a fonte oficial do seu caminho.</p>
    </div>
  )
}
