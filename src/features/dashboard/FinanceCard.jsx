import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { IconChevron, IconCifrao, IconEye, IconEyeOff } from '../../components/Icons'
import { financePace } from '../action/plan'
import { DEPOSIT_ORIGINS } from '../help/extraIncomeData'
import { readFinanceHidden, subscribeFinanceHidden, writeFinanceHidden } from '../../lib/financePrivacy'
import { saveFinance } from '../../lib/session'
import { useSession } from '../../app/useSession.jsx'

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

export function FinanceCard({ finance }) {
  const user = useSession()
  const current = finance || null
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [deposit, setDeposit] = useState('')
  const [origin, setOrigin] = useState('salario')
  const [lastDeposit, setLastDeposit] = useState(null)
  const [hidden, setHidden] = useState(readFinanceHidden)
  const progress = current?.goal ? Math.min(100, Math.round((current.saved / current.goal) * 100)) : 0
  const missing = current ? Math.max(0, current.goal - current.saved) : 0
  const pace = current ? financePace(current, user.intake?.answers || {}) : null

  useEffect(() => subscribeFinanceHidden(setHidden), [])

  function toggleHidden() {
    const next = !hidden
    setHidden(next)
    writeFinanceHidden(next)
  }

  async function addDeposit(event) {
    event.preventDefault()
    if (!current) return
    const amount = parseMoney(deposit)
    if (!amount) {
      setError('Digite quanto você guardou.')
      return
    }
    setBusy(true)
    setError('')
    const result = await saveFinance({
      goal: current.goal,
      saved: current.saved + amount,
      monthly: current.monthly,
      depositOrigin: origin,
      depositAmount: amount,
    })
    setBusy(false)
    if (!result.ok) {
      setError(result.error)
      return
    }
    setLastDeposit({ amount, origin })
    setDeposit('')
  }

  async function undoDeposit() {
    if (!current || !lastDeposit) return
    setBusy(true)
    setError('')
    const result = await saveFinance({
      goal: current.goal,
      saved: Math.max(0, current.saved - lastDeposit.amount),
      monthly: current.monthly,
      undoOrigin: lastDeposit.origin,
      undoAmount: lastDeposit.amount,
    })
    setBusy(false)
    if (!result.ok) {
      setError(result.error)
      return
    }
    setDeposit(String(lastDeposit.amount))
    setOrigin(lastDeposit.origin || 'salario')
    setLastDeposit(null)
  }

  return (
    <article className="dash-finance-card" id="reserva">
      <div className="dash-finance-head">
        <div className="dash-finance-title">
          <span className="dash-finance-piggy" aria-hidden="true">
            <IconCifrao />
          </span>
          <p className="eyebrow">Plano financeiro</p>
          <h2>Reserva</h2>
        </div>
        <div className="dash-finance-tools">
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
          {current ? (
            <Link className="btn ghost dash-finance-cta" to="/reserva">
              Abrir
              <IconChevron />
            </Link>
          ) : null}
        </div>
      </div>

      {current ? (
        <div className="dash-finance-summary">
          <div className="dash-finance-progress" style={{ '--finance-progress': `${progress}%` }}>
            <span />
          </div>
          <p className="dash-finance-percent">
            {progress}% · {showMoney(current.saved, hidden)} de {showMoney(current.goal, hidden)}
          </p>
          <dl className="dash-finance-stats">
            <div>
              <dt>Falta</dt>
              <dd>{showMoney(missing, hidden)}</dd>
            </div>
            <div>
              <dt>Por mês</dt>
              <dd>{current.monthly ? showMoney(current.monthly, hidden) : '—'}</dd>
            </div>
          </dl>
          {pace?.tight && pace.neededMonthly ? (
            <p className="reserva-pace is-tight">
              No ritmo atual a meta não cabe no prazo da mudança. Precisaria de cerca de{' '}
              {showMoney(pace.neededMonthly, hidden)}/mês.{' '}
              <Link to="/ajuda/renda">Juntar mais</Link>
            </p>
          ) : pace?.monthsNeeded != null && pace.monthsNeeded > 0 ? (
            <p className="reserva-pace">Cerca de {pace.monthsNeeded} {pace.monthsNeeded === 1 ? 'mês' : 'meses'} neste ritmo.</p>
          ) : null}
          <form className="dash-finance-deposit" onSubmit={addDeposit}>
            <label>
              Guardei este mês
              <input
                inputMode="numeric"
                value={deposit ? formatInput(deposit) : ''}
                onChange={(event) => setDeposit(String(parseMoney(event.target.value) || ''))}
                placeholder={current.monthly ? formatInput(current.monthly) : 'R$ 0'}
              />
            </label>
            <label className="dash-finance-origin">
              Origem
              <select value={origin} onChange={(event) => setOrigin(event.target.value)}>
                {DEPOSIT_ORIGINS.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.label}
                  </option>
                ))}
              </select>
            </label>
            <button type="submit" className="btn" disabled={busy || !parseMoney(deposit)}>
              Somar
            </button>
          </form>
          {lastDeposit ? (
            <p className="reserva-undo">
              Somou {showMoney(lastDeposit.amount, hidden)}.{' '}
              <button type="button" disabled={busy} onClick={undoDeposit}>
                Desfazer
              </button>
            </p>
          ) : null}
          {error ? <p className="dash-finance-error">{error}</p> : null}
        </div>
      ) : (
        <Link className="dash-finance-empty" to="/reserva">
          <span className="dash-finance-empty-copy">
            <strong>Definir reserva</strong>
            <span>Meta e quanto falta.</span>
          </span>
          <IconChevron />
        </Link>
      )}
    </article>
  )
}
