import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useSession } from '../../app/useSession.jsx'
import { countryOf } from '../../data/countries'
import { cidadePtById } from '../../data/cidades-pt'
import { patchIntakeAnswers, toggleActionStep } from '../../lib/session'
import {
  buildPlan,
  financeReservaStageLines,
  financeSummary,
  isIntakeReady,
  planBuckets,
  planStages,
  ticketPendingAlert,
  withActionChecks,
} from '../action/plan'
import {
  maskFinanceCardValue,
  readFinanceHidden,
  subscribeFinanceHidden,
} from '../../lib/financePrivacy'
import { PetPlanSection } from '../pets/PetPlanSection'
import { StudyCompare } from '../action/StudyCompare'
import { STUDY_PATH_ON } from '../../data/portugal/estudo'
import { StepHelpDialog } from './StepHelpDialog'
import './dashboard.css'

function stampNow() {
  return new Date()
}

function StageCarousel({ stages, activeStage, onSelect }) {
  const trackRef = useRef(null)
  const [canBack, setCanBack] = useState(false)
  const [canNext, setCanNext] = useState(false)

  function updateNav() {
    const track = trackRef.current
    if (!track) return
    const max = track.scrollWidth - track.clientWidth
    setCanBack(track.scrollLeft > 4)
    setCanNext(max - track.scrollLeft > 4)
  }

  function scrollByDir(dir) {
    const track = trackRef.current
    if (!track) return
    track.scrollBy({ left: dir * Math.max(160, track.clientWidth * 0.7), behavior: 'smooth' })
  }

  useEffect(() => {
    const track = trackRef.current
    if (!track) return
    updateNav()
    track.addEventListener('scroll', updateNav, { passive: true })
    const resize = new ResizeObserver(updateNav)
    resize.observe(track)
    return () => {
      track.removeEventListener('scroll', updateNav)
      resize.disconnect()
    }
  }, [stages])

  useEffect(() => {
    if (!activeStage || !trackRef.current) return
    const tab = trackRef.current.querySelector(`[data-stage="${activeStage}"]`)
    tab?.scrollIntoView({ inline: 'nearest', block: 'nearest', behavior: 'smooth' })
  }, [activeStage])

  return (
    <div className="dash-stage-carousel">
      <button
        type="button"
        className="dash-stage-nav"
        aria-label="Etapas anteriores"
        disabled={!canBack}
        onClick={() => scrollByDir(-1)}
      >
        <span className="dash-stage-nav-arrow back" aria-hidden="true" />
      </button>
      <div className="dash-stage-tabs" role="tablist" aria-label="Etapas" ref={trackRef}>
        {stages.map((stage) => {
          const done = stage.steps.filter((step) => step.done).length
          const total = stage.steps.length
          const on = stage.id === activeStage
          return (
            <button
              key={stage.id}
              type="button"
              role="tab"
              data-stage={stage.id}
              aria-selected={on}
              className={on ? 'dash-stage-tab on' : 'dash-stage-tab'}
              onClick={() => onSelect(stage.id)}
            >
              <span>{stage.title}</span>
              <small>
                {done}/{total}
              </small>
            </button>
          )
        })}
      </div>
      <button
        type="button"
        className="dash-stage-nav"
        aria-label="Próximas etapas"
        disabled={!canNext}
        onClick={() => scrollByDir(1)}
      >
        <span className="dash-stage-nav-arrow" aria-hidden="true" />
      </button>
    </div>
  )
}

function StepList({ items, nextId, highlightId, stageTitleById, onOpen, emptyLabel }) {
  if (!items?.length) {
    return emptyLabel ? <p className="dash-bucket-empty">{emptyLabel}</p> : null
  }
  return (
    <ol className="dash-steps">
      {items.map((item) => {
        const isNext = !item.done && (item.id === nextId || (highlightId && item.id === highlightId))
        return (
          <li key={item.id}>
            <button
              type="button"
              className={['dash-step', item.done ? 'is-done' : '', isNext ? 'is-next' : '']
                .filter(Boolean)
                .join(' ')}
              onClick={() =>
                onOpen({
                  step: item,
                  stageId: item.stageId,
                  stageTitle: stageTitleById[item.stageId] || '',
                })
              }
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
                {isNext ? <span className="dash-step-badge">Fazer agora</span> : null}
                {item.waitUntil ? (
                  <span className="dash-step-badge dash-step-badge-wait">Espere</span>
                ) : null}
                <h4>{item.title}</h4>
                {item.detail ? <p>{item.detail}</p> : null}
                {item.waitUntil ? (
                  <p className="dash-step-wait">
                    Falta {item.waitUntil}. {item.waitHow}
                  </p>
                ) : null}
              </span>
              <span className="dash-step-go">Ajuda</span>
            </button>
          </li>
        )
      })}
    </ol>
  )
}

export function ActionPlanPage() {
  const user = useSession()
  const [now] = useState(stampNow)
  const [searchParams, setSearchParams] = useSearchParams()
  const [help, setHelp] = useState(null)
  const [financeHidden, setFinanceHidden] = useState(readFinanceHidden)
  const country = countryOf(user.plan?.countryCode || user.intake?.countryCode)
  const answers = user.intake?.answers || {}
  const intakeReady = isIntakeReady(user.intake, country?.code)
  const actionRaw = intakeReady && country ? buildPlan(country, answers, now, { finance: user.finance }) : null
  const action = actionRaw ? withActionChecks(actionRaw, user.plan?.actionChecks || {}) : null
  const stages = action ? planStages(action, answers) : []
  const buckets = action ? planBuckets(action, answers) : { now: [], advance: [], wait: [] }
  const ticketAlert = action ? ticketPendingAlert(answers, action.steps) : null
  const parallelMode = searchParams.get('modo') === 'paralelo'
  const nextId = buckets.now[0]?.id || action?.steps?.find((step) => !step.done)?.id
  const nextStageId = stages.find((stage) => stage.steps.some((step) => step.id === nextId))?.id
  const parallelStageId =
    stages.find(
      (stage) => stage.id !== nextStageId && stage.steps.some((step) => !step.done),
    )?.id ||
    stages.find((stage) => stage.steps.some((step) => !step.done && step.id !== nextId))?.id ||
    null
  const requested = searchParams.get('etapa')
  const highlightTask = searchParams.get('tarefa')
  const showByStage = Boolean(requested) || parallelMode
  const activeStage =
    (requested && stages.some((stage) => stage.id === requested) && requested) ||
    (parallelMode && parallelStageId) ||
    null
  const finance = financeSummary(answers)
  const reservaStageLines = action ? financeReservaStageLines(action, user.finance) : []
  const active = stages.find((stage) => stage.id === activeStage) || null
  const stageTitleById = Object.fromEntries(stages.map((stage) => [stage.id, stage.title]))

  const doneCount = action?.steps?.filter((step) => step.done).length || 0
  const totalCount = action?.steps?.length || 0

  function setStage(stageId) {
    const nextParams = {}
    if (stageId) nextParams.etapa = stageId
    if (parallelMode) nextParams.modo = 'paralelo'
    setSearchParams(nextParams)
  }

  function clearStageFilter() {
    const nextParams = {}
    if (parallelMode) nextParams.modo = 'paralelo'
    setSearchParams(nextParams)
  }

  useEffect(() => {
    document.title = 'Seu plano de mudança · Rumo'
  }, [])

  useEffect(() => subscribeFinanceHidden(setFinanceHidden), [])

  useEffect(() => {
    if (!highlightTask || !action || help) return
    const step = action.steps.find((row) => row.id === highlightTask)
    if (!step) return
    const stage = stages.find((item) => item.steps.some((row) => row.id === highlightTask))
    setHelp({
      step,
      stageId: stage?.id || '',
      stageTitle: stage?.title || '',
    })
  }, [highlightTask, action, stages, help])

  if (!country || !stages.length) {
    return (
      <div className="page dash">
        <p className="eyebrow">Seu plano de mudança</p>
        <h1>Ainda não está pronto</h1>
        <p className="lead">Responda o formulário do destino para montar as etapas.</p>
        <Link className="btn" to="/plano">
          Voltar ao resumo
        </Link>
      </div>
    )
  }

  const taggedBuckets = {
    now: buckets.now.map((step) => ({
      ...step,
      stageId: stages.find((stage) => stage.steps.some((s) => s.id === step.id))?.id,
    })),
    advance: buckets.advance.map((step) => ({
      ...step,
      stageId: stages.find((stage) => stage.steps.some((s) => s.id === step.id))?.id,
    })),
    wait: buckets.wait.map((step) => ({
      ...step,
      stageId: stages.find((stage) => stage.steps.some((s) => s.id === step.id))?.id,
    })),
  }

  return (
    <div className="page dash">
      <header className="dash-hero-copy">
        <p className="eyebrow">
          Meu plano <span aria-hidden="true">/</span> {country.name}
        </p>
        <h1>{parallelMode ? 'Em paralelo' : answers.goal === 'estudo' ? 'Seu plano de estudo' : 'Seu plano de mudança'}</h1>
        {parallelMode ? (
          <p className="lead">
            Enquanto o próximo passo anda, adiante outras etapas do plano.
          </p>
        ) : null}
        <p className="dash-progress-once" aria-live="polite">
          {doneCount} de {totalCount} tarefas concluídas
        </p>
        {parallelMode ? (
          <p className="dash-parallel-note">
            O passo principal continua marcado no plano. Aqui você vê o que dá para fazer ao mesmo
            tempo.
          </p>
        ) : null}
      </header>

      {ticketAlert ? (
        <section className="dash-ticket-alert" aria-label="Passagem e documentos pendentes">
          <p>{ticketAlert.text}</p>
          {ticketAlert.askVisa ? (
            <div className="dash-ticket-visa">
              <p className="dash-ticket-ask">Você já tem um visto para esta viagem?</p>
              <div className="dash-ticket-actions">
                <button
                  type="button"
                  className="btn"
                  onClick={() => patchIntakeAnswers({ hasVisa: 'sim' })}
                >
                  Sim
                </button>
                <button
                  type="button"
                  className="btn ghost"
                  onClick={() => patchIntakeAnswers({ hasVisa: 'nao' })}
                >
                  Não
                </button>
                <button
                  type="button"
                  className="btn ghost"
                  onClick={() => {
                    const step = action.steps.find((s) => s.id === 'consulado')
                    if (step) {
                      setHelp({
                        step,
                        stageId: 'visto',
                        stageTitle: stageTitleById.visto,
                      })
                    }
                  }}
                >
                  Não sei o que é um visto
                </button>
              </div>
            </div>
          ) : (
            <div className="dash-ticket-actions">
              <button
                type="button"
                className="btn"
                onClick={() => {
                  const step = action.steps.find((s) => s.id === 'certidao' || s.id === 'passaporte')
                  if (step) {
                    setHelp({
                      step,
                      stageId: 'docs',
                      stageTitle: stageTitleById.docs,
                    })
                  }
                }}
              >
                Conferir meus documentos
              </button>
              <Link className="btn ghost" to="/ajuda/passagens">
                Ver o que conferir na passagem
              </Link>
            </div>
          )}
        </section>
      ) : null}

      {STUDY_PATH_ON && answers.goal === 'estudo' && answers.studyAccepted !== 'sim' ? (
        <StudyCompare answers={answers} />
      ) : null}

      <div id="pet">
        <PetPlanSection answers={answers} checks={user.plan?.petChecks || {}} />
      </div>

      <section className="dash-board" aria-label={answers.goal === 'estudo' ? 'Seu plano de estudo' : 'Seu plano de mudança'}>
        <div className="dash-board-head">
          <h2>{showByStage ? 'Etapas' : 'Por prioridade'}</h2>
          {showByStage ? (
            <button type="button" className="dash-linkish" onClick={clearStageFilter}>
              Ver por prioridade
            </button>
          ) : null}
        </div>

        <StageCarousel stages={stages} activeStage={activeStage} onSelect={setStage} />

        {showByStage && active ? (
          <div className="dash-stage-panel" role="tabpanel">
            {active.id === 'reserva' ? (
              <>
                {reservaStageLines.length ? (
                  <ul className="dash-reserva-stage-lines" aria-label="Progresso da etapa Dinheiro">
                    {reservaStageLines.map((line) => (
                      <li key={line.id}>
                        {line.label} · {line.text}
                      </li>
                    ))}
                  </ul>
                ) : null}
                {finance.length ? (
                  <div className="dash-finance" aria-label="Resumo financeiro">
                    <p className="dash-finance-lead">Plano financeiro a partir do que você respondeu.</p>
                    <dl className="dash-finance-cards">
                      {finance.map((card) => (
                        <div key={card.id}>
                          <dt>{card.label}</dt>
                          <dd>{maskFinanceCardValue(card, financeHidden)}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                ) : null}
              </>
            ) : null}
            <StepList
              items={active.steps.map((step) => ({ ...step, stageId: active.id }))}
              nextId={nextId}
              highlightId={highlightTask}
              stageTitleById={stageTitleById}
              onOpen={setHelp}
            />
          </div>
        ) : (
          <div className="dash-priority-panels">
            <section className="dash-bucket" aria-labelledby="bucket-now">
              <h3 id="bucket-now">Para fazer agora</h3>
              <StepList
                items={taggedBuckets.now}
                nextId={nextId}
                highlightId={highlightTask}
                stageTitleById={stageTitleById}
                onOpen={setHelp}
                emptyLabel="Nenhuma tarefa imediata aberta."
              />
            </section>

            <section className="dash-bucket" aria-labelledby="bucket-advance">
              <h3 id="bucket-advance">Pode adiantar</h3>
              <StepList
                items={taggedBuckets.advance}
                nextId={nextId}
                highlightId={highlightTask}
                stageTitleById={stageTitleById}
                onOpen={setHelp}
                emptyLabel="Nada para adiantar neste momento."
              />
            </section>

            {taggedBuckets.wait.length ? (
              <section className="dash-bucket dash-bucket-wait" aria-labelledby="bucket-wait">
                <h3 id="bucket-wait">Para fazer mais tarde</h3>
                <StepList
                  items={taggedBuckets.wait}
                  nextId={nextId}
                  highlightId={highlightTask}
                  stageTitleById={stageTitleById}
                  onOpen={setHelp}
                />
              </section>
            ) : null}
          </div>
        )}
      </section>

      {help ? (
        <StepHelpDialog
          key={help.step.id}
          step={help.step}
          answers={answers}
          country={country}
          destinationCity={cidadePtById(user.plan?.destinationCityId)}
          finance={user.finance}
          stageId={help.stageId}
          stageTitle={help.stageTitle}
          showStageLink={Boolean(
            help.stageId && showByStage && help.stageId !== activeStage,
          )}
          onClose={() => setHelp(null)}
          onDone={async () => {
            await toggleActionStep(help.step.id, Boolean(help.step.done))
            setHelp(null)
          }}
          onPatchAnswers={patchIntakeAnswers}
        />
      ) : null}
    </div>
  )
}
