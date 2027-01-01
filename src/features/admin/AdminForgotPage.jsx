import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Logo } from '../../components/Logo'
import { ThemeToggle } from '../../components/ThemeToggle'
import { requestPasswordReset } from '../../lib/session'
import './admin.css'

export function AdminForgotPage() {
  const [error, setError] = useState('')
  const [sent, setSent] = useState(false)

  useEffect(() => {
    document.title = 'Recuperar senha do painel · Rumo'
  }, [])

  async function onSubmit(event) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const result = await requestPasswordReset(data.get('email'))
    setSent(result.ok)
    setError(result.ok ? '' : result.error)
  }

  return (
    <div className="admin-login">
      <header className="admin-login-top">
        <Logo />
        <ThemeToggle />
      </header>
      <main className="admin-login-card">
        <p className="eyebrow">Painel</p>
        <h1>Recuperar senha</h1>
        <p className="admin-login-lead">O link chega no e-mail da conta do painel.</p>
        {sent ? (
          <p>Se esse e-mail tiver conta, o link já foi enviado.</p>
        ) : (
          <form className="admin-login-form" onSubmit={onSubmit} noValidate>
            <label className="field">
              <span>E-mail</span>
              <input name="email" type="email" autoComplete="username" required />
            </label>
            {error ? (
              <p className="form-error" role="alert">
                {error}
              </p>
            ) : null}
            <button className="btn block" type="submit">
              Enviar link
            </button>
          </form>
        )}
        <p className="admin-login-links">
          <Link to="/admin/entrar">Voltar ao painel</Link>
        </p>
      </main>
    </div>
  )
}
