import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useSession } from '../../app/useSession.jsx'
import { countryOf, pathOf } from '../../data/countries'
import { IconChevron } from '../../components/Icons'
import { reviewedOn } from '../../lib/format'
import {
  addCustomCategory,
  addCustomCheck,
  planStats,
  removeCustomCategory,
  removeCustomCheck,
  startActionPlan,
  toggleActionStep,
  toggleCustomCheck,
  toggleTask,
} from '../../lib/session'
import { actionProgress, buildPlan, isIntakeReady, planStages, withActionChecks } from '../action/plan'
import { FlightTicketPrompt } from './FlightDateForm'
import './plan.css'

function stampNow() {
  return new Date()
}

const ALL = 'tudo'
const MINE = 'meus'

export function ChecklistPage() {
  const user = useSession()
  const [now] = useState(stampNow)
  const [openStage, setOpenStage] = useState(null)
  const [openId, setOpenId] = useState(null)
  const [draft, setDraft] = useState('')
  const [categoryDraft, setCategoryDraft] = useState('')
  const [addingCategory, setAddingCategory] = useState(false)
  const [busy, setBusy] = useState(false)
  const country = countryOf(user.plan?.countryCode || user.intake?.countryCode)
  const path = pathOf(user.plan)
  const intakeReady = isIntakeReady(user.intake, country?.code)
  const actionRaw = intakeReady && country ? buildPlan(country, user.intake.answers, now, { finance: user.finance }) : null
  const action = actionRaw ? withActionChecks(actionRaw, user.plan?.actionChecks || {}) : null
  const stages = action ? planStages(action) : []
  const systemIds = new Set(stages.map((stage) => stage.id))
  const customChecks = user.plan?.customChecks || []
  const customCategories = user.plan?.customCategories || []
  const mineChecks = customChecks.filter((item) => !systemIds.has(item.stageId))
  const progress = checklistProgress(action, customChecks, path ? planStats(user.plan, path) : null)
  const pathStats = path ? planStats(user.plan, path) : null
  const flightDate = user.intake?.answers?.moveDate || ''
  const flightTicket = user.intake?.answers?.ticket || ''
  const activeStage =
    openStage ||
    (stages.length ? stages.find((stage) => stage.steps.some((step) => !step.done))?.id || stages[0]?.id : MINE)

  useEffect(() => {
    document.title = 'Checklist · Rumo'
  }, [])

  useEffect(() => {
    if (user.plan?.countryCode) return
    if (!isIntakeReady(user.intake, user.intake?.countryCode)) return
    startActionPlan(user.intake.countryCode, user.intake.answers || {})
  }, [user.plan?.countryCode, user.intake])

  function stageTitle(id) {
    if (id === ALL) return 'Ver tudo'
    if (id === MINE) return 'Itens criados por você'
    const system = stages.find((stage) => stage.id === id)
    if (system) return system.title
    const custom = customCategories.find((category) => category.id === id)
    return custom?.title || 'Checklist'
  }

  function targetStageId() {
    if (activeStage === ALL || activeStage === MINE) return 'geral'
    return activeStage
  }

  async function onAdd(event) {
    event.preventDefault()
    const title = draft.trim()
    if (!title || busy) return
    setBusy(true)
    await addCustomCheck({ title, stageId: targetStageId() })
    setDraft('')
    setBusy(false)
  }

  async function onAddCategory(event) {
    event.preventDefault()
    const title = categoryDraft.trim()
    if (!title || busy) return
    setBusy(true)
    const id = await addCustomCategory(title)
    setCategoryDraft('')
    setAddingCategory(false)
    setBusy(false)
    if (id) {
      setOpenStage(id)
      setOpenId(null)
    }
  }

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

  if (!stages.length && !path && !customChecks.length && !customCategories.length) {
    return (
      <div className="page plan">
        <p className="eyebrow">{country.name}</p>
        <h1>Checklist</h1>
        <p className="lead">O checklist abre depois do plano de ação. Conte sua situação para organizar as tarefas.</p>
        <Link className="btn" to={`/paises/${country.code}?editar=1`}>
          Montar plano
        </Link>
      </div>
    )
  }

  const mineDone = mineChecks.filter((item) => item.done).length
  const isSystemStage = stages.some((stage) => stage.id === activeStage)
  const activeCategory = customCategories.find((category) => category.id === activeStage)

  return (
    <div className="page plan">
      <p className="eyebrow">
        Meu plano <span aria-hidden="true">/</span> {country.name}
      </p>
      <header className="plan-head">
        <div>
          <h1>Checklist</h1>
          <p className="lead">Marque o que já fez, adicione os seus itens e veja o progresso.</p>
        </div>
        {progress.total ? (
          <p className="plan-progress">
            {progress.done}/{progress.total}
          </p>
        ) : null}
      </header>

      {progress.total ? (
        <div
          className="plan-progress-bar"
          style={{ '--plan-progress': `${progress.percent}%` }}
          role="img"
          aria-label={`Progresso do checklist: ${progress.percent}%`}
        >
          <span />
          <p>
            {progress.percent}% concluído
            <span aria-hidden="true"> · </span>
            {progress.done} de {progress.total}
          </p>
        </div>
      ) : null}

      <section className="plan-board" aria-label="Checklist">
        <div className="plan-stage-tabs" role="tablist" aria-label="Etapas">
          <button
            type="button"
            role="tab"
            aria-selected={activeStage === ALL}
            className={activeStage === ALL ? 'plan-stage-tab on' : 'plan-stage-tab'}
            onClick={() => {
              setOpenStage(ALL)
              setOpenId(null)
            }}
          >
            Ver tudo
            <small>
              {progress.done}/{progress.total || 0}
            </small>
          </button>
          {stages.map((stage) => {
            const customs = customChecks.filter((item) => item.stageId === stage.id)
            const done =
              stage.steps.filter((step) => step.done).length + customs.filter((item) => item.done).length
            const total = stage.steps.length + customs.length
            const on = activeStage === stage.id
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
                  {done}/{total}
                </small>
              </button>
            )
          })}
          <button
            type="button"
            role="tab"
            aria-selected={activeStage === MINE}
            className={activeStage === MINE ? 'plan-stage-tab on' : 'plan-stage-tab'}
            onClick={() => {
              setOpenStage(MINE)
              setOpenId(null)
            }}
          >
            Itens criados por você
            <small>
              {mineDone}/{mineChecks.length}
            </small>
          </button>
          {customCategories.map((category) => {
            const items = customChecks.filter((item) => item.stageId === category.id)
            const done = items.filter((item) => item.done).length
            const on = activeStage === category.id
            return (
              <button
                key={category.id}
                type="button"
                role="tab"
                aria-selected={on}
                className={on ? 'plan-stage-tab on' : 'plan-stage-tab'}
                onClick={() => {
                  setOpenStage(category.id)
                  setOpenId(null)
                }}
              >
                {category.title}
                <small>
                  {done}/{items.length}
                </small>
              </button>
            )
          })}
          <button
            type="button"
            className="plan-stage-tab plan-stage-add"
            aria-label="Criar categoria de checklist"
            aria-expanded={addingCategory}
            onClick={() => setAddingCategory((value) => !value)}
          >
            +
          </button>
        </div>

        {addingCategory ? (
          <form className="plan-add plan-add-category" onSubmit={onAddCategory}>
            <label className="field">
              <span>Nova categoria</span>
              <input
                value={categoryDraft}
                onChange={(event) => setCategoryDraft(event.target.value)}
                placeholder="Ex.: Mudança, Casa, Visto"
                maxLength={60}
                disabled={busy}
                autoFocus
              />
            </label>
            <div className="plan-add-actions">
              <button type="submit" className="btn" disabled={busy || !categoryDraft.trim()}>
                Criar categoria
              </button>
              <button
                type="button"
                className="btn ghost"
                disabled={busy}
                onClick={() => {
                  setAddingCategory(false)
                  setCategoryDraft('')
                }}
              >
                Cancelar
              </button>
            </div>
          </form>
        ) : null}

        <form className="plan-add" onSubmit={onAdd}>
          <label className="field">
            <span>Adicionar em {stageTitle(activeStage === ALL ? MINE : activeStage)}</span>
            <input
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder="Ex.: Tirar cópia autenticada da certidão"
              maxLength={120}
              disabled={busy}
            />
          </label>
          <button type="submit" className="btn" disabled={busy || !draft.trim()}>
            Adicionar
          </button>
        </form>

        {activeStage === ALL ? (
          <div className="plan-all" role="tabpanel">
            {stages.map((stage) => {
              const customs = customChecks.filter((item) => item.stageId === stage.id)
              if (!stage.steps.length && !customs.length) return null
              return (
                <section key={stage.id} className="plan-all-stage">
                  <h2>{stage.title}</h2>
                  <CheckList
                    steps={stage.steps}
                    customs={customs}
                    openId={openId}
                    setOpenId={setOpenId}
                    flightDate={flightDate}
                    flightTicket={flightTicket}
                  />
                </section>
              )
            })}
            {mineChecks.length || customCategories.length ? (
              <section className="plan-all-stage">
                <h2>Itens criados por você</h2>
                <MineView
                  customChecks={mineChecks}
                  customCategories={customCategories}
                  openId={openId}
                  setOpenId={setOpenId}
                />
              </section>
            ) : null}
          </div>
        ) : null}

        {activeStage === MINE ? (
          <div role="tabpanel">
            <MineView
              customChecks={mineChecks}
              customCategories={customCategories}
              openId={openId}
              setOpenId={setOpenId}
            />
          </div>
        ) : null}

        {isSystemStage
          ? stages
              .filter((stage) => stage.id === activeStage)
              .map((stage) => (
                <div key={stage.id} role="tabpanel">
                  <CheckList
                    steps={stage.steps}
                    customs={customChecks.filter((item) => item.stageId === stage.id)}
                    openId={openId}
                    setOpenId={setOpenId}
                    flightDate={flightDate}
                    flightTicket={flightTicket}
                  />
                </div>
              ))
          : null}

        {activeCategory ? (
          <div role="tabpanel" className="plan-category-panel">
            <div className="plan-category-head">
              <h2>{activeCategory.title}</h2>
              <button
                type="button"
                className="plan-item-remove"
                onClick={async () => {
                  await removeCustomCategory(activeCategory.id)
                  setOpenStage(MINE)
                }}
              >
                Apagar categoria
              </button>
            </div>
            <CheckList
              steps={[]}
              customs={customChecks.filter((item) => item.stageId === activeCategory.id)}
              openId={openId}
              setOpenId={setOpenId}
            />
          </div>
        ) : null}
      </section>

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

function MineView({ customChecks, customCategories, openId, setOpenId }) {
  const geral = customChecks.filter((item) => item.stageId === 'geral')
  const orphan = customChecks.filter(
    (item) =>
      item.stageId !== 'geral' && !customCategories.some((category) => category.id === item.stageId),
  )

  if (!customChecks.length && !customCategories.length) {
    return (
      <p className="plan-empty">
        Ainda não há itens seus. Use o campo acima ou o + para criar uma categoria.
      </p>
    )
  }

  return (
    <div className="plan-all">
      {geral.length || orphan.length ? (
        <section className="plan-all-stage">
          <h2>Sem categoria</h2>
          <CheckList
            steps={[]}
            customs={[...geral, ...orphan]}
            openId={openId}
            setOpenId={setOpenId}
          />
        </section>
      ) : null}
      {customCategories.map((category) => {
        const items = customChecks.filter((item) => item.stageId === category.id)
        if (!items.length) return null
        return (
          <section key={category.id} className="plan-all-stage">
            <h2>{category.title}</h2>
            <CheckList steps={[]} customs={items} openId={openId} setOpenId={setOpenId} />
          </section>
        )
      })}
      {!customChecks.length && customCategories.length ? (
        <p className="plan-empty">Categorias criadas. Adicione o primeiro item acima.</p>
      ) : null}
    </div>
  )
}

function checklistProgress(action, customChecks, pathStats) {
  const actionDone = action?.steps?.filter((step) => step.done).length || 0
  const actionTotal = action?.steps?.length || 0
  const customDone = customChecks.filter((item) => item.done).length
  const customTotal = customChecks.length
  const pathDone = pathStats?.tasks?.filter((task) => task.done).length || 0
  const pathTotal = pathStats?.tasks?.length || 0
  const done = actionDone + customDone + pathDone
  const total = actionTotal + customTotal + pathTotal
  return {
    done,
    total,
    percent: total ? Math.round((done / total) * 100) : 0,
    next: action ? actionProgress(action).next : pathStats?.next || null,
  }
}

function CheckList({ steps, customs, openId, setOpenId, flightDate = '', flightTicket = '' }) {
  if (!steps.length && !customs.length) {
    return <p className="plan-empty">Nenhum item nesta etapa ainda. Adicione o seu acima.</p>
  }

  return (
    <ol className="plan-list">
      {steps.map((step) => {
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
            {open ? (
              <div className="plan-item-detail-wrap">
                <p className="plan-item-detail">{step.detail}</p>
                {step.id === 'passagem' ? (
                  <>
                    <FlightTicketPrompt
                      ticket={flightTicket}
                      moveDate={flightDate}
                      compact
                    />
                    <Link className="plan-item-link" to="/ajuda/passagens">
                      Ver dicas de passagens mais baratas
                      <IconChevron />
                    </Link>
                  </>
                ) : null}
              </div>
            ) : null}
          </li>
        )
      })}
      {customs.map((item) => (
        <li key={item.id} className={item.done ? 'plan-item is-done plan-item-custom' : 'plan-item plan-item-custom'}>
          <div className="plan-item-row has-remove">
            <button
              type="button"
              className={item.done ? 'plan-check on' : 'plan-check'}
              aria-pressed={item.done}
              aria-label={item.done ? `Desmarcar ${item.title}` : `Marcar ${item.title}`}
              onClick={() => toggleCustomCheck(item.id, item.done)}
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
            <div className="plan-item-main static">
              <span className="plan-item-title">{item.title}</span>
              <span className="plan-item-hint">Seu item</span>
            </div>
            <button
              type="button"
              className="plan-item-remove"
              aria-label={`Remover ${item.title}`}
              onClick={() => removeCustomCheck(item.id)}
            >
              Remover
            </button>
          </div>
        </li>
      ))}
    </ol>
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
              {task.done ? (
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
