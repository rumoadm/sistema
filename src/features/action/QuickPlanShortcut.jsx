import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { countryOf } from '../../data/countries'
import { QUICK_PLAN_ON, startQuickPlan } from './quickPlan'
import './quickPlan.css'

export function QuickPlanShortcut({ user, countryCode = 'PT' }) {
  const navigate = useNavigate()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const country = countryOf(countryCode)
  const hasPlan = Boolean(user?.plan?.countryCode) || user?.intake?.status === 'done'

  if (!QUICK_PLAN_ON || !user || !country || hasPlan) return null

  async function start() {
    setBusy(true)
    setError('')
    try {
      const result = await startQuickPlan(user, country)
      if (!result.ok) {
        setError(result.error || 'Não foi possível montar o plano rápido.')
        return
      }
      navigate('/plano')
    } catch (err) {
      setError(err?.message || 'Não foi possível montar o plano rápido.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <aside className="quick-plan">
      <p className="quick-plan-tag">Só neste computador</p>
      <h2>Formulário rápido</h2>
      <p>
        Monta um plano de {country.name} com respostas prontas, para chegar no teste grátis sem
        preencher todas as perguntas.
      </p>
      {error ? <p className="quick-plan-error">{error}</p> : null}
      <button type="button" className="btn" disabled={busy} onClick={start}>
        {busy ? 'Montando o plano…' : 'Montar plano rápido'}
      </button>
    </aside>
  )
}
