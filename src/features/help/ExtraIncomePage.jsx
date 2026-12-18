import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useSession } from '../../app/useSession.jsx'
import { countryOf } from '../../data/countries'
import { IconChevron, IconCifrao, IconEye, IconEyeOff } from '../../components/Icons'
import { financePace, monthsUntilMove } from '../action/plan'
import { readFinanceHidden, subscribeFinanceHidden, writeFinanceHidden } from '../../lib/financePrivacy'
import { sortTrabalhosExtras, TRABALHOS_EXTRAS } from '../../data/trabalhos-extras'
import { saveExtraIncome, saveFinance } from '../../lib/session'
import {
  CUT_COSTS,
  REMOTE_TYPES,
  SCAM_ITEMS,
  SELL_CHANNELS,
  SELL_TIMELINE,
} from './extraIncomeData'
import { GigDetailDialog } from './GigDetailDialog'
import './help.css'
import './extra-income.css'

const money = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
  maximumFractionDigits: 0,
})

function parseMoney(value) {
  const digits = String(value || '').replace(/\D/g, '')
  return digits ? Number(digits) : 0
}

function formatInput(value) {
  if (!value && value !== 0) return ''
  return money.format(Number(value)).replace(/\s/g, ' ')
}

function showMoney(value, hidden) {
  if (hidden) return 'R$ ••••'
  return money.format(value || 0)
}

function dateLabel(iso) {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return ''
  const [year, month, day] = iso.split('-')
  return `${day}/${month}/${year}`
}

function areaOf(answers = {}) {
  return String(answers.job || answers.area || '').trim()
}

const TABS = [
  { id: 'vender', title: 'Vender o que não leva', text: 'Marque categorias e anote o que já vendeu.' },
  { id: 'trabalhos', title: 'Trabalhos extras', text: 'Bicos aqui e renda que pode seguir em Portugal.' },
  { id: 'economizar', title: 'Economizar com', text: 'Cortes simples até a ida.' },
]

export function ExtraIncomePage() {
  const user = useSession()
  const country = countryOf(user.plan?.countryCode || user.intake?.countryCode)
  const answers = user.intake?.answers || {}
  const finance = user.finance
  const extra = user.extraIncome || { items: [], cuts: {} }
  const items = extra.items || []
  const actionChecks = user.plan?.actionChecks || {}
  const [hidden, setHidden] = useState(readFinanceHidden)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [ok, setOk] = useState('')
  const [tab, setTab] = useState('vender')
  const [draftTitle, setDraftTitle] = useState('')
  const [draftAmounts, setDraftAmounts] = useState({})
  const [openGigId, setOpenGigId] = useState('')
  const pace = finance ? financePace(finance, answers) : null
  const monthsLeft = monthsUntilMove(answers)
  const moveDate = answers.moveDate
  const area = areaOf(answers)
  const sellingCar = useMemo(
    () => items.some((item) => /carro|ve[ií]culo/i.test(String(item.title || ''))),
    [items],
  )
  const gigs = useMemo(
    () =>
      sortTrabalhosExtras(TRABALHOS_EXTRAS, {
        hasCar: extra.hasCar,
        hasMotoBike: extra.hasMotoBike,
      }),
    [extra.hasCar, extra.hasMotoBike],
  )
  const openGig = openGigId ? TRABALHOS_EXTRAS.find((job) => job.id === openGigId) : null

  const reservedTotal = useMemo(() => {
    return items.reduce((sum, item) => {
      if (!item?.reserved) return sum
      return sum + (Number(item.amount) || 0)
    }, 0)
  }, [items])

  useEffect(() => {
    document.title = 'Juntar mais para a viagem · Rumo'
  }, [])

  useEffect(() => subscribeFinanceHidden(setHidden), [])

  function toggleHidden() {
    const next = !hidden
    setHidden(next)
    writeFinanceHidden(next)
  }

  async function patchExtra(patch) {
    setBusy(true)
    setError('')
    setOk('')
    const result = await saveExtraIncome(patch)
    setBusy(false)
    if (!result.ok) setError(result.error)
    return result
  }

  async function saveItems(nextItems) {
    return patchExtra({ items: nextItems })
  }

  async function addItem(event) {
    event.preventDefault()
    const title = draftTitle.trim()
    if (!title) {
      setError('Digite o nome do que quer vender.')
      return
    }
    const id = `item_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`
    const result = await saveItems([{ id, title, checked: false, reserved: false, amount: 0 }, ...items])
    if (result?.ok) setDraftTitle('')
  }

  async function updateItem(id, patch) {
    return saveItems(items.map((item) => (item.id === id ? { ...item, ...patch } : item)))
  }

  async function removeItem(id) {
    setDraftAmounts((current) => {
      const next = { ...current }
      delete next[id]
      return next
    })
    return saveItems(items.filter((item) => item.id !== id))
  }

  async function toggleCut(id, on) {
    await patchExtra({ cuts: { [id]: on } })
  }

  function amountDraftFor(item) {
    if (draftAmounts[item.id] != null) return draftAmounts[item.id]
    return item.amount ? formatInput(item.amount) : ''
  }

  async function markSoldAndReserve(item) {
    const amount = parseMoney(amountDraftFor(item))
    if (!amount) {
      setError('Informe o valor da venda para marcar como vendido.')
      return
    }
    if (!finance) {
      setError('Defina a reserva antes de somar o valor vendido.')
      return
    }
    if (item.reserved) return

    setBusy(true)
    setError('')
    setOk('')
    const financeResult = await saveFinance({
      goal: finance.goal,
      saved: finance.saved + amount,
      monthly: finance.monthly,
      depositOrigin: 'venda',
      depositAmount: amount,
    })
    if (!financeResult.ok) {
      setBusy(false)
      setError(financeResult.error)
      return
    }

    const itemsResult = await saveItems(
      items.map((row) =>
        row.id === item.id ? { ...row, amount, checked: true, reserved: true } : row,
      ),
    )
    setBusy(false)
    if (!itemsResult.ok) {
      setError(itemsResult.error)
      return
    }
    setDraftAmounts((current) => {
      const next = { ...current }
      delete next[item.id]
      return next
    })
    setOk(`Marcou como vendido e somou ${showMoney(amount, false)} à reserva.`)
  }

  const gapMonthly =
    finance && monthsLeft != null && monthsLeft > 0
      ? Math.max(0, Math.ceil(Math.max(0, finance.goal - finance.saved) / monthsLeft) - (finance.monthly || 0))
      : null

  return (
    <div className="page help extra-income">
      <p className="eyebrow">
        <Link to="/ajuda">Ajuda</Link>
        <span aria-hidden="true"> / </span>
        {country?.name || 'Plano'}
      </p>
      <header className="help-head extra-income-head">
        <div>
          <span className="help-badge" aria-hidden="true">
            <IconCifrao />
          </span>
          <h1>Juntar mais para a viagem</h1>
          <p className="lead">Três caminhos simples: vender, trabalhar extra ou economizar.</p>
        </div>
        <button
          type="button"
          className="dash-finance-eye"
          onClick={toggleHidden}
          aria-pressed={hidden}
          aria-label={hidden ? 'Mostrar valores' : 'Ocultar valores'}
          title={hidden ? 'Mostrar valores' : 'Ocultar valores'}
        >
          {hidden ? <IconEyeOff /> : <IconEye />}
        </button>
      </header>

      {error ? <p className="extra-feedback is-error">{error}</p> : null}
      {ok ? <p className="extra-feedback is-ok">{ok}</p> : null}

      <section className="extra-card" aria-label="Conta da reserva">
        <h2>Sua conta</h2>
        {!finance ? (
          <>
            <p className="lead">Defina a meta da reserva para vermos quanto falta por mês.</p>
            <Link className="btn" to="/reserva">
              Definir minha reserva
              <IconChevron />
            </Link>
          </>
        ) : (
          <>
            <dl className="extra-stats">
              <div>
                <dt>Meta</dt>
                <dd>{showMoney(finance.goal, hidden)}</dd>
              </div>
              <div>
                <dt>Já tenho</dt>
                <dd>{showMoney(finance.saved, hidden)}</dd>
              </div>
              <div>
                <dt>Guardo/mês</dt>
                <dd>{finance.monthly ? showMoney(finance.monthly, hidden) : '—'}</dd>
              </div>
              <div>
                <dt>Falta</dt>
                <dd>{showMoney(Math.max(0, finance.goal - finance.saved), hidden)}</dd>
              </div>
            </dl>
            {monthsLeft == null ? (
              <p className="extra-gap">
                Defina a data da ida ou o prazo para calcular quanto falta por mês.{' '}
                <Link to="/plano">Informar no plano</Link>
              </p>
            ) : (
              <p className={gapMonthly > 0 ? 'extra-gap is-tight' : 'extra-gap'}>
                {monthsLeft === 0
                  ? 'O prazo da ida já chegou ou está nesta contagem.'
                  : `Cerca de ${monthsLeft} ${monthsLeft === 1 ? 'mês' : 'meses'} até a ida${
                      moveDate ? ` (${dateLabel(moveDate)})` : ''
                    }.`}
                {pace?.monthsNeeded != null && pace.monthsNeeded > 0
                  ? ` No ritmo atual você junta cerca de ${showMoney(
                      (finance.monthly || 0) * Math.min(pace.monthsNeeded, monthsLeft || pace.monthsNeeded),
                      hidden,
                    )} até lá.`
                  : ''}
                {gapMonthly > 0
                  ? ` Para fechar a reserva até ${
                      moveDate ? dateLabel(moveDate) : 'o prazo'
                    }, faltam ${showMoney(gapMonthly, hidden)} por mês além dos ${showMoney(
                      finance.monthly || 0,
                      hidden,
                    )} que você já guarda.`
                  : monthsLeft > 0
                    ? ' No ritmo atual a meta costuma caber no prazo.'
                    : ''}
              </p>
            )}
            <Link className="btn ghost" to="/reserva">
              Abrir Reserva
              <IconChevron />
            </Link>
          </>
        )}
      </section>

      <nav className="extra-tabs" aria-label="Escolha um caminho">
        {TABS.map((item) => (
          <button
            key={item.id}
            type="button"
            className={tab === item.id ? 'extra-tab is-on' : 'extra-tab'}
            aria-pressed={tab === item.id}
            onClick={() => setTab(item.id)}
          >
            <strong>{item.title}</strong>
            <span>{item.text}</span>
          </button>
        ))}
      </nav>

      {tab === 'vender' ? (
        <section className="extra-card" aria-label="Vender">
          <h2>Vender o que não vai levar</h2>
          <p className="lead">
            Monte a lista. Quando vender, digite o valor e marque como vendido: o item fica riscado e o
            valor entra na reserva.
          </p>
          <p className="extra-sold-total">
            Já somado à reserva: <strong>{showMoney(reservedTotal, hidden)}</strong>
          </p>

          <form className="extra-add-item" onSubmit={addItem}>
            <label>
              O que quer vender
              <input
                value={draftTitle}
                onChange={(event) => setDraftTitle(event.target.value)}
                placeholder="Ex.: sofá, notebook, bicicleta…"
                maxLength={80}
                disabled={busy}
              />
            </label>
            <button type="submit" className="btn" disabled={busy || !draftTitle.trim()}>
              Adicionar
            </button>
          </form>

          {items.length ? (
            <ul className="extra-check-list">
              {items.map((item) => {
                const sold = Boolean(item.reserved)
                return (
                  <li
                    key={item.id}
                    className={['extra-sell-row', sold ? 'is-sold' : ''].filter(Boolean).join(' ')}
                  >
                    <div className="extra-sell-main">
                      <span className="extra-sell-name-wrap">
                        {sold ? (
                          <span className="extra-sell-name is-struck">{item.title}</span>
                        ) : (
                          <input
                            className="extra-sell-name"
                            key={`${item.id}-title-${item.title}`}
                            defaultValue={item.title}
                            disabled={busy}
                            aria-label="Nome do item"
                            onBlur={(event) => {
                              const title = event.target.value.trim()
                              if (!title) {
                                event.target.value = item.title
                                return
                              }
                              if (title !== item.title) updateItem(item.id, { title })
                            }}
                          />
                        )}
                      </span>
                      {sold ? (
                        <p className="extra-sell-done">
                          Vendido por {showMoney(item.amount, hidden)} · somado à reserva
                        </p>
                      ) : (
                        <label className="extra-amount">
                          Valor da venda
                          <input
                            inputMode="numeric"
                            disabled={busy}
                            value={amountDraftFor(item)}
                            placeholder="R$ 0"
                            onChange={(event) => {
                              const raw = event.target.value
                              setDraftAmounts((current) => ({ ...current, [item.id]: raw }))
                            }}
                            onBlur={(event) => {
                              const amount = parseMoney(event.target.value)
                              setDraftAmounts((current) => ({
                                ...current,
                                [item.id]: amount ? formatInput(amount) : '',
                              }))
                            }}
                          />
                        </label>
                      )}
                    </div>
                    <div className="extra-sell-actions">
                      {!sold ? (
                        <button
                          type="button"
                          className="btn"
                          disabled={busy}
                          onClick={() => markSoldAndReserve(item)}
                        >
                          Marcar como vendido e somar à reserva
                        </button>
                      ) : null}
                      <button
                        type="button"
                        className="extra-remove"
                        disabled={busy}
                        onClick={() => removeItem(item.id)}
                      >
                        Remover
                      </button>
                    </div>
                  </li>
                )
              })}
            </ul>
          ) : (
            <p className="extra-hint">Ainda sem itens. Adicione o primeiro acima.</p>
          )}

          {!finance ? (
            <p className="lead">
              Defina a reserva antes de marcar um item como vendido.{' '}
              <Link to="/reserva">Abrir Reserva</Link>
            </p>
          ) : null}

          <div className="extra-fold-list">
            <details className="extra-fold">
              <summary>Onde costuma vender</summary>
              <ul className="extra-bullets">
                {SELL_CHANNELS.map((channel) => (
                  <li key={channel.title}>
                    <strong>{channel.title}:</strong> {channel.text}
                  </li>
                ))}
              </ul>
            </details>
            <details className="extra-fold">
              <summary>Quando vender</summary>
              <ul className="extra-bullets">
                {SELL_TIMELINE.map((row) => (
                  <li key={row.when}>
                    <strong>{row.when}:</strong> {row.text}
                  </li>
                ))}
              </ul>
            </details>
          </div>
          {items.some((item) => /carro|moto|ve[ií]culo/i.test(item.title)) ? (
            <p className="extra-warn">
              Se for vender o carro, faça depois dos documentos que pedem deslocamento — ou planeje como vai
              circular sem ele.
            </p>
          ) : null}
        </section>
      ) : null}

      {tab === 'trabalhos' ? (
        <section className="extra-card" aria-label="Trabalhos extras">
          <h2>Trabalhos extras</h2>
          <p className="lead">Ideias de bico e renda a distância. Sem valores de ganho.</p>
          {area ? <p className="extra-area">Área do formulário: <strong>{area}</strong></p> : null}

          <div className="extra-quiz" aria-label="O que você tem">
            <fieldset className="extra-quiz-field">
              <legend>Você tem carro?</legend>
              <div className="extra-quiz-chips">
                {[
                  { value: 'sim', label: 'Sim' },
                  { value: 'nao', label: 'Não' },
                ].map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    className={extra.hasCar === option.value ? 'is-on' : undefined}
                    disabled={busy}
                    onClick={() => patchExtra({ hasCar: option.value })}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </fieldset>
            <fieldset className="extra-quiz-field">
              <legend>Tem moto ou bicicleta?</legend>
              <div className="extra-quiz-chips">
                {[
                  { value: 'sim', label: 'Sim' },
                  { value: 'nao', label: 'Não' },
                ].map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    className={extra.hasMotoBike === option.value ? 'is-on' : undefined}
                    disabled={busy}
                    onClick={() => patchExtra({ hasMotoBike: option.value })}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </fieldset>
          </div>

          <h3>Aqui no Brasil</h3>
          <ul className="extra-gigs">
            {gigs.map((gig) => {
              const needsCarWarn = gig.needsCar && extra.hasCar === 'nao'
              const needsBikeWarn = gig.needsBike && extra.hasMotoBike === 'nao'
              return (
                <li key={gig.id}>
                  <div className="extra-gig-head">
                    <strong>{gig.titulo}</strong>
                    {needsCarWarn ? <span className="extra-gig-badge">Precisa de carro</span> : null}
                    {needsBikeWarn ? (
                      <span className="extra-gig-badge">Precisa de moto ou bicicleta</span>
                    ) : null}
                  </div>
                  <p>{gig.resumo}</p>
                  <button type="button" className="btn ghost extra-gig-more" onClick={() => setOpenGigId(gig.id)}>
                    Ver mais detalhes
                    <IconChevron />
                  </button>
                </li>
              )
            })}
          </ul>

          <h3>Renda que pode continuar em Portugal</h3>
          {area ? (
            <p>
              Na sua área (<strong>{area}</strong>), procure clientes a distância.
            </p>
          ) : (
            <p>Freelance e remoto ajudam a manter renda depois da mudança.</p>
          )}
          <ul className="extra-chips">
            {REMOTE_TYPES.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <p className="extra-hint">
            Comece agora: um cliente que paga hoje pode continuar pagando quando você estiver lá.
          </p>
        </section>
      ) : null}

      {openGig ? (
        <GigDetailDialog
          key={openGig.id}
          job={openGig}
          checks={actionChecks}
          sellingCar={sellingCar}
          onClose={() => setOpenGigId('')}
        />
      ) : null}

      {tab === 'economizar' ? (
        <section className="extra-card" aria-label="Economizar">
          <h2>Economizar com</h2>
          <p className="lead">Marque o que dá para pausar ou ajustar até a ida.</p>
          <ul className="extra-check-list is-simple">
            {CUT_COSTS.map((item) => (
              <li key={item.id}>
                <label className="extra-check">
                  <input
                    type="checkbox"
                    checked={Boolean(extra.cuts?.[item.id])}
                    disabled={busy}
                    onChange={(event) => toggleCut(item.id, event.target.checked)}
                  />
                  <span>{item.label}</span>
                </label>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <aside className="extra-fold-list" aria-label="Avisos">
        <details className="extra-fold">
          <summary>Cuidado com golpes</summary>
          <ul className="extra-bullets">
            {SCAM_ITEMS.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <p className="extra-warn">Trabalho de verdade não cobra para você começar.</p>
        </details>
        <details className="extra-fold">
          <summary>Comprovar renda no visto</summary>
          <p className="extra-fold-text">
            Se o seu visto exigir comprovar renda, dinheiro com registro (extrato, contrato, nota)
            costuma ajudar mais. Confira a exigência da sua rota.
          </p>
        </details>
      </aside>

      <p className="reserva-back">
        <Link className="btn ghost" to="/ajuda">
          Voltar à ajuda
          <IconChevron />
        </Link>
      </p>
    </div>
  )
}
