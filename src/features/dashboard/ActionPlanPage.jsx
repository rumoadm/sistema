import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useSession } from '../../app/useSession.jsx'
import { countryOf } from '../../data/countries'
import { cidadePtById } from '../../data/cidades-pt'
import {
  IconAdvance,
  IconAlert,
  IconBriefcase,
  IconChevron,
  IconCifrao,
  IconClock,
  IconCompass,
  IconFile,
  IconFlag,
  IconHome,
  IconPet,
  IconPlane,
  IconPlan,
  IconUsers,
} from '../../components/Icons'
import { migrateSustainId } from '../../data/portugal/rotas'
import { patchIntakeAnswers, toggleActionStep } from '../../lib/session'
import {
  buildPlan,
  financeReservaStageLines,
  isIntakeReady,
  planBuckets,
  planStages,
  ticketPendingAlert,
  withActionChecks,
} from '../action/plan'
import { StudyCompare } from '../action/StudyCompare'
import { STUDY_PATH_ON } from '../../data/portugal/estudo'
import { StepHelpDialog } from './StepHelpDialog'
import { HelpReveal } from './HelpReveal'
import { ActionNav } from './ActionNav'
import { petTaskProgress } from '../pets/petPlan'
import './dashboard.css'

function stampNow() {
  return new Date()
}

function StepList({ items, nextId, highlightId, stageTitleById, onOpen, onToggle, openId, helpPanel }) {
  if (!items?.length) return <p className="dash-bucket-empty">Nenhuma tarefa nesta área.</p>
  return (
    <ol className="dash-steps">
      {items.map((item) => {
        const isNext = !item.done && (item.id === nextId || (highlightId && item.id === highlightId))
        return (
          <li key={item.id}>
            <div
              className={[
                'dash-step',
                'is-compact',
                item.done ? 'is-done' : '',
                isNext ? 'is-next' : '',
                item.esperar ? 'is-wait' : '',
              ]
                .filter(Boolean)
                .join(' ')}
            >
              <button
                type="button"
                className="dash-step-mark"
                aria-pressed={item.done}
                aria-label={item.done ? `Desmarcar ${item.title}` : `Marcar ${item.title} como concluída`}
                onClick={() => onToggle?.(item)}
              >
                {item.done ? (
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
                className="dash-step-main"
                aria-expanded={item.id === 'pet' ? undefined : openId === item.id}
                onClick={() =>
                  onOpen({
                    step: item,
                    stageId: item.stageId,
                    stageTitle: stageTitleById[item.stageId] || '',
                  })
                }
              >
                <span className="dash-step-copy">
                  <h4>{item.title}</h4>
                  {item.waitUntil ? <p>Espere {item.waitUntil}</p> : null}
                </span>
                <span className="dash-step-side">
                  {item.agora ? (
                    <em className="acao-agora-count">
                      <IconAlert />
                      Fazer agora
                    </em>
                  ) : null}
                  {item.adiantar ? (
                    <em className="acao-tone-icon" aria-label="Adiantar">
                      <IconAdvance />
                    </em>
                  ) : null}
                  {item.esperar ? (
                    <em className="acao-tone-icon">
                      <IconClock />
                      Espere
                    </em>
                  ) : null}
                  {item.esperar ? null : (
                    <span className="dash-step-go">{item.id === 'pet' ? 'Abrir' : openId === item.id ? 'Fechar' : 'Ajuda'}</span>
                  )}
                </span>
              </button>
            </div>
            <HelpReveal open={openId === item.id}>{helpPanel}</HelpReveal>
          </li>
        )
      })}
    </ol>
  )
}

function areaSummary(stage, buckets) {
  const steps = stage.steps.filter((step) => step.id !== 'pet')
  if (!steps.length) return null
  const ids = new Set(steps.map((step) => step.id))
  const done = steps.filter((step) => step.done).length
  const now = buckets.now.find((step) => ids.has(step.id))
  const advance = buckets.advance.find((step) => ids.has(step.id))
  const wait = buckets.wait.find((step) => ids.has(step.id))
  const next = now || advance || wait || null
  const level = now ? 'agora' : advance ? 'adiantar' : wait ? 'esperar' : 'feito'
  const label = now ? 'Agora' : advance ? 'Pode adiantar' : wait ? 'Esperar' : 'Em dia'
  const detail = wait && next?.id === wait.id ? `Espere ${wait.waitUntil}` : next ? next.title : 'Em dia'
  return { stage, steps, done, total: steps.length, next, level, label, detail }
}

function stepPriority(stepId, buckets) {
  const wait = buckets.wait.find((step) => step.id === stepId)
  if (wait) return { level: 'esperar', label: 'Esperar', waitUntil: wait.waitUntil, waitHow: wait.waitHow }
  if (buckets.advance.some((step) => step.id === stepId)) return { level: 'adiantar', label: 'Pode adiantar' }
  if (buckets.now.some((step) => step.id === stepId)) return { level: 'agora', label: 'Agora' }
  return { level: 'feito', label: '' }
}

function AreaCard({ icon: Icon, title, detail, value, done, agoraCount = 0, onClick }) {
  return (
    <button
      type="button"
      className={done ? 'acao-area is-done' : 'acao-area'}
      onClick={onClick}
      aria-label={agoraCount ? `${title}, ${agoraCount} para fazer agora` : title}
    >
      <span className="acao-area-icon" aria-hidden="true">
        <Icon />
      </span>
      <span className="acao-area-copy">
        <span>{title}</span>
        <small>{detail}</small>
      </span>
      <span className="acao-area-meta">
        <em className={agoraCount ? 'acao-agora-count' : 'acao-agora-count is-empty'}>
          {agoraCount ? (
            <>
              <IconAlert />
              {agoraCount}
            </>
          ) : null}
        </em>
        <strong>{value}</strong>
      </span>
      <IconChevron />
    </button>
  )
}

const FILTERS = [
  { id: 'tudo', label: 'Ver tudo' },
  { id: 'agora', label: 'Fazer agora', icon: IconAlert },
  { id: 'adiantar', label: 'Adiantar', icon: IconAdvance },
  { id: 'esperar', label: 'Esperar', icon: IconClock },
]

function areaIcon(stageId, answers) {
  if (stageId === 'docs') return IconFile
  if (stageId === 'rota') {
    if (answers.goal === 'estudo') return IconPlan
    if (migrateSustainId(answers.sustain) === 'emprego') return IconBriefcase
    return IconHome
  }
  if (stageId === 'reserva') return IconCifrao
  if (stageId === 'familia') return IconUsers
  if (stageId === 'visto') return IconPlane
  return IconFlag
}

export function ActionPlanPage() {
  const user = useSession()
  const navigate = useNavigate()
  const [now] = useState(stampNow)
  const [searchParams, setSearchParams] = useSearchParams()
  const [help, setHelp] = useState(null)
  const openedForTask = useRef('')
  const country = countryOf(user.plan?.countryCode || user.intake?.countryCode)
  const answers = user.intake?.answers || {}
  const intakeReady = isIntakeReady(user.intake, country?.code)
  const actionRaw = intakeReady && country ? buildPlan(country, answers, now, { finance: user.finance, name: user.name }) : null
  const actionChecked = actionRaw ? withActionChecks(actionRaw, user.plan?.actionChecks || {}) : null
  const petProgress = actionChecked ? petTaskProgress(answers, user.plan?.petChecks || {}, now) : null
  const action =
    actionChecked && petProgress?.complete
      ? {
          ...actionChecked,
          steps: actionChecked.steps.map((step) => (step.id === 'pet' ? { ...step, done: true } : step)),
        }
      : actionChecked
  const stages = action ? planStages(action, answers) : []
  const buckets = action ? planBuckets(action, answers) : { now: [], advance: [], wait: [] }
  const ticketAlert = action ? ticketPendingAlert(answers, action.steps) : null
  const requested = searchParams.get('etapa')
  const highlightTask = searchParams.get('tarefa')
  const filtro = FILTERS.some((item) => item.id === searchParams.get('filtro')) ? searchParams.get('filtro') : 'tudo'
  const active = requested ? stages.find((stage) => stage.id === requested) || null : null
  const reservaStageLines = action ? financeReservaStageLines(action, user.finance) : []
  const stageTitleById = Object.fromEntries(stages.map((stage) => [stage.id, stage.title]))
  const nextId = buckets.now[0]?.id || action?.steps?.find((step) => !step.done)?.id
  const nextStep = action?.steps?.find((step) => step.id === nextId) || null
  const nextStage = stages.find((stage) => stage.steps.some((step) => step.id === nextId)) || null
  const petStep = action?.steps?.find((step) => step.id === 'pet') || null
  const areas = stages.map((stage) => areaSummary(stage, buckets)).filter(Boolean)
  const petDone = Boolean(petProgress?.complete)
  const petAgora = petProgress?.agora || 0
  const petPriority = petStep && !petDone ? stepPriority(petStep.id, buckets) : null
  const petDetail = petDone
    ? 'Plano do pet concluído'
    : petProgress?.pendingForm
      ? 'Preencher a ficha do pet'
      : petProgress?.next?.title || petStep?.title || 'Seguir o plano do pet'
  const petValue = petProgress ? `${petProgress.done}/${petProgress.total}` : '0/0'
  const doneCount = action?.steps?.filter((step) => step.done).length || 0
  const totalCount = action?.steps?.length || 0
  const percent = totalCount ? Math.round((doneCount / totalCount) * 100) : 0
  const waitById = Object.fromEntries(buckets.wait.map((step) => [step.id, step]))

  function openStep(payload) {
    if (payload.step?.id === 'pet') {
      navigate('/pet')
      return
    }
    setHelp((current) => (current?.step?.id === payload.step?.id ? null : payload))
  }

  async function toggleStep(item) {
    if (!item?.id) return
    await toggleActionStep(item.id, Boolean(item.done))
    setHelp((current) =>
      current?.step?.id === item.id ? { ...current, step: { ...current.step, done: !item.done } } : current,
    )
  }

  function openStage(stageId) {
    const next = {}
    if (filtro !== 'tudo') next.filtro = filtro
    if (stageId) next.etapa = stageId
    setHelp(null)
    setSearchParams(next)
  }

  function setFiltro(id) {
    setHelp(null)
    setSearchParams(id === 'tudo' ? {} : { filtro: id })
  }

  function goToStep(step) {
    if (!step) return
    if (step.id === 'pet') {
      navigate('/pet')
      return
    }
    const stage = stages.find((item) => item.steps.some((row) => row.id === step.id))
    if (!stage) return
    openedForTask.current = step.id
    setHelp({
      step,
      stageId: stage.id,
      stageTitle: stage.title,
    })
    const next = { etapa: stage.id, tarefa: step.id }
    if (filtro !== 'tudo') next.filtro = filtro
    setSearchParams(next)
  }

  useEffect(() => {
    document.title = 'Ação · Rumo'
  }, [])

  useEffect(() => {
    if (window.location.hash === '#pet') navigate('/pet', { replace: true })
  }, [navigate])

  useEffect(() => {
    if (!highlightTask) {
      openedForTask.current = ''
      return
    }
    if (!action) return
    if (highlightTask === 'pet') {
      navigate('/pet', { replace: true })
      return
    }
    if (openedForTask.current === highlightTask) return
    const step = action.steps.find((row) => row.id === highlightTask)
    if (!step) return
    const stage = stages.find((item) => item.steps.some((row) => row.id === highlightTask))
    if (stage && requested !== stage.id) {
      const next = { etapa: stage.id, tarefa: highlightTask }
      if (filtro !== 'tudo') next.filtro = filtro
      setSearchParams(next, { replace: true })
      return
    }
    openedForTask.current = highlightTask
    setHelp({
      step,
      stageId: stage?.id || '',
      stageTitle: stage?.title || '',
    })
  }, [highlightTask, action, stages, requested, filtro, navigate, setSearchParams])

  if (!country || !stages.length) {
    return (
      <div className="page dash">
        <p className="eyebrow">Ação</p>
        <h1>Ainda não está pronto</h1>
        <p className="lead">Responda o formulário do destino para montar as etapas.</p>
        <Link className="btn" to="/plano">
          Voltar ao resumo
        </Link>
      </div>
    )
  }

  const agoraIds = new Set(buckets.now.map((step) => step.id))
  const advanceIds = new Set(buckets.advance.map((step) => step.id))
  const waitIds = new Set(buckets.wait.map((step) => step.id))
  const stageSteps = active
    ? active.steps.map((step) => {
        return {
          ...step,
          ...(waitById[step.id] || {}),
          stageId: active.id,
          agora: !step.done && agoraIds.has(step.id),
          adiantar: !step.done && advanceIds.has(step.id),
          esperar: !step.done && waitIds.has(step.id),
        }
      })
    : []

  const rankOf = { agora: 0, adiantar: 1, esperar: 2, feito: 3 }
  const categoryCards = []
  for (const area of areas) {
    const ids = new Set(area.steps.map((step) => step.id))
    const bucket = filtro === 'agora' ? buckets.now : filtro === 'adiantar' ? buckets.advance : buckets.wait
    const hit = filtro === 'tudo' ? area.next : bucket.find((step) => ids.has(step.id))
    const agoraCount = buckets.now.filter((step) => ids.has(step.id)).length
    if (filtro === 'tudo' || hit) {
      categoryCards.push({
        key: area.stage.id,
        rank: rankOf[area.level] ?? 3,
        node: (
          <AreaCard
            key={area.stage.id}
            icon={areaIcon(area.stage.id, answers)}
            title={area.stage.title}
            detail={
              filtro === 'tudo'
                ? area.detail
                : filtro === 'esperar'
                  ? `Espere ${hit.waitUntil}`
                  : hit.title
            }
            value={`${area.done}/${area.total}`}
            done={filtro === 'tudo' && !area.next}
            agoraCount={agoraCount}
            onClick={() => openStage(area.stage.id)}
          />
        ),
      })
    }
    if (area.stage.id === 'familia' && petStep && (filtro === 'tudo' || (!petDone && petPriority?.level === filtro))) {
      categoryCards.push({
        key: 'pet',
        rank: petDone ? 3 : rankOf[petPriority?.level] ?? 0,
        node: (
          <AreaCard
            key="pet"
            icon={IconPet}
            title="Pet"
            detail={petDetail}
            value={petValue}
            done={petDone}
            agoraCount={!petDone && petAgora ? petAgora : 0}
            onClick={() => navigate('/pet')}
          />
        ),
      })
    }
  }
  if (
    petStep &&
    (filtro === 'tudo' || (!petDone && petPriority?.level === filtro)) &&
    !areas.some((area) => area.stage.id === 'familia')
  ) {
    categoryCards.push({
      key: 'pet',
      rank: petDone ? 3 : rankOf[petPriority?.level] ?? 0,
      node: (
        <AreaCard
          key="pet"
          icon={IconPet}
          title="Pet"
          detail={petDetail}
          value={petValue}
          done={petDone}
          agoraCount={!petDone && petAgora ? petAgora : 0}
          onClick={() => navigate('/pet')}
        />
      ),
    })
  }
  if (filtro === 'tudo') categoryCards.sort((a, b) => a.rank - b.rank)
  const waitItems = buckets.wait.map((step) => ({
    ...step,
    stageId: stages.find((stage) => stage.steps.some((row) => row.id === step.id))?.id,
    esperar: true,
  }))

  return (
    <div className="page dash acao-dash">
      {active ? (
        <>
          <ActionNav current={active.title} onBack={() => openStage('')} />
          <header className="acao-head">
            <h1>{active.title}</h1>
            <p className="dash-progress-once">
              {stageSteps.filter((step) => step.done).length} de {stageSteps.length}
            </p>
          </header>

          {active.id === 'reserva' && reservaStageLines.length ? (
            <ul className="dash-reserva-stage-lines" aria-label="Progresso da etapa Dinheiro">
              {reservaStageLines.map((line) => (
                <li key={line.id}>
                  {line.label} · {line.text}
                </li>
              ))}
            </ul>
          ) : null}

          <StepList
            items={stageSteps}
            nextId={nextId}
            highlightId={highlightTask}
            stageTitleById={stageTitleById}
            onOpen={openStep}
            onToggle={toggleStep}
            openId={help?.step?.id}
            helpPanel={
              help ? (
                <StepHelpDialog
                  key={help.step.id}
                  inline
                  step={help.step}
                  answers={answers}
                  country={country}
                  destinationCity={cidadePtById(user.plan?.destinationCityId)}
                  finance={user.finance}
                  accountName={user.name}
                  stageId={help.stageId}
                  stageTitle={help.stageTitle}
                  onClose={() => setHelp(null)}
                  onDone={async () => {
                    await toggleActionStep(help.step.id, Boolean(help.step.done))
                    setHelp(null)
                  }}
                  onPatchAnswers={patchIntakeAnswers}
                />
              ) : null
            }
          />
        </>
      ) : (
        <>
          <header className="acao-head">
            <p className="eyebrow">
              Meu plano <span aria-hidden="true">/</span> {country.name}
            </p>
            <h1>Ação</h1>
            <div className="acao-meter" aria-label={`${doneCount} de ${totalCount} tarefas`}>
              <strong>
                {doneCount} de {totalCount}
              </strong>
              <span className="acao-meter-bar">
                <i style={{ width: `${percent}%` }} />
              </span>
            </div>
          </header>

          {ticketAlert ? (
            <section className="dash-ticket-alert" aria-label="Passagem e documentos pendentes">
              <p>{ticketAlert.text}</p>
              {ticketAlert.askVisa ? (
                <div className="dash-ticket-visa">
                  <p className="dash-ticket-ask">Você já tem um visto para esta viagem?</p>
                  <div className="dash-ticket-actions">
                    <button type="button" className="btn" onClick={() => patchIntakeAnswers({ hasVisa: 'sim' })}>
                      Sim
                    </button>
                    <button type="button" className="btn ghost" onClick={() => patchIntakeAnswers({ hasVisa: 'nao' })}>
                      Não
                    </button>
                    <button
                      type="button"
                      className="btn ghost"
                      onClick={() => {
                        const step = action.steps.find((s) => s.id === 'consulado')
                        if (step) goToStep(step)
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
                      if (step) goToStep(step)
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

          {nextStep ? (
            <article className="dash-next acao-next">
              <div className="dash-next-main">
                <p className="eyebrow">
                  <IconCompass />
                  Fazer agora
                </p>
                <h2>{nextStep.title}</h2>
                <p>{nextStage?.title || 'Plano'}</p>
              </div>
              <div className="dash-next-actions">
                <button
                  type="button"
                  className="btn"
                  onClick={() => goToStep(nextStep)}
                >
                  {nextStep.id === 'pet' ? 'Abrir o plano do pet' : 'Abrir'}
                  <IconChevron />
                </button>
                {nextStage && nextStep.id !== 'pet' ? (
                  <button type="button" className="btn ghost" onClick={() => openStage(nextStage.id)}>
                    Ver {nextStage.title.toLowerCase()}
                    <IconChevron />
                  </button>
                ) : null}
              </div>
            </article>
          ) : (
            <p className="dash-bucket-empty">Plano em dia por agora.</p>
          )}

          <div className="acao-filters" role="tablist" aria-label="Filtrar ações">
            {FILTERS.map((item) => {
              const Icon = item.icon
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={filtro === item.id}
                  className={[
                    'acao-filter',
                    filtro === item.id ? 'on' : '',
                    item.id === 'agora' ? 'has-alert' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  onClick={() => setFiltro(item.id)}
                >
                  {Icon ? <Icon /> : null}
                  {item.label}
                </button>
              )
            })}
          </div>

          {filtro === 'esperar' ? (
            <section className="acao-wait-list" aria-label="Itens para esperar">
              {waitItems.length ? (
                <p className="dash-progress-once">
                  {waitItems.length} {waitItems.length === 1 ? 'item para esperar' : 'itens para esperar'}
                </p>
              ) : (
                <p className="dash-bucket-empty">Nada neste filtro.</p>
              )}
              {waitItems.length ? (
                <StepList
                  items={waitItems}
                  nextId={nextId}
                  highlightId={highlightTask}
                  stageTitleById={stageTitleById}
                  onOpen={openStep}
                  onToggle={toggleStep}
                  openId={help?.step?.id}
                  helpPanel={
                    help ? (
                      <StepHelpDialog
                        key={help.step.id}
                        inline
                        step={help.step}
                        answers={answers}
                        country={country}
                        destinationCity={cidadePtById(user.plan?.destinationCityId)}
                        finance={user.finance}
                        accountName={user.name}
                        stageId={help.stageId}
                        stageTitle={help.stageTitle}
                        onClose={() => setHelp(null)}
                        onDone={async () => {
                          await toggleActionStep(help.step.id, Boolean(help.step.done))
                          setHelp(null)
                        }}
                        onPatchAnswers={patchIntakeAnswers}
                      />
                    ) : null
                  }
                />
              ) : null}
            </section>
          ) : (
            <section className="acao-areas" aria-label="Categorias">
              {categoryCards.map((card) => card.node)}
              {filtro !== 'tudo' && !categoryCards.length ? (
                <p className="dash-bucket-empty">Nada neste filtro.</p>
              ) : null}
            </section>
          )}
        </>
      )}

    </div>
  )
}
