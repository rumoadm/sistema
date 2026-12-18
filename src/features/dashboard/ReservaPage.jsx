import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useSession } from '../../app/useSession.jsx'
import { countryOf } from '../../data/countries'
import { cidadePtById } from '../../data/cidades-pt'
import { IconCifrao, IconChevron, IconEye, IconEyeOff } from '../../components/Icons'
import { financePace, financeSuggestion, MEANS_EUR_BRL } from '../action/plan'
import { DEPOSIT_ORIGINS } from '../help/extraIncomeData'
import { readFinanceHidden, subscribeFinanceHidden, writeFinanceHidden } from '../../lib/financePrivacy'
import { saveFinance } from '../../lib/session'
import './dashboard.css'

const money = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
  maximumFractionDigits: 0,
})

function parseMoney(value) {
  const digits = String(value || '').replace(/\D/g, '')
  if (!digits) return 0
  return Number(digits)
}

function formatInput(value) {
  if (!value && value !== 0) return ''
  return money.format(Number(value)).replace(/\s/g, ' ')
}

function showMoney(value, hidden) {
  if (hidden) return 'R$ ••••'
  return money.format(value)
}

export function ReservaPage() {
  const user = useSession()
  const country = countryOf(user.plan?.countryCode || user.intake?.countryCode)
  const answers = user.intake?.answers || {}
  const finance = user.finance || null
  const suggestion = financeSuggestion(answers)
  const seed = finance || suggestion || {}
  const [goal, setGoal] = useState(seed.goal ? String(seed.goal) : '')
  const [saved, setSaved] = useState(seed.saved != null ? String(seed.saved) : '0')
  const [monthly, setMonthly] = useState(seed.monthly ? String(seed.monthly) : '')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [addError, setAddError] = useState('')
  const [savedOk, setSavedOk] = useState(false)
  const [deposit, setDeposit] = useState('')
  const [origin, setOrigin] = useState('salario')
  const [lastDeposit, setLastDeposit] = useState(null)
  const [hidden, setHidden] = useState(readFinanceHidden)
  const usingSuggestion = !finance && Boolean(suggestion?.fromForm)
  const progress = finance?.goal ? Math.min(100, Math.round((finance.saved / finance.goal) * 100)) : 0
  const missing = finance ? Math.max(0, finance.goal - finance.saved) : 0
  const pace = finance ? financePace(finance, answers) : null
  const means = suggestion.means
  const destinationCity = cidadePtById(user.plan?.destinationCityId)
  const roomQuarter =
    destinationCity?.quarto_mes != null && Number.isFinite(destinationCity.quarto_mes)
      ? {
          eur: destinationCity.quarto_mes * 3,
          brl: Math.round(destinationCity.quarto_mes * 3 * MEANS_EUR_BRL),
          city: destinationCity.nome,
        }
      : null

  useEffect(() => {
    document.title = 'Reserva · Rumo'
  }, [])

  useEffect(() => {
    if (!user.finance) return
    setGoal(String(user.finance.goal || ''))
    setSaved(String(user.finance.saved != null ? user.finance.saved : '0'))
    setMonthly(String(user.finance.monthly || ''))
  }, [user.finance])

  useEffect(() => subscribeFinanceHidden(setHidden), [])

  function toggleHidden() {
    const next = !hidden
    setHidden(next)
    writeFinanceHidden(next)
  }

  async function submit(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    setSavedOk(false)
    const result = await saveFinance({
      goal: parseMoney(goal),
      saved: parseMoney(saved),
      monthly: parseMoney(monthly),
    })
    setBusy(false)
    if (!result.ok) {
      setError(result.error)
      return
    }
    setSavedOk(true)
    setLastDeposit(null)
  }

  async function addDeposit(event) {
    event.preventDefault()
    if (!finance) return
    const amount = parseMoney(deposit)
    if (!amount) {
      setAddError('Digite quanto você guardou.')
      return
    }
    setBusy(true)
    setAddError('')
    const result = await saveFinance({
      goal: finance.goal,
      saved: finance.saved + amount,
      monthly: finance.monthly,
      depositOrigin: origin,
      depositAmount: amount,
    })
    setBusy(false)
    if (!result.ok) {
      setAddError(result.error)
      return
    }
    setLastDeposit({ amount, origin })
    setDeposit('')
  }

  async function undoDeposit() {
    if (!finance || !lastDeposit) return
    setBusy(true)
    setAddError('')
    const result = await saveFinance({
      goal: finance.goal,
      saved: Math.max(0, finance.saved - lastDeposit.amount),
      monthly: finance.monthly,
      undoOrigin: lastDeposit.origin,
      undoAmount: lastDeposit.amount,
    })
    setBusy(false)
    if (!result.ok) {
      setAddError(result.error)
      return
    }
    setDeposit(String(lastDeposit.amount))
    setOrigin(lastDeposit.origin || 'salario')
    setLastDeposit(null)
  }

  return (
    <div className="page dash reserva-page">
      <p className="eyebrow">
        {country ? (
          <>
            Meu plano <span aria-hidden="true">/</span> {country.name}
          </>
        ) : (
          'Plano financeiro'
        )}
      </p>
      <header className="reserva-head">
        <span className="dash-finance-piggy" aria-hidden="true">
          <IconCifrao />
        </span>
        <div className="reserva-head-copy">
          <h1>Reserva</h1>
          <p className="lead">Meta, o que já tem e quanto guardar por mês.</p>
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

      <p className="reserva-why">
        {suggestion.whyGoal} Em Portugal, a referência pública de meios do visto é {means.eur} €/mês
        (~{showMoney(means.month, hidden)}/mês na cotação aproximada de R$ {means.rate}/€). Três meses ≈{' '}
        {showMoney(means.total, hidden)}. Não é taxa: o consulado decide se chega.
      </p>

      {roomQuarter ? (
        <p className="reserva-city-rent">
          Para 3 meses de aluguel de um quarto em {roomQuarter.city}: ~{roomQuarter.eur.toLocaleString('pt-PT')} €
          {means.rate
            ? ` (≈ ${showMoney(roomQuarter.brl, hidden)} na cotação aproximada de R$ ${means.rate}/€)`
            : ''}
          . Valor pedido em anúncio — contratos fechados costumam sair mais baratos.
        </p>
      ) : null}

      {finance ? (
        <section className="dash-finance-card reserva-summary" aria-label="Progresso da reserva">
          <div className="dash-finance-progress" style={{ '--finance-progress': `${progress}%` }}>
            <span />
          </div>
          <p className="dash-finance-percent">
            {progress}% · {showMoney(finance.saved, hidden)} de {showMoney(finance.goal, hidden)}
          </p>
          <dl className="dash-finance-stats">
            <div>
              <dt>Falta</dt>
              <dd>{showMoney(missing, hidden)}</dd>
            </div>
            <div>
              <dt>Por mês</dt>
              <dd>{finance.monthly ? showMoney(finance.monthly, hidden) : '—'}</dd>
            </div>
          </dl>

          {pace?.monthsNeeded != null ? (
            <p className={pace.tight ? 'reserva-pace is-tight' : 'reserva-pace'}>
              {pace.monthsNeeded === 0
                ? 'Meta já coberta no ritmo atual.'
                : `Neste ritmo, faltam cerca de ${pace.monthsNeeded} ${pace.monthsNeeded === 1 ? 'mês' : 'meses'} para a meta.`}
              {pace.monthsLeft != null
                ? ` Seu prazo de mudança é de cerca de ${pace.monthsLeft} ${pace.monthsLeft === 1 ? 'mês' : 'meses'}.`
                : ''}
              {pace.tight && pace.neededMonthly
                ? ` Para chegar a tempo, o ritmo teria que ser cerca de ${showMoney(pace.neededMonthly, hidden)}/mês.`
                : ''}{' '}
              {pace.tight ? <Link to="/ajuda/renda">Juntar mais para a viagem</Link> : null}
            </p>
          ) : null}

          {finance.byOrigin && Object.values(finance.byOrigin).some((value) => value > 0) ? (
            <dl className="reserva-origin-summary" aria-label="Origem do que já entrou">
              {DEPOSIT_ORIGINS.map((item) => {
                const value = finance.byOrigin?.[item.id] || 0
                if (!value) return null
                return (
                  <div key={item.id}>
                    <dt>{item.label}</dt>
                    <dd>{showMoney(value, hidden)}</dd>
                  </div>
                )
              })}
            </dl>
          ) : null}

          <form className="reserva-deposit" onSubmit={addDeposit}>
            <label>
              Guardei este mês
              <input
                inputMode="numeric"
                value={deposit ? formatInput(deposit) : ''}
                onChange={(event) => setDeposit(String(parseMoney(event.target.value) || ''))}
                placeholder={finance.monthly ? formatInput(finance.monthly) : 'R$ 0'}
              />
            </label>
            <label>
              Origem
              <select value={origin} onChange={(event) => setOrigin(event.target.value)}>
                {DEPOSIT_ORIGINS.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.label}
                  </option>
                ))}
              </select>
            </label>
            <div className="reserva-deposit-actions">
              {finance.monthly ? (
                <button
                  type="button"
                  className="btn ghost"
                  disabled={busy}
                  onClick={() => setDeposit(String(finance.monthly))}
                >
                  Usar meta do mês
                </button>
              ) : null}
              <button type="submit" className="btn" disabled={busy || !parseMoney(deposit)}>
                Somar à reserva
              </button>
            </div>
            {lastDeposit ? (
              <p className="reserva-undo">
                Somou {showMoney(lastDeposit.amount, hidden)}.{' '}
                <button type="button" disabled={busy} onClick={undoDeposit}>
                  Desfazer
                </button>
              </p>
            ) : null}
            {addError ? <p className="dash-finance-error">{addError}</p> : null}
          </form>
        </section>
      ) : null}

      <section className="dash-finance-card reserva-form-card">
        <h2>{finance ? 'Ajustar meta' : 'Definir meta'}</h2>
        <p className="lead">
          {usingSuggestion
            ? `${suggestion.whyGoal} Os campos já vêm preenchidos com a sugestão.`
            : finance
              ? 'Atualize os valores quando quiser.'
              : 'Quanto quer juntar e o ritmo mensal.'}
        </p>
        <form className="dash-finance-form" onSubmit={submit}>
          <label>
            Meta total
            <input
              inputMode="numeric"
              value={goal ? formatInput(goal) : ''}
              onChange={(event) => setGoal(String(parseMoney(event.target.value) || ''))}
              placeholder="R$ 0"
              required
            />
          </label>
          <label>
            Já tenho
            <input
              inputMode="numeric"
              value={saved ? formatInput(saved) : ''}
              onChange={(event) => setSaved(String(parseMoney(event.target.value) || '0'))}
              placeholder="R$ 0"
            />
          </label>
          <label>
            Guardar por mês
            <input
              inputMode="numeric"
              value={monthly ? formatInput(monthly) : ''}
              onChange={(event) => setMonthly(String(parseMoney(event.target.value) || ''))}
              placeholder="R$ 0"
            />
          </label>
          {error ? <p className="dash-finance-error">{error}</p> : null}
          {savedOk ? <p className="reserva-ok">Meta salva. As tarefas da etapa Reserva foram atualizadas.</p> : null}
          <button type="submit" className="btn" disabled={busy}>
            {finance ? 'Salvar' : 'Usar esta meta'}
          </button>
        </form>
      </section>

      <p className="reserva-back">
        <Link className="btn ghost" to="/plano">
          Voltar ao plano
          <IconChevron />
        </Link>
      </p>
    </div>
  )
}
