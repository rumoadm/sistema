import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useSession } from '../../app/useSession.jsx'
import { countryOf } from '../../data/countries'
import {
  addCustomCategory,
  addCustomCheck,
  removeCustomCategory,
  removeCustomCheck,
  toggleCustomCheck,
} from '../../lib/session'
import './plan.css'

const ALL = 'tudo'
const UNCATED = 'geral'

export function ChecklistPage() {
  const user = useSession()
  const [openStage, setOpenStage] = useState(ALL)
  const [draft, setDraft] = useState('')
  const [categoryDraft, setCategoryDraft] = useState('')
  const [addingCategory, setAddingCategory] = useState(false)
  const [busy, setBusy] = useState(false)
  const country = countryOf(user.plan?.countryCode || user.intake?.countryCode)
  const customChecks = user.plan?.customChecks || []
  const customCategories = user.plan?.customCategories || []
  const categoryIds = new Set(customCategories.map((category) => category.id))
  const uncategorized = customChecks.filter((item) => !categoryIds.has(item.stageId))
  const progress = personalProgress(customChecks)
  const activeStage = openStage || ALL
  const activeCategory = customCategories.find((category) => category.id === activeStage)

  useEffect(() => {
    document.title = 'Minha lista · Rumo'
  }, [])

  function stageTitle(id) {
    if (id === ALL) return 'Sem categoria'
    if (id === UNCATED) return 'Sem categoria'
    const custom = customCategories.find((category) => category.id === id)
    return custom?.title || 'Minha lista'
  }

  function targetStageId() {
    if (activeStage === ALL || activeStage === UNCATED) return UNCATED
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
    if (id) setOpenStage(id)
  }

  if (!country) {
    return (
      <div className="page plan">
        <h1>Minha lista</h1>
        <p className="lead">Escolha um destino para começar a anotar o que é só seu.</p>
        <Link className="btn" to="/paises">
          Ver destinos
        </Link>
      </div>
    )
  }

  const uncategorizedDone = uncategorized.filter((item) => item.done).length

  return (
    <div className="page plan">
      <p className="eyebrow">
        Meu plano <span aria-hidden="true">/</span> {country.name}
      </p>
      <header className="plan-head">
        <div>
          <h1>Minha lista</h1>
          <p className="lead">
            Sua lista livre de lembretes e pendências — fora do plano oficial em Ação. Crie
            categorias e marque o que já resolveu.
          </p>
        </div>
        {progress.total ? (
          <p className="plan-progress">
            {progress.done}/{progress.total}
          </p>
        ) : null}
      </header>

      <p className="plan-personal-note">
        O processo oficial fica em{' '}
        <Link className="tap-link" to="/acao">Ação</Link>
        . Aqui é só o que você quiser acompanhar por conta própria.
      </p>

      {progress.total ? (
        <div
          className="plan-progress-bar"
          style={{ '--plan-progress': `${progress.percent}%` }}
          role="img"
          aria-label={`Progresso da minha lista: ${progress.percent}%`}
        >
          <span />
          <p>
            {progress.percent}% concluído
            <span aria-hidden="true"> · </span>
            {progress.done} de {progress.total}
          </p>
        </div>
      ) : null}

      <section className="plan-board" aria-label="Minha lista">
        <div className="plan-stage-tabs" role="tablist" aria-label="Categorias">
          <button
            type="button"
            role="tab"
            aria-selected={activeStage === ALL}
            className={activeStage === ALL ? 'plan-stage-tab on' : 'plan-stage-tab'}
            onClick={() => setOpenStage(ALL)}
          >
            Ver tudo
            <small>
              {progress.done}/{progress.total || 0}
            </small>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeStage === UNCATED}
            className={activeStage === UNCATED ? 'plan-stage-tab on' : 'plan-stage-tab'}
            onClick={() => setOpenStage(UNCATED)}
          >
            Sem categoria
            <small>
              {uncategorizedDone}/{uncategorized.length}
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
                onClick={() => setOpenStage(category.id)}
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
            aria-label="Criar categoria"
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
                placeholder="Ex.: Mudança, Casa, Escola"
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
            <span>Adicionar em {stageTitle(activeStage)}</span>
            <input
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder="Ex.: Ligar para a escola das crianças"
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
            <MineView
              customChecks={customChecks}
              customCategories={customCategories}
              uncategorized={uncategorized}
            />
          </div>
        ) : null}

        {activeStage === UNCATED ? (
          <div role="tabpanel">
            <CheckList customs={uncategorized} />
          </div>
        ) : null}

        {activeCategory ? (
          <div role="tabpanel" className="plan-category-panel">
            <div className="plan-category-head">
              <h2>{activeCategory.title}</h2>
              <button
                type="button"
                className="plan-item-remove"
                onClick={async () => {
                  await removeCustomCategory(activeCategory.id)
                  setOpenStage(ALL)
                }}
              >
                Apagar categoria
              </button>
            </div>
            <CheckList customs={customChecks.filter((item) => item.stageId === activeCategory.id)} />
          </div>
        ) : null}
      </section>

      <p className="notice">
        Isto não substitui o plano de ação. Use{' '}
        <Link className="tap-link" to="/acao">Ação</Link> para as etapas do processo.
      </p>
    </div>
  )
}

function MineView({ customChecks, customCategories, uncategorized }) {
  if (!customChecks.length && !customCategories.length) {
    return (
      <p className="plan-empty">
        Ainda não há itens seus. Use o campo acima ou o + para criar uma categoria.
      </p>
    )
  }

  return (
    <div className="plan-all">
      {uncategorized.length ? (
        <section className="plan-all-stage">
          <h2>Sem categoria</h2>
          <CheckList customs={uncategorized} />
        </section>
      ) : null}
      {customCategories.map((category) => {
        const items = customChecks.filter((item) => item.stageId === category.id)
        if (!items.length) return null
        return (
          <section key={category.id} className="plan-all-stage">
            <h2>{category.title}</h2>
            <CheckList customs={items} />
          </section>
        )
      })}
      {!customChecks.length && customCategories.length ? (
        <p className="plan-empty">Categorias criadas. Adicione o primeiro item acima.</p>
      ) : null}
    </div>
  )
}

function personalProgress(customChecks) {
  const done = customChecks.filter((item) => item.done).length
  const total = customChecks.length
  return {
    done,
    total,
    percent: total ? Math.round((done / total) * 100) : 0,
  }
}

function CheckList({ customs }) {
  if (!customs.length) {
    return <p className="plan-empty">Nenhum item aqui ainda. Adicione o seu acima.</p>
  }

  return (
    <ol className="plan-list">
      {customs.map((item) => (
        <li
          key={item.id}
          className={item.done ? 'plan-item is-done plan-item-custom' : 'plan-item plan-item-custom'}
        >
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
