import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useSession } from '../../app/useSession.jsx'
import { countryOf, pathOf } from '../../data/countries'
import { Flag } from '../../components/Flag'
import { IconChevron, IconCompass, IconGear, IconPlane } from '../../components/Icons'
import { greeting, reviewedOn } from '../../lib/format'
import { planStats, startActionPlan } from '../../lib/session'
import { actionProgress, buildPlan, financeSummary, planStages } from '../action/plan'
import './dashboard.css'

function stampNow() {
  return new Date()
}

function dateLabel(iso) {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return ''
  const [year, month, day] = iso.split('-')
  return `${day}/${month}/${year}`
}

export function DashboardPage() {
  const user = useSession()
  const [now] = useState(stampNow)
  const [openStage, setOpenStage] = useState(null)
  const countryCode = user.plan?.countryCode || user.intake?.countryCode
  const country = countryOf(countryCode)

  useEffect(() => {
    if (user.plan?.countryCode) return
    if (user.intake?.status !== 'done' || !user.intake?.countryCode) return
    startActionPlan(user.intake.countryCode, user.intake.answers || {})
  }, [user.plan?.countryCode, user.intake])

  const path = pathOf(user.plan)
  const intakeReady =
    user.intake &&
    user.intake.status !== 'draft' &&
    user.intake.countryCode === country?.code &&
    user.intake.answers
  const action = intakeReady ? buildPlan(country, user.intake.answers, now) : null
  const stages = action ? planStages(action) : []
  const progress = action ? actionProgress(action) : null
  const checklist = path ? planStats(user.plan, path) : null
  const next = progress?.next || checklist?.next || null
  const percent = progress?.total ? progress.progress : checklist?.progress || 0
  const doneCount = progress?.done ?? checklist?.done ?? 0
  const totalCount = progress?.total ?? checklist?.total ?? 0
  const routeLabel = path?.name || sustainLabel(user.intake?.answers?.sustain) || 'Plano de ação'
  const moveWhen = whenLabel(user.intake?.answers)
  const activeStage =
    openStage ||
    stages.find((stage) => stage.steps.some((step) => !step.done))?.id ||
    stages[0]?.id ||
    null
  const nextId = next?.id
  const finance = financeSummary(user.intake?.answers || {})

  useEffect(() => {
    document.title = 'Plano · Rumo'
  }, [])

  if (!country) {
    return (
      <div className="page dash">
        <h1>Escolha um destino</h1>
        <p className="lead">O plano começa quando você escolhe o país.</p>
        <Link className="btn" to="/paises">
          Ver destinos
        </Link>
      </div>
    )
  }

  return (
    <div className="page dash">
      <header className="dash-hero">
        <div className="dash-hero-top">
          <div className="dash-hero-copy">
            <p className="eyebrow">
              Meu plano <span aria-hidden="true">/</span> {country.name}
            </p>
            <h1>{greeting(user.name)}!</h1>
          </div>
          <Link className="btn ghost dash-adjust" to={`/paises/${country.code}`}>
            <IconGear />
            Ajustar respostas
          </Link>
        </div>

        <div
          className="dash-route"
          style={{ '--dash-progress': `${percent}%` }}
          role="img"
          aria-label={`Progresso do plano: ${percent}%${totalCount ? `, ${doneCount} de ${totalCount}` : ''}`}
        >
          <div className="dash-route-end">
            <span className="dash-route-flag">
              <Flag code="BR" />
            </span>
            <span>Brasil</span>
          </div>
          <div className="dash-route-track">
            <span className="dash-route-fill" />
            <span className="dash-route-plane" aria-hidden="true">
              <IconPlane />
            </span>
          </div>
          <div className="dash-route-end">
            <span className="dash-route-flag">
              <Flag code={country.code} />
            </span>
            <span>{country.name}</span>
          </div>
          <p className="dash-route-meta">
            {percent}% concluído
            {totalCount ? (
              <>
                <span aria-hidden="true"> · </span>
                {doneCount} de {totalCount} tarefas
              </>
            ) : null}
          </p>
        </div>
      </header>

      {action?.alert ? <p className="dash-alert">{action.alert}</p> : null}

      <section className="dash-top" aria-label="Resumo">
        <article className="dash-next">
          <p className="eyebrow">
            <IconCompass />
            Próximo passo
          </p>
          <h2>{next ? next.title : 'Plano em dia'}</h2>
          <p>{next ? next.detail : 'As etapas deste plano estão concluídas por agora.'}</p>
          <div className="dash-next-actions">
            {next && stages.length ? (
              <button
                type="button"
                className="btn"
                onClick={() => {
                  const stage = stages.find((item) => item.steps.some((step) => step.id === next.id))
                  if (stage) setOpenStage(stage.id)
                }}
              >
                Ver tarefa
                <IconChevron />
              </button>
            ) : path ? (
              <Link className="btn" to="/checklist">
                Abrir checklist
                <IconChevron />
              </Link>
            ) : null}
          </div>
        </article>

        <Link className="dash-dest" to={`/paises/${country.code}/sobre`}>
          {country.cover ? (
            <img
              className="dash-dest-photo"
              src={`${import.meta.env.BASE_URL}${country.cover}`}
              alt={country.coverAlt || country.name}
            />
          ) : null}
          <div className="dash-dest-body">
            <div className="dash-dest-row">
              <h2>{country.name}</h2>
              <IconChevron />
            </div>
            <ul className="dash-dest-facts">
              <li>{routeLabel}</li>
              {moveWhen ? <li>{moveWhen}</li> : null}
            </ul>
          </div>
        </Link>
      </section>

      {stages.length ? (
        <section className="dash-board" aria-label="Plano de ação por etapas">
          <div className="dash-board-head">
            <div>
              <h2>Plano de ação</h2>
              <p>Uma tarefa por vez. O restante fica na lista completa.</p>
            </div>
            <Link className="dash-board-more" to="/plano/tarefas">
              Ver todas
              <IconChevron />
            </Link>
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
                  onClick={() => setOpenStage(stage.id)}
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
            const focus = stage.steps.find((step) => !step.done) || stage.steps[stage.steps.length - 1]
            const done = stage.steps.filter((step) => step.done).length
            const stageDone = done === stage.steps.length
            const isNext = focus && focus.id === nextId && !focus.done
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

                {focus ? (
                  <article className={['dash-focus', stageDone ? 'is-done' : '', isNext ? 'is-next' : ''].filter(Boolean).join(' ')}>
                    <div className="dash-focus-top">
                      <span className="dash-step-mark" aria-hidden="true">
                        {focus.done ? (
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
                        {stageDone ? (
                          <span className="dash-step-badge">Etapa concluída</span>
                        ) : isNext ? (
                          <span className="dash-step-badge">Próximo passo</span>
                        ) : (
                          <span className="dash-step-badge">Nesta etapa</span>
                        )}
                        <h3>{focus.title}</h3>
                        <p>{focus.detail}</p>
                      </div>
                    </div>
                    <p className="dash-focus-count">
                      {done} de {stage.steps.length} nesta etapa
                    </p>
                  </article>
                ) : null}

                {stage.steps.length > 1 ? (
                  <Link className="dash-board-more dash-board-more-stage" to={`/plano/tarefas?etapa=${stage.id}`}>
                    Ver as {stage.steps.length} tarefas de {stage.title.toLowerCase()}
                    <IconChevron />
                  </Link>
                ) : null}
              </div>
            )
          })}
        </section>
      ) : null}

      {action?.notes?.length ? (
        <section className="dash-notes" aria-label="Observações">
          <h2>Para ter em mente</h2>
          <ul>
            {action.notes.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
        </section>
      ) : null}

      <p className="notice">
        O Rumo organiza o seu plano. Não promete visto e não substitui um advogado.
        {path?.official?.url ? (
          <>
            {' '}
            Confira as regras no{' '}
            <a href={path.official.url} target="_blank" rel="noopener noreferrer">
              {path.official.label}
            </a>
            {path.official.reviewed ? `, fonte conferida em ${reviewedOn(path.official.reviewed)}` : ''}.
          </>
        ) : null}{' '}
        Trocar o destino zera o checklist e os documentos.
      </p>
    </div>
  )
}

function sustainLabel(id) {
  return (
    {
      remoto: 'Trabalho remoto',
      emprego: 'Busca de emprego',
      empreender: 'Empreender',
      indeciso: 'Ainda decidindo a rota',
      estudo: 'Estudo',
    }[id] || ''
  )
}

function whenLabel(answers = {}) {
  if (!answers?.when) return ''
  if (answers.when === 'data') {
    const date = dateLabel(answers.moveDate)
    return date ? `Mudança em ${date}` : 'Data específica'
  }
  return (
    {
      '6m': 'Mudança em até 6 meses',
      '12m': 'Mudança em 6 a 12 meses',
      '2a': 'Mudança em 1 a 2 anos',
      'sem-data': 'Ainda sem data',
    }[answers.when] || ''
  )
}
