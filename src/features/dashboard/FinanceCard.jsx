import { useEffect, useRef, useState } from 'react'
import { IconChevron, IconCifrao } from '../../components/Icons'
import { saveFinance } from '../../lib/session'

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

export function FinanceCard({ finance, suggestion }) {
  const [open, setOpen] = useState(0)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const current = finance || null
  const progress = current?.goal ? Math.min(100, Math.round((current.saved / current.goal) * 100)) : 0
  const missing = current ? Math.max(0, current.goal - current.saved) : 0

  async function addMonth() {
    if (!current?.monthly) {
      setOpen((n) => n + 1)
      return
    }
    setBusy(true)
    setError('')
    const result = await saveFinance({
      goal: current.goal,
      saved: current.saved + current.monthly,
      monthly: current.monthly,
    })
    setBusy(false)
    if (!result.ok) setError(result.error)
  }

  return (
    <article className="dash-finance-card">
      <div className="dash-finance-head">
        <div className="dash-finance-title">
          <span className="dash-finance-piggy" aria-hidden="true">
            <IconCifrao />
          </span>
          <p className="eyebrow">Plano financeiro</p>
          <h2>Reserva</h2>
        </div>
        {current ? (
          <button type="button" className="btn ghost dash-finance-cta" onClick={() => setOpen((n) => n + 1)}>
            Ajustar
            <IconChevron />
          </button>
        ) : null}
      </div>

      {current ? (
        <div className="dash-finance-summary">
          <div className="dash-finance-progress" style={{ '--finance-progress': `${progress}%` }}>
            <span />
          </div>
          <p className="dash-finance-percent">
            {progress}% · {money.format(current.saved)} de {money.format(current.goal)}
          </p>
          <dl className="dash-finance-stats">
            <div>
              <dt>Falta</dt>
              <dd>{money.format(missing)}</dd>
            </div>
            <div>
              <dt>Por mês</dt>
              <dd>{current.monthly ? money.format(current.monthly) : '—'}</dd>
            </div>
          </dl>
          {current.monthly ? (
            <button type="button" className="dash-finance-add" disabled={busy} onClick={addMonth}>
              Somei o mês
            </button>
          ) : null}
          {error ? <p className="dash-finance-error">{error}</p> : null}
        </div>
      ) : (
        <button type="button" className="dash-finance-empty" onClick={() => setOpen((n) => n + 1)}>
          <span className="dash-finance-empty-copy">
            <strong>Bora criar um objetivo?</strong>
            <span>Defina a meta da reserva e acompanhe o quanto falta.</span>
          </span>
          <IconChevron />
        </button>
      )}

      {open ? (
        <FinanceDialog
          key={open}
          finance={current}
          suggestion={suggestion}
          onClose={() => setOpen(0)}
        />
      ) : null}
    </article>
  )
}

function FinanceDialog({ finance, suggestion, onClose }) {
  const ref = useRef(null)
  const closeRef = useRef(onClose)
  const seed = finance || suggestion || {}
  const [goal, setGoal] = useState(seed.goal ? String(seed.goal) : '')
  const [saved, setSaved] = useState(seed.saved != null ? String(seed.saved) : '0')
  const [monthly, setMonthly] = useState(seed.monthly ? String(seed.monthly) : '')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const usingSuggestion = !finance && Boolean(suggestion?.fromForm)

  useEffect(() => {
    closeRef.current = onClose
  }, [onClose])

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    dialog.showModal()
    function onCancel(event) {
      event.preventDefault()
      closeRef.current?.()
    }
    dialog.addEventListener('cancel', onCancel)
    return () => {
      dialog.removeEventListener('cancel', onCancel)
      if (dialog.open) dialog.close()
    }
  }, [])

  async function submit(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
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
    onClose()
  }

  return (
    <dialog
      className="finance-dialog"
      ref={ref}
      aria-labelledby="finance-dialog-title"
      onClick={(event) => {
        if (event.target === ref.current) closeRef.current?.()
      }}
    >
      <button type="button" className="finance-dialog-close" onClick={() => closeRef.current?.()} aria-label="Fechar">
        <svg viewBox="0 0 12 12" width="14" height="14" aria-hidden="true">
          <path d="M2 2l8 8M10 2 2 10" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      </button>
      <p className="eyebrow">Plano financeiro</p>
      <h2 id="finance-dialog-title">Meta da reserva</h2>
      <p className="finance-dialog-lead">
        {usingSuggestion
          ? suggestion.lead
          : finance
            ? 'Ajuste os valores da sua reserva.'
            : 'Quanto quer juntar, o que já tem e quanto cabe guardar por mês.'}
      </p>
      {usingSuggestion ? (
        <p className="finance-dialog-note">Valores sugeridos a partir das suas respostas. Pode mudar tudo.</p>
      ) : null}
      <form className="dash-finance-form" onSubmit={submit}>
        <label>
          Meta total
          <input
            inputMode="numeric"
            value={goal ? formatInput(goal) : ''}
            onChange={(event) => setGoal(String(parseMoney(event.target.value) || ''))}
            placeholder="R$ 0"
            required
            autoFocus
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
        <button type="submit" className="btn" disabled={busy}>
          {finance ? 'Salvar meta' : 'Usar esta meta'}
        </button>
      </form>
    </dialog>
  )
}
