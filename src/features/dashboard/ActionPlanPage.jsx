import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useSession } from '../../app/useSession.jsx'
import { countryOf } from '../../data/countries'
import { IconChevron } from '../../components/Icons'
import { buildPlan, financeSummary, planStages } from '../action/plan'
import './dashboard.css'

function stampNow() {
  return new Date()
}

export function ActionPlanPage() {
  const user = useSession()
  const [now] = useState(stampNow)
  const [searchParams, setSearchParams] = useSearchParams()
  const country = countryOf(user.plan?.countryCode || user.intake?.countryCode)
  const intakeReady =
    user.intake &&
    user.intake.status !== 'draft' &&
    user.intake.countryCode === country?.code &&
    user.intake.answers
  const action = intakeReady && country ? buildPlan(country, user.intake.answers, now) : null
  const stages = action ? planStages(action) : []
  const requested = searchParams.get('etapa')
  const activeStage =
    (requested && stages.some((stage) => stage.id === requested) && requested) ||
    stages.find((stage) => stage.steps.some((step) => !step.done))?.id ||
    stages[0]?.id ||
    null
  const finance = financeSummary(user.intake?.answers || {})
  const nextId = action?.steps?.find((step) => !step.done)?.id

  useEffect(() => {
    document.title = 'Tarefas · Rumo'
  }, [])

  if (!country || !stages.length) {
    return (
      <div className="page dash">
        <p className="eyebrow">Plano</p>
        <h1>Tarefas</h1>
        <p className="lead">O plano de ação ainda não está pronto.</p>
        <Link className="btn" to="/plano">
          Voltar ao plano
        </Link>
      </div>
    )
  }

  return (
    <div className="page dash">
      <p className="eyebrow">
        Meu plano <span aria-hidden="true">/</span> {country.name}
      </p>
      <div className="dash-hero-top">
        <div className="dash-hero-copy">
          <h1>Todas as tarefas</h1>
          <p className="lead">Por etapas, na ordem do seu caso.</p>
        </div>
        <Link className="btn ghost dash-adjust" to="/plano">
          Voltar ao plano
        </Link>
      </div>

      <section className="dash-board" aria-label="Plano de ação completo">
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
                onClick={() => setSearchParams(stage.id === stages[0]?.id ? {} : { etapa: stage.id })}
              >
                <span>{stage.title}</span>
                <small>
                  {done}/{total}
                </small>
              </button>
            )
          })}
        </div>

        {stages.map((stage) => {
          if (stage.id !== activeStage) return null
          return (
            <div key={stage.id} className="dash-stage-panel" role="tabpanel">
              {stage.id === 'reserva' && finance.length ? (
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
                {stage.steps.map((item) => {
                  const isNext = item.id === nextId && !item.done
                  return (
                    <li
                      key={item.id}
                      className={[item.done ? 'is-done' : '', isNext ? 'is-next' : ''].filter(Boolean).join(' ') || undefined}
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
                      <div className="dash-step-copy">
                        {isNext ? <span className="dash-step-badge">Próximo passo</span> : null}
                        <h4>{item.title}</h4>
                        <p>{item.detail}</p>
                      </div>
                      <span className="dash-step-go" aria-hidden="true">
                        <IconChevron />
                      </span>
                    </li>
                  )
                })}
              </ol>
            </div>
          )
        })}
      </section>
    </div>
  )
}
