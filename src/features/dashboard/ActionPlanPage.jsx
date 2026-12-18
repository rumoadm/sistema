import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useSession } from '../../app/useSession.jsx'
import { countryOf } from '../../data/countries'
import { IconChevron } from '../../components/Icons'
import { toggleActionStep } from '../../lib/session'
import { buildPlan, financeSummary, isIntakeReady, planStages, withActionChecks } from '../action/plan'
import { StepHelpDialog } from './StepHelpDialog'
import './dashboard.css'

function stampNow() {
  return new Date()
}

export function ActionPlanPage() {
  const user = useSession()
  const [now] = useState(stampNow)
  const [searchParams, setSearchParams] = useSearchParams()
  const [help, setHelp] = useState(null)
  const country = countryOf(user.plan?.countryCode || user.intake?.countryCode)
  const intakeReady = isIntakeReady(user.intake, country?.code)
  const actionRaw = intakeReady && country ? buildPlan(country, user.intake.answers, now, { finance: user.finance }) : null
  const action = actionRaw ? withActionChecks(actionRaw, user.plan?.actionChecks || {}) : null
  const stages = action ? planStages(action) : []
  const parallelMode = searchParams.get('modo') === 'paralelo'
  const nextId = action?.steps?.find((step) => !step.done)?.id
  const nextStageId = stages.find((stage) => stage.steps.some((step) => step.id === nextId))?.id
  const parallelStageId =
    stages.find(
      (stage) => stage.id !== nextStageId && stage.steps.some((step) => !step.done),
    )?.id ||
    stages.find((stage) => stage.steps.some((step) => !step.done && step.id !== nextId))?.id ||
    null
  const requested = searchParams.get('etapa')
  const activeStage =
    (requested && stages.some((stage) => stage.id === requested) && requested) ||
    (parallelMode && parallelStageId) ||
    stages.find((stage) => stage.steps.some((step) => !step.done))?.id ||
    stages[0]?.id ||
    null
  const finance = financeSummary(user.intake?.answers || {})
  const active = stages.find((stage) => stage.id === activeStage) || null

  const doneCount = action?.steps?.filter((step) => step.done).length || 0
  const totalCount = action?.steps?.length || 0

  function setStage(stageId) {
    const nextParams = {}
    if (stageId && stageId !== stages[0]?.id) nextParams.etapa = stageId
    if (parallelMode) nextParams.modo = 'paralelo'
    setSearchParams(nextParams)
  }

  useEffect(() => {
    document.title = 'Plano de ação · Rumo'
  }, [])

  if (!country || !stages.length) {
    return (
      <div className="page dash">
        <p className="eyebrow">Plano de ação</p>
        <h1>Ainda não está pronto</h1>
        <p className="lead">Responda o formulário do destino para montar as etapas.</p>
        <Link className="btn" to="/plano">
          Voltar ao resumo
        </Link>
      </div>
    )
  }

  return (
    <div className="page dash">
      <header className="dash-hero-copy">
        <p className="eyebrow">
          Meu plano <span aria-hidden="true">/</span> {country.name}
        </p>
        <h1>{parallelMode ? 'Em paralelo' : 'Plano de ação'}</h1>
        <p className="lead">
          {parallelMode
            ? 'Enquanto o próximo passo anda, adiante outras etapas do plano.'
            : `${doneCount} de ${totalCount} tarefas · por etapas, na ordem do seu caso.`}
        </p>
        {parallelMode ? (
          <p className="dash-parallel-note">
            O passo principal continua marcado no plano. Aqui você vê o que dá para fazer ao mesmo
            tempo.
          </p>
        ) : null}
      </header>

      <section className="dash-board" aria-label="Plano de ação completo">
        <div className="dash-board-head">
          <h2>Etapas</h2>
          <p>
            {doneCount} de {totalCount} tarefas
          </p>
        </div>
        <div className="dash-stage-tabs" role="tablist" aria-label="Etapas">
          {stages.map((stage) => {
            const done = stage.steps.filter((step) => step.done).length
            const total = stage.steps.length
            const on = stage.id === activeStage
            return (
              <button
                key={stage.id}
                type="button"
                role="tab"
                aria-selected={on}
                className={on ? 'dash-stage-tab on' : 'dash-stage-tab'}
                onClick={() => setStage(stage.id)}
              >
                <span>{stage.title}</span>
                <small>
                  {done}/{total}
                </small>
              </button>
            )
          })}
        </div>

        {active ? (
          <div className="dash-stage-panel" role="tabpanel">
            {active.id === 'reserva' && finance.length ? (
              <div className="dash-finance" aria-label="Resumo financeiro">
                <p className="dash-finance-lead">Plano financeiro a partir do que você respondeu.</p>
                <dl className="dash-finance-cards">
                  {finance.map((card) => (
                    <div key={card.id}>
                      <dt>{card.label}</dt>
                      <dd>{card.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            ) : null}
            <ol className="dash-steps">
              {active.steps.map((item) => {
                const isNext = item.id === nextId && !item.done
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      className={['dash-step', item.done ? 'is-done' : '', isNext ? 'is-next' : '']
                        .filter(Boolean)
                        .join(' ')}
                      onClick={() => setHelp({ step: item, stageId: active.id, stageTitle: active.title })}
                    >
                      <span className="dash-step-mark" aria-hidden="true">
                        {item.done ? (
                          <svg viewBox="0 0 12 12" width="12" height="12">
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
                      </span>
                      <span className="dash-step-copy">
                        {isNext ? <span className="dash-step-badge">Próximo passo</span> : null}
                        <h4>{item.title}</h4>
                        <p>{item.detail}</p>
                      </span>
                      <span className="dash-step-go" aria-hidden="true">
                        <IconChevron />
                      </span>
                    </button>
                  </li>
                )
              })}
            </ol>
          </div>
        ) : null}
      </section>

      {help ? (
        <StepHelpDialog
          key={help.step.id}
          step={help.step}
          answers={user.intake?.answers || {}}
          country={country}
          stageId={help.stageId}
          stageTitle={help.stageTitle}
          onClose={() => setHelp(null)}
          onDone={async () => {
            await toggleActionStep(help.step.id, Boolean(help.step.done))
            setHelp(null)
          }}
        />
      ) : null}
    </div>
  )
}
