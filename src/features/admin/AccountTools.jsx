import { useState } from 'react'
import { httpsCallable } from 'firebase/functions'
import { functions } from '../../lib/firebase'
import { requestPasswordReset } from '../../lib/session'

export function AccountTools({ uid, email, onEmail }) {
  return (
    <section className="admin-section" aria-labelledby="conta">
      <h2 id="conta">Conta</h2>
      <ResetPassword email={email} />
      <ChangeEmail uid={uid} email={email} onEmail={onEmail} />
    </section>
  )
}

function ResetPassword({ email }) {
  const [state, setState] = useState('idle')
  const [message, setMessage] = useState('')

  async function send() {
    setState('busy')
    const result = await requestPasswordReset(email)
    if (result.ok) {
      setState('sent')
      setMessage(`Link enviado para ${email}.`)
      return
    }
    setState('error')
    setMessage(result.error)
  }

  return (
    <div className="panel">
      <h3>Redefinir senha</h3>
      <p className="stat-def">O link vai para o e-mail da pessoa. A senha nova ela escolhe.</p>
      {state === 'sent' ? <p className="coverage">{message}</p> : null}
      {state === 'error' ? <p className="form-error">{message}</p> : null}
      {state === 'sent' ? null : (
        <button type="button" className="btn" disabled={state === 'busy' || !email} onClick={send}>
          {state === 'busy' ? 'Enviando…' : 'Enviar link de redefinir senha'}
        </button>
      )}
    </div>
  )
}

function ChangeEmail({ uid, email, onEmail }) {
  const [value, setValue] = useState('')
  const [state, setState] = useState('idle')
  const [message, setMessage] = useState('')

  async function save(event) {
    event.preventDefault()
    const next = value.trim().toLowerCase()
    if (!/^\S+@\S+\.\S+$/.test(next)) {
      setState('error')
      setMessage('Confira o e-mail digitado.')
      return
    }
    setState('busy')
    try {
      const call = httpsCallable(functions, 'adminUpdateEmail')
      const result = await call({ uid, email: next })
      const saved = result.data?.email || next
      setState('done')
      setMessage(`E-mail trocado para ${saved}.`)
      setValue('')
      onEmail?.(saved)
    } catch (error) {
      setState('error')
      setMessage(emailError(error))
    }
  }

  return (
    <form className="panel" onSubmit={save}>
      <h3>Trocar e-mail</h3>
      <p className="stat-def">Hoje o acesso é {email || 'sem e-mail'}.</p>
      <label className="field">
        <span>Novo e-mail</span>
        <input
          type="email"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          autoComplete="off"
          required
        />
      </label>
      {state === 'done' ? <p className="coverage">{message}</p> : null}
      {state === 'error' ? <p className="form-error">{message}</p> : null}
      <button className="btn" type="submit" disabled={state === 'busy' || !uid}>
        {state === 'busy' ? 'Salvando…' : 'Trocar e-mail'}
      </button>
    </form>
  )
}

function emailError(error) {
  const code = String(error?.code || '')
  const message = String(error?.message || '')
  if (code.includes('already-exists') || /already/i.test(message)) return 'Este e-mail já tem conta.'
  if (code.includes('invalid-argument')) return 'Confira o e-mail digitado.'
  if (code.includes('permission-denied') || code.includes('unauthenticated')) return 'Esta conta não pode trocar e-mail.'
  if (code.includes('not-found') || code.includes('unavailable') || code.includes('internal')) {
    return 'Não foi possível trocar o e-mail agora.'
  }
  return message.replace(/^Firebase:\s*/i, '').replace(/\s*\(.*\)$/, '') || 'Não foi possível trocar o e-mail agora.'
}
