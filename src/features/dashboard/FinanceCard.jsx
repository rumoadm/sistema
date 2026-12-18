import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { IconChevron, IconCifrao, IconEye, IconEyeOff } from '../../components/Icons'
import { saveFinance } from '../../lib/session'

const HIDE_KEY = 'rumo.finance.hide'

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

function readHidden() {
  try {
    return localStorage.getItem(HIDE_KEY) === '1'
  } catch {
    return false
  }
}

function showMoney(value, hidden) {
  if (hidden) return 'R$ ••••'
  return money.format(value)
}

export function FinanceCard({ finance }) {
  const current = finance || null
  const monthlyDefault = current?.monthly ? String(current.monthly) : ''
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [deposit, setDeposit] = useState(monthlyDefault)
  const [hidden, setHidden] = useState(readHidden)
  const progress = current?.goal ? Math.min(100, Math.round((current.saved / current.goal) * 100)) : 0
  const missing = current ? Math.max(0, current.goal - current.saved) : 0

  useEffect(() => {
    setDeposit(current?.monthly ? String(current.monthly) : '')
  }, [current?.monthly])

  useEffect(() => {
    try {
      localStorage.setItem(HIDE_KEY, hidden ? '1' : '0')
    } catch {
      /* ignore */
    }
  }, [hidden])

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
    })
    setBusy(false)
    if (!result.ok) {
      setError(result.error)
      return
    }
    setDeposit(current.monthly ? String(current.monthly) : '')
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
          {current ? (
            <button
              type="button"
              className="dash-finance-eye"
              onClick={() => setHidden((value) => !value)}
              aria-pressed={hidden}
              aria-label={hidden ? 'Mostrar valores' : 'Ocultar valores'}
              title={hidden ? 'Mostrar valores' : 'Ocultar valores'}
            >
              {hidden ? <IconEyeOff /> : <IconEye />}
            </button>
          ) : null}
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
          <form className="dash-finance-deposit" onSubmit={addDeposit}>
            <label>
              Guardei este mês
              <input
                inputMode="numeric"
                value={deposit ? formatInput(deposit) : ''}
                onChange={(event) => setDeposit(String(parseMoney(event.target.value) || ''))}
                placeholder="R$ 0"
              />
            </label>
            <button type="submit" className="btn" disabled={busy}>
              Somar
            </button>
          </form>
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
