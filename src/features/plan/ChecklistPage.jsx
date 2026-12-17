import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useSession } from '../../app/useSession.jsx'
import { countryOf, pathOf } from '../../data/countries'
import { IconChevron } from '../../components/Icons'
import { reviewedOn } from '../../lib/format'
import { planStats, startActionPlan, toggleActionStep, toggleTask } from '../../lib/session'
import { actionProgress, buildPlan, planStages, withActionChecks } from '../action/plan'
import './plan.css'

function stampNow() {
  return new Date()
}

export function ChecklistPage() {
  const user = useSession()
  const [now] = useState(stampNow)
  const [openStage, setOpenStage] = useState(null)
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
  const stages = action ? planStages(action) : []
  const progress = action ? actionProgress(action) : null
  const pathStats = path ? planStats(user.plan, path) : null
  const activeStage =
    openStage ||
    stages.find((stage) => stage.steps.some((step) => !step.done))?.id ||
    stages[0]?.id ||
    null

  useEffect(() => {
    document.title = 'Checklist · Rumo'
  }, [])

  useEffect(() => {
    if (user.plan?.countryCode) return
    if (user.intake?.status !== 'done' || !user.intake?.countryCode) return
    startActionPlan(user.intake.countryCode, user.intake.answers || {})
  }, [user.plan?.countryCode, user.intake])

  if (!country) {
    return (
      <div className="page plan">
        <h1>Checklist</h1>
        <p className="lead">Escolha um destino para montar o checklist do processo.</p>
        <Link className="btn" to="/paises">
          Ver destinos
        </Link>
      </div>
    )
  }

  if (!stages.length && !path) {
    return (
      <div className="page plan">
        <p className="eyebrow">{country.name}</p>
        <h1>Checklist</h1>
        <p className="lead">O checklist abre depois do plano de ação. Conte sua situação para organizar as tarefas.</p>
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
          <h1>Checklist</h1>
          <p className="lead">Toque para marcar. Abra o detalhe só quando quiser.</p>
        </div>
        {progress ? (
          <p className="plan-progress">
            {progress.done}/{progress.total}
          </p>
        ) : null}
      </header>

      {stages.length ? (
        <section className="plan-board" aria-label="Checklist por etapas">
          <div className="plan-stage-tabs" role="tablist" aria-label="Etapas">
            {stages.map((stage) => {
              const done = stage.steps.filter((step) => step.done).length
              const on = stage.id === activeStage
              return (
                <button
                  key={stage.id}
                  type="button"
                  role="tab"
                  aria-selected={on}
                  className={on ? 'plan-stage-tab on' : 'plan-stage-tab'}
                  onClick={() => {
                    setOpenStage(stage.id)
                    setOpenId(null)
                  }}
                >
                  {stage.title}
                  <small>
                    {done}/{stage.steps.length}
                  </small>
                </button>
              )
            })}
          </div>

          {stages.map((stage) => {
            if (stage.id !== activeStage) return null
            return (
              <ol key={stage.id} className="plan-list" role="tabpanel">
                {stage.steps.map((step) => {
                  const open = openId === step.id
                  return (
                    <li key={step.id} className={step.done ? 'plan-item is-done' : 'plan-item'}>
                      <div className="plan-item-row">
                        <button
                          type="button"
                          className={step.done ? 'plan-check on' : 'plan-check'}
                          aria-pressed={step.done}
                          aria-label={step.done ? `Desmarcar ${step.title}` : `Marcar ${step.title}`}
                          onClick={() => toggleActionStep(step.id, step.done)}
                        >
                          {step.done ? (
                            <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true">
                              <path
                                d="M2.5 6.2 5 8.7 9.5 3.5"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.8"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </svg>
                          ) : null}
                        </button>
                        <button
                          type="button"
                          className="plan-item-main"
                          aria-expanded={open}
                          onClick={() => setOpenId(open ? null : step.id)}
                        >
                          <span className="plan-item-title">{step.title}</span>
                          <span className="plan-item-hint">{open ? 'Fechar' : 'Ver mais'}</span>
                          <span className={open ? 'plan-item-chev on' : 'plan-item-chev'} aria-hidden="true">
                            <IconChevron />
                          </span>
                        </button>
                      </div>
                      {open ? <p className="plan-item-detail">{step.detail}</p> : null}
                    </li>
                  )
                })}
              </ol>
            )
          })}
        </section>
      ) : null}

      {pathStats?.tasks?.length ? (
        <section className="plan-board" aria-label="Checklist do caminho">
          <div className="plan-board-head">
            <h2>{path.name}</h2>
            <p>Checklist do caminho aberto</p>
          </div>
          <PathTasks tasks={pathStats.tasks} />
          {path.official?.url ? (
            <p className="notice">
              Confira a lista no{' '}
              <a href={path.official.url} target="_blank" rel="noopener noreferrer">
                {path.official.label}
              </a>
              {path.official.reviewed ? `, fonte conferida em ${reviewedOn(path.official.reviewed)}` : ''}.
            </p>
          ) : null}
        </section>
      ) : null}

      <p className="notice">O Rumo organiza o processo. Não promete visto e não substitui um advogado.</p>
    </div>
  )
}

function PathTasks({ tasks }) {
  return (
    <ol className="plan-list">
      {tasks.map((task) => (
        <li key={task.id} className={task.done ? 'plan-item is-done' : 'plan-item'}>
          <div className="plan-item-row">
            <button
              type="button"
              className={task.done ? 'plan-check on' : 'plan-check'}
              aria-pressed={task.done}
              onClick={() => toggleTask(task.id)}
            >
              {task.done ? '✓' : null}
            </button>
            <div className="plan-item-main static">
              <span className="plan-item-title">{task.title}</span>
              <span className="plan-item-detail always">{task.detail}</span>
            </div>
          </div>
        </li>
      ))}
    </ol>
  )
}
