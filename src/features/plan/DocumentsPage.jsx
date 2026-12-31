import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useSession } from '../../app/useSession.jsx'
import { countryOf, pathOf } from '../../data/countries'
import { cidadePtById } from '../../data/cidades-pt'
import { DOC_STATUS } from '../../lib/format'
import { cycleActionDocument, cycleDocument, patchIntakeAnswers, planStats, startActionPlan, toggleActionStep } from '../../lib/session'
import { actionDocumentList, buildPlan, isIntakeReady, planStages, withActionChecks } from '../action/plan'
import { StepHelpDialog } from '../dashboard/StepHelpDialog'
import { HelpReveal } from '../dashboard/HelpReveal'
import './plan.css'

function stampNow() {
  return new Date()
}

export function DocumentsPage() {
  const user = useSession()
  const [now] = useState(stampNow)
  const [openId, setOpenId] = useState(null)
  const [help, setHelp] = useState(null)
  const country = countryOf(user.plan?.countryCode || user.intake?.countryCode)
  const path = pathOf(user.plan)
  const answers = user.intake?.answers || {}
  const intakeReady = isIntakeReady(user.intake, country?.code)
  const actionRaw = intakeReady && country ? buildPlan(country, answers, now, { finance: user.finance, name: user.name }) : null
  const action = actionRaw ? withActionChecks(actionRaw, user.plan?.actionChecks || {}) : null
  const actionDocs = action ? actionDocumentList(action, user.plan?.actionDocs || {}) : []
  const pathStats = path ? planStats(user.plan, path) : null
  const readyCount = actionDocs.filter((doc) => doc.status === 'pronto').length
  const destinationCity = cidadePtById(user.plan?.destinationCityId)

  useEffect(() => {
    document.title = 'Documentos · Rumo'
  }, [])

  useEffect(() => {
    if (user.plan?.countryCode) return
    if (!isIntakeReady(user.intake, user.intake?.countryCode)) return
    startActionPlan(user.intake.countryCode, user.intake.answers || {})
  }, [user.plan?.countryCode, user.intake])

  function openHelp(document) {
    if (!action) return
    if (openId === document.id) {
      setOpenId(null)
      setHelp(null)
      return
    }
    const step = action.steps.find((item) => item.id === document.id)
    if (!step) return
    const stages = planStages(action, answers)
    const stage = stages.find((item) => item.steps.some((row) => row.id === document.id))
    setOpenId(document.id)
    setHelp({
      step,
      stageId: stage?.id,
      stageTitle: stage?.title,
    })
  }

  function closeHelp() {
    setOpenId(null)
    setHelp(null)
  }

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
        <Link className="btn" to={`/paises/${country.code}?editar=1`}>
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
          <p className="lead">Toque em “Alterar andamento” para marcar o status. Abra a explicação quando precisar de orientação.</p>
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
              const step = action?.steps.find((item) => item.id === document.id)
              const hasHelp = Boolean(step)
              const expanded = openId === document.id
              return (
                <li key={document.id} className={`plan-item doc-item is-${document.status}`}>
                  <div className="plan-item-row">
                    {hasHelp ? (
                      <button
                        type="button"
                        className="plan-item-main"
                        aria-expanded={expanded}
                        onClick={() => openHelp(document)}
                      >
                        <span className="plan-item-title">{document.name}</span>
                        <span className="plan-item-hint">Abrir explicação completa</span>
                      </button>
                    ) : (
                      <div className="plan-item-main static">
                        <span className="plan-item-title">{document.name}</span>
                        {document.note ? <p className="plan-item-detail always">{document.note}</p> : null}
                      </div>
                    )}
                    <DocStatus
                      document={document}
                      onCycle={() => cycleActionDocument(document.id, document.status)}
                    />
                  </div>
                  {hasHelp && expanded && document.note ? (
                    <p className="plan-item-detail">{document.note}</p>
                  ) : null}
                  <HelpReveal open={Boolean(help && help.step.id === document.id && country)}>
                    {help && help.step.id === document.id && country ? (
                      <StepHelpDialog
                        key={help.step.id}
                        inline
                        step={help.step}
                        answers={answers}
                        country={country}
                        destinationCity={destinationCity}
                        finance={user.finance}
                        accountName={user.name}
                        stageId={help.stageId}
                        stageTitle={help.stageTitle}
                        onClose={closeHelp}
                        onDone={async () => {
                          await toggleActionStep(help.step.id, Boolean(help.step.done))
                          closeHelp()
                        }}
                        onPatchAnswers={patchIntakeAnswers}
                      />
                    ) : null}
                  </HelpReveal>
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
                  <DocStatus document={document} onCycle={() => cycleDocument(document.id)} />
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

function DocStatus({ document, onCycle }) {
  return (
    <div className="doc-status-col">
      <span className="plan-item-hint doc-status-hint">Alterar andamento</span>
      <button
        type="button"
        className={`status status-${document.status}`}
        onClick={onCycle}
        aria-label={`${document.name}: ${DOC_STATUS[document.status]}. Toque para mudar o andamento.`}
      >
        {DOC_STATUS[document.status]}
      </button>
    </div>
  )
}