import { useEffect, useRef, useState } from 'react'
import { isMoveDate } from '../action/plan'
import { saveFlightDate } from '../../lib/session'

function maskDate(value) {
  const digits = String(value || '')
    .replace(/\D/g, '')
    .slice(0, 8)
  if (digits.length <= 2) return digits
  if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`
}

function isoToBr(iso) {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return ''
  const [year, month, day] = iso.split('-')
  return `${day}/${month}/${year}`
}

function parseMove(text, now) {
  if (text.length < 10) return { iso: '', hint: '' }
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(text)
  if (!match) return { iso: '', hint: '' }
  const day = Number(match[1])
  const month = Number(match[2])
  const year = Number(match[3])
  const iso = `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
  if (!isMoveDate(iso, now)) return { iso: '', hint: 'Escolha uma data de hoje até 10 anos.' }
  return { iso, hint: '' }
}

function DateFields({ moveDate, compact, className }) {
  const nowRef = useRef(new Date())
  const [text, setText] = useState(() => isoToBr(moveDate))
  const [hint, setHint] = useState('')
  const [busy, setBusy] = useState(false)
  const [ok, setOk] = useState(false)
  const sent = useRef(moveDate || '')

  useEffect(() => {
    if ((moveDate || '') === sent.current) return
    sent.current = moveDate || ''
    setText(isoToBr(moveDate))
    setHint('')
    setOk(false)
  }, [moveDate])

  async function submit(event) {
    event.preventDefault()
    const parsed = parseMove(text, nowRef.current)
    setHint(parsed.hint)
    if (!parsed.iso) {
      if (!parsed.hint) setHint('Informe a data da ida.')
      return
    }
    setBusy(true)
    setOk(false)
    const result = await saveFlightDate(parsed.iso)
    setBusy(false)
    if (!result.ok) {
      setHint(result.error)
      return
    }
    sent.current = parsed.iso
    setOk(true)
  }

  return (
    <form className={['flight-date-form', compact ? 'is-compact' : '', className].filter(Boolean).join(' ')} onSubmit={submit}>
      <label>
        <span>{moveDate ? 'Alterar data da ida' : 'Data da ida'}</span>
        <input
          inputMode="numeric"
          placeholder="dd/mm/aaaa"
          value={text}
          onChange={(event) => {
            setOk(false)
            setText(maskDate(event.target.value))
          }}
        />
      </label>
      <button type="submit" className="btn" disabled={busy}>
        {moveDate ? 'Atualizar' : 'Salvar data'}
      </button>
      {hint ? <p className="flight-date-error">{hint}</p> : null}
      {ok ? <p className="flight-date-ok">Data salva. A contagem regressiva foi atualizada.</p> : null}
    </form>
  )
}

/** Pergunta sim/não; só mostra a data depois do sim. */
export function FlightTicketPrompt({
  ticket = '',
  moveDate = '',
  className = '',
  compact = false,
  hideAsk = false,
}) {
  const alreadyBought = ticket === 'sim'
  const [bought, setBought] = useState(alreadyBought ? 'sim' : '')

  useEffect(() => {
    if (ticket === 'sim') setBought('sim')
  }, [ticket])

  return (
    <div className={['flight-ticket-prompt', className].filter(Boolean).join(' ')}>
      {hideAsk ? null : <p className="flight-ticket-ask">Já comprou a passagem?</p>}
      <div className="flight-ticket-choices" role="group" aria-label="Já comprou a passagem?">
        <button
          type="button"
          className={bought === 'sim' ? 'flight-ticket-choice on' : 'flight-ticket-choice'}
          aria-pressed={bought === 'sim'}
          onClick={() => setBought('sim')}
        >
          Sim
        </button>
        <button
          type="button"
          className={bought === 'nao' ? 'flight-ticket-choice on' : 'flight-ticket-choice'}
          aria-pressed={bought === 'nao'}
          onClick={() => setBought('nao')}
        >
          Não
        </button>
      </div>
      {bought === 'sim' ? (
        <DateFields moveDate={ticket === 'sim' ? moveDate : ''} compact={compact} />
      ) : null}
      {bought === 'nao' ? (
        <p className="flight-ticket-later">Quando comprar, volte aqui e informe a data da ida.</p>
      ) : null}
    </div>
  )
}

export function FlightDateForm(props) {
  return <DateFields {...props} />
}
