import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useSession } from '../../app/useSession.jsx'
import { countryOf, pathOf } from '../../data/countries'
import { cidadePtById } from '../../data/cidades-pt'
import { Flag } from '../../components/Flag'
import { IconBriefcase, IconChevron, IconClock, IconCompass, IconExternal, IconGear, IconPlane } from '../../components/Icons'
import { greeting, reviewedOn } from '../../lib/format'
import { patchIntakeAnswers, planStats, saveIntake, startActionPlan, toggleActionStep } from '../../lib/session'
import {
  actionProgress,
  buildPlan,
  isIntakeReady,
  planStages,
  withActionChecks,
} from '../action/plan'
import { HelpCards } from '../help/HelpCards'
import '../help/help.css'
import { FlightTicketPrompt } from '../plan/FlightDateForm'
import '../plan/plan.css'
import { maskFinanceNote, readFinanceHidden, subscribeFinanceHidden } from '../../lib/financePrivacy'
import { FinanceCard } from './FinanceCard'
import { petNextHomeCard } from '../pets/petPlan'
import { StepHelpDialog } from './StepHelpDialog'
import '../pets/pets.css'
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
  const navigate = useNavigate()
  const user = useSession()
  const [now] = useState(stampNow)
  const [clockNow, setClockNow] = useState(stampNow)
  const [helpOpen, setHelpOpen] = useState(0)
  const [financeHidden, setFinanceHidden] = useState(readFinanceHidden)
  const countryCode = user.plan?.countryCode || user.intake?.countryCode
  const country = countryOf(countryCode)
  const destinationCity = cidadePtById(user.plan?.destinationCityId)
  const moveDeadline = moveDeadlineOf(user.intake?.answers, user.intake?.updatedAt || user.plan?.createdAt)
  const moveClock = moveDeadline ? countdownLabel(moveDeadline, clockNow) : ''

  useEffect(() => {
    if (user.plan?.countryCode) return
    if (!isIntakeReady(user.intake, user.intake?.countryCode)) return
    startActionPlan(user.intake.countryCode, user.intake.answers || {})
  }, [user.plan?.countryCode, user.intake])

  useEffect(() => {
    if (!moveDeadline) return
    const timer = window.setInterval(() => setClockNow(stampNow()), 1000)
    return () => window.clearInterval(timer)
  }, [moveDeadline])

  useEffect(() => {
    if (!country || !user.intake || user.intake.status === 'done') return
    if (!isIntakeReady(user.intake, country.code)) return
    saveIntake({
      ...user.intake,
      countryCode: user.intake.countryCode || country.code,
      status: 'done',
      updatedAt: new Date().toISOString(),
    })
  }, [country, user.intake])

  const path = pathOf(user.plan)
  const intakeReady = isIntakeReady(user.intake, country?.code)
  const actionRaw = intakeReady ? buildPlan(country, user.intake.answers, now, { finance: user.finance }) : null
  const action = actionRaw ? withActionChecks(actionRaw, user.plan?.actionChecks || {}) : null
  const stages = action ? planStages(action, user.intake?.answers || {}) : []
  const progress = action ? actionProgress(action) : null
  const checklist = path ? planStats(user.plan, path) : null
  const next = progress?.next || checklist?.next || null
  const percent = progress?.total ? progress.progress : checklist?.progress || 0
  const doneCount = progress?.done ?? checklist?.done ?? 0
  const totalCount = progress?.total ?? checklist?.total ?? 0
  const routeLabel = path?.name || sustainLabel(user.intake?.answers?.sustain) || 'Plano de ação'
  const moveWhen = whenLabel(user.intake?.answers)
  const nextId = next?.id
  const nextStage = nextId ? stages.find((stage) => stage.steps.some((step) => step.id === nextId)) : null
  const focusStage =
    nextStage || stages.find((stage) => stage.steps.some((step) => !step.done)) || stages[0] || null
  const hasParallel = Boolean(
    next && stages.some((stage) => stage.steps.some((step) => !step.done && step.id !== next.id)),
  )
  const parallelStage =
    (nextStage &&
      stages.find(
        (stage) => stage.id !== nextStage.id && stage.steps.some((step) => !step.done),
      )) ||
    stages.find((stage) => stage.steps.some((step) => !step.done && step.id !== nextId)) ||
    null
  const parallelHref = parallelStage
    ? `/acao?modo=paralelo&etapa=${encodeURIComponent(parallelStage.id)}`
    : '/acao?modo=paralelo'

  useEffect(() => {
    document.title = 'Plano · Rumo'
  }, [])

  useEffect(() => subscribeFinanceHidden(setFinanceHidden), [])

  useEffect(() => {
    if (window.location.hash !== '#reserva') return
    navigate('/reserva', { replace: true })
  }, [navigate])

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
        <div className="dash-hero-copy">
          <p className="eyebrow">
            Meu plano <span aria-hidden="true">/</span> {country.name}
          </p>
          <h1>{greeting(user.intake?.answers?.name || user.name)}!</h1>
          <Link className="btn ghost dash-adjust" to={`/paises/${country.code}?editar=1`}>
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
          <div className="dash-next-main">
            <p className="eyebrow">
              <IconCompass />
              Próximo passo
            </p>
            <h2>{next ? next.title : 'Plano em dia'}</h2>
            {!next ? <p>As etapas deste plano estão concluídas por agora.</p> : null}
          </div>
          <div className="dash-next-actions">
            {next ? (
              <button type="button" className="btn" onClick={() => setHelpOpen((n) => n + 1)}>
                Ajuda com esse processo
                <IconChevron />
              </button>
            ) : (
              <Link className="btn" to="/acao">
                Abrir o plano de ação
                <IconChevron />
              </Link>
            )}
            {hasParallel ? (
              <Link className="btn ghost" to={parallelHref}>
                O que fazer em paralelo
                <IconChevron />
              </Link>
            ) : null}
          </div>
        </article>

        {helpOpen && next ? (
          <StepHelpDialog
            key={helpOpen}
            step={next}
            answers={user.intake?.answers || {}}
            country={country}
            destinationCity={destinationCity}
            finance={user.finance}
            stageId={nextStage?.id}
            stageTitle={nextStage?.title}
            onClose={() => setHelpOpen(0)}
            onDone={async () => {
              await toggleActionStep(next.id, Boolean(next.done))
              setHelpOpen(0)
            }}
            onPatchAnswers={patchIntakeAnswers}
          />
        ) : null}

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
              <h2>
                {destinationCity ? `${country.name} · ${destinationCity.nome}` : country.name}
              </h2>
              <span className="dash-dest-link" aria-hidden="true">
                <IconExternal />
              </span>
            </div>
            {(routeLabel || moveClock || moveWhen) && (
              <ul className="dash-dest-meta">
                {routeLabel ? (
                  <li>
                    <IconBriefcase />
                    <span>{routeLabel}</span>
                  </li>
                ) : null}
                {moveClock || moveWhen ? (
                  <li>
                    <IconClock />
                    <span className={moveClock ? 'dash-dest-clock' : undefined}>
                      {moveClock || moveWhen}
                    </span>
                  </li>
                ) : null}
              </ul>
            )}
          </div>
        </Link>
      </section>

      <FinanceCard finance={user.finance} />

      {(() => {
        const petCard = petNextHomeCard(user.intake?.answers || {}, user.plan?.petChecks || {}, now)
        if (!petCard) return null
        return (
          <section className="pet-home-card" aria-label={`Próxima ação com ${petCard.petName}`}>
            <p className="eyebrow">Viagem com {petCard.petName}</p>
            <h2>{petCard.title}</h2>
            <p>{petCard.why}</p>
            <p>{petCard.prazo}</p>
            <p>{petCard.bloqueio}</p>
            <Link className="btn" to="/acao#pet">
              Abrir o plano do pet
              <IconChevron />
            </Link>
          </section>
        )
      })()}

      {stages.length ? (
        <section className="dash-action-summary" aria-label="Resumo do plano de ação">
          <div className="dash-action-summary-copy">
            <p className="eyebrow">Plano de ação</p>
            <h2>Quer adiantar mais coisas do seu plano?</h2>
            <p>
              {doneCount} de {totalCount} tarefas
              {focusStage ? (
                <>
                  <span aria-hidden="true"> · </span>
                  etapa {focusStage.title.toLowerCase()}
                </>
              ) : null}
              {next ? (
                <>
                  <span aria-hidden="true"> · </span>
                  próximo: {next.title}
                </>
              ) : (
                <>
                  <span aria-hidden="true"> · </span>
                  plano em dia por agora
                </>
              )}
            </p>
          </div>
          <Link className="btn" to={focusStage ? `/acao?etapa=${encodeURIComponent(focusStage.id)}` : '/acao'}>
            Ver plano completo
            <IconChevron />
          </Link>
        </section>
      ) : null}

      <section className="dash-help-hub" aria-label="Ajuda">
        <div className="dash-help-hub-head">
          <div>
            <p className="eyebrow">
              <IconCompass />
              Ajuda
            </p>
            <h2>Ajuda</h2>
          </div>
          <Link className="btn ghost" to="/ajuda">
            Abrir ajuda
            <IconChevron />
          </Link>
        </div>
        <HelpCards country={country} className="dash-help-cards" />
      </section>

      {action?.notes?.length ? (
        <section className="dash-notes" aria-label="Observações">
          <h2>Para ter em mente</h2>
          <ul>
            {action.notes.map((note) => {
              const text = maskFinanceNote(note, financeHidden)
              return <li key={note}>{text}</li>
            })}
          </ul>
        </section>
      ) : null}

      {intakeReady ? (
        <section className="dash-flight-card" aria-label="Passagem aérea">
          <div className="dash-flight-copy">
            <p className="eyebrow">
              <IconPlane />
              Passagem
            </p>
            <h2>Já comprou a passagem?</h2>
            <p>
              {user.intake?.answers?.ticket === 'sim' && user.intake?.answers?.moveDate
                ? `Ida em ${dateLabel(user.intake.answers.moveDate)}. Pode alterar se remarcar.`
                : 'Se sim, informe a data da ida. A contagem regressiva atualiza na hora.'}
            </p>
          </div>
          <FlightTicketPrompt
            ticket={user.intake?.answers?.ticket || ''}
            moveDate={user.intake?.answers?.moveDate || ''}
            compact
            hideAsk
          />
        </section>
      ) : null}

      <p className="notice">
        O Rumo ajuda você a se organizar. A decisão cabe às autoridades. O plano não garante visto ou
        emprego e não substitui orientação jurídica.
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
        Trocar o destino zera o plano de ação, o checklist pessoal e os documentos.
      </p>
    </div>
  )
}

function sustainLabel(id) {
  return (
    {
      remoto: 'Trabalho remoto',
      emprego: 'Busca de emprego',
      contrato: 'Contrato ou proposta',
      independente: 'Serviços por conta própria',
      empreender: 'Empreender',
      indeciso: 'Ainda decidindo a rota',
      outro: 'Ainda decidindo a rota',
      estudo: 'Estudo',
      rendimentos: 'Rendimentos próprios',
      familia: 'Família',
    }[id] || ''
  )
}

function whenLabel(answers = {}) {
  if (answers?.ticket === 'sim' && answers.moveDate) {
    const date = dateLabel(answers.moveDate)
    return date ? `Passagem em ${date}` : 'Passagem comprada'
  }
  if (!answers?.when) return ''
  if (answers.when === 'data') {
    const date = dateLabel(answers.moveDate)
    return date ? `${answers.goal === 'estudo' ? 'Começo' : 'Mudança'} em ${date}` : 'Data específica'
  }
  return (
    {
      '6m': answers.goal === 'estudo' ? 'Começo em até 6 meses' : 'Mudança em até 6 meses',
      '12m': answers.goal === 'estudo' ? 'Começo em 6 a 12 meses' : 'Mudança em 6 a 12 meses',
      '2a': answers.goal === 'estudo' ? 'Começo em 1 a 2 anos' : 'Mudança em 1 a 2 anos',
      'sem-data': 'Ainda sem data',
    }[answers.when] || ''
  )
}

function parseStamp(value) {
  if (!value) return null
  if (typeof value?.toDate === 'function') return value.toDate()
  const date = value instanceof Date ? value : new Date(value)
  return Number.isNaN(date.getTime()) ? null : date
}

function addMonths(date, months) {
  const next = new Date(date.getTime())
  next.setMonth(next.getMonth() + months)
  return next
}

function moveDeadlineOf(answers = {}, startedAt) {
  if (answers?.moveDate && /^\d{4}-\d{2}-\d{2}$/.test(answers.moveDate) && (answers.when === 'data' || answers.ticket === 'sim')) {
    const [year, month, day] = answers.moveDate.split('-').map(Number)
    return new Date(year, month - 1, day, 23, 59, 59)
  }
  if (!answers?.when || answers.when === 'sem-data') return null
  const start = parseStamp(startedAt) || new Date()
  const months = { '6m': 6, '12m': 12, '2a': 24 }[answers.when]
  if (!months) return null
  return addMonths(start, months)
}

function pad(value) {
  return String(value).padStart(2, '0')
}

function countdownLabel(deadline, now) {
  const ms = deadline.getTime() - now.getTime()
  if (ms <= 0) return 'Prazo chegou'
  const totalSec = Math.floor(ms / 1000)
  const days = Math.floor(totalSec / 86400)
  const hours = Math.floor((totalSec % 86400) / 3600)
  const minutes = Math.floor((totalSec % 3600) / 60)
  const seconds = totalSec % 60
  if (days >= 30) {
    const months = Math.floor(days / 30)
    const restDays = days % 30
    return `Faltam ${months}m ${restDays}d · ${pad(hours)}:${pad(minutes)}:${pad(seconds)}`
  }
  if (days >= 1) return `Faltam ${days}d · ${pad(hours)}:${pad(minutes)}:${pad(seconds)}`
  return `Faltam ${pad(hours)}:${pad(minutes)}:${pad(seconds)}`
}
