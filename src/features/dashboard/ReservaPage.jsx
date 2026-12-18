import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useSession } from '../../app/useSession.jsx'
import { countryOf } from '../../data/countries'
import { IconCifrao, IconChevron } from '../../components/Icons'
import { financeSuggestion } from '../action/plan'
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

export function ReservaPage() {
  const user = useSession()
  const country = countryOf(user.plan?.countryCode || user.intake?.countryCode)
  const finance = user.finance || null
  const suggestion = financeSuggestion(user.intake?.answers || {})
  const seed = finance || suggestion || {}
  const [goal, setGoal] = useState(seed.goal ? String(seed.goal) : '')
  const [saved, setSaved] = useState(seed.saved != null ? String(seed.saved) : '0')
  const [monthly, setMonthly] = useState(seed.monthly ? String(seed.monthly) : '')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [addError, setAddError] = useState('')
  const [savedOk, setSavedOk] = useState(false)
  const [deposit, setDeposit] = useState(finance?.monthly ? String(finance.monthly) : '')
  const usingSuggestion = !finance && Boolean(suggestion?.fromForm)
  const progress = finance?.goal ? Math.min(100, Math.round((finance.saved / finance.goal) * 100)) : 0
  const missing = finance ? Math.max(0, finance.goal - finance.saved) : 0

  useEffect(() => {
    document.title = 'Reserva · Rumo'
  }, [])

  useEffect(() => {
    if (!user.finance) return
    setGoal(String(user.finance.goal || ''))
    setSaved(String(user.finance.saved != null ? user.finance.saved : '0'))
    setMonthly(String(user.finance.monthly || ''))
    setDeposit(user.finance.monthly ? String(user.finance.monthly) : '')
  }, [user.finance])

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
    })
    setBusy(false)
    if (!result.ok) {
      setAddError(result.error)
      return
    }
    setDeposit(finance.monthly ? String(finance.monthly) : '')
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
        <div>
          <h1>Reserva</h1>
          <p className="lead">Meta, o que já tem e quanto guardar por mês.</p>
        </div>
      </header>

      {finance ? (
        <section className="dash-finance-card reserva-summary" aria-label="Progresso da reserva">
          <div className="dash-finance-progress" style={{ '--finance-progress': `${progress}%` }}>
            <span />
          </div>
          <p className="dash-finance-percent">
            {progress}% · {money.format(finance.saved)} de {money.format(finance.goal)}
          </p>
          <dl className="dash-finance-stats">
            <div>
              <dt>Falta</dt>
              <dd>{money.format(missing)}</dd>
            </div>
            <div>
              <dt>Por mês</dt>
              <dd>{finance.monthly ? money.format(finance.monthly) : '—'}</dd>
            </div>
          </dl>
          <form className="reserva-deposit" onSubmit={addDeposit}>
            <label>
              Guardei este mês
              <input
                inputMode="numeric"
                value={deposit ? formatInput(deposit) : ''}
                onChange={(event) => setDeposit(String(parseMoney(event.target.value) || ''))}
                placeholder="R$ 0"
              />
            </label>
            <div className="reserva-deposit-actions">
              <button type="submit" className="btn" disabled={busy}>
                Somar à reserva
              </button>
            </div>
            {addError ? <p className="dash-finance-error">{addError}</p> : null}
          </form>
        </section>
      ) : null}

      <section className="dash-finance-card reserva-form-card">
        <h2>{finance ? 'Ajustar meta' : 'Definir meta'}</h2>
        {usingSuggestion ? (
          <p className="finance-dialog-note">Sugestão a partir do formulário. Pode mudar.</p>
        ) : (
          <p className="lead">{finance ? 'Atualize os valores quando quiser.' : 'Quanto quer juntar e o ritmo mensal.'}</p>
        )}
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
          {savedOk ? <p className="reserva-ok">Meta salva.</p> : null}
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
