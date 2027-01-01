import { useEffect, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useSessionState } from '../../app/useSession.jsx'
import { Logo } from '../../components/Logo'
import { ThemeToggle } from '../../components/ThemeToggle'
import { auth } from '../../lib/firebase'
import { login, logout } from '../../lib/session'
import { isAdmin } from './data'
import './admin.css'

export function AdminLoginPage() {
  const { user, ready } = useSessionState()
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [access, setAccess] = useState({ uid: null, allowed: false })

  useEffect(() => {
    document.title = 'Entrar no painel · Rumo'
  }, [])

  useEffect(() => {
    if (!user) return
    let live = true
    isAdmin(user.id).then((allowed) => {
      if (live) setAccess({ uid: user.id, allowed })
    })
    return () => {
      live = false
    }
  }, [user])

  async function onSubmit(event) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    setBusy(true)
    setError('')
    const result = await login({
      email: data.get('email'),
      password: data.get('password'),
    })
    if (!result.ok) {
      setBusy(false)
      setError(result.error)
      return
    }
    const allowed = await isAdmin(auth.currentUser?.uid)
    if (!allowed) {
      await logout()
      setBusy(false)
      setError('Esta conta não abre o painel.')
      return
    }
    navigate('/admin', { replace: true })
  }

  if (!ready) return <p className="page">Abrindo o painel…</p>
  if (user && access.uid !== user.id) return <p className="page">Conferindo o acesso…</p>
  if (user && access.allowed) return <Navigate to="/admin" replace />

  return (
    <div className="admin-login">
      <header className="admin-login-top">
        <Logo />
        <ThemeToggle />
      </header>
      <main className="admin-login-card">
        <p className="eyebrow">Painel</p>
        <h1>Métricas do Rumo</h1>
        <p className="admin-login-lead">Entre com a conta do painel.</p>
        {user ? (
          <div className="admin-login-form">
            <p className="form-error" role="alert">
              Esta conta não abre o painel.
            </p>
            <button className="btn block" type="button" onClick={logout}>
              Sair e entrar com outra conta
            </button>
          </div>
        ) : (
          <form className="admin-login-form" onSubmit={onSubmit} noValidate>
            <label className="field">
              <span>E-mail</span>
              <input name="email" type="email" autoComplete="username" required />
            </label>
            <label className="field">
              <span>Senha</span>
              <input name="password" type="password" autoComplete="current-password" required minLength={8} />
            </label>
            {error ? (
              <p className="form-error" role="alert">
                {error}
              </p>
            ) : null}
            <button className="btn block" type="submit" disabled={busy}>
              {busy ? 'Entrando…' : 'Entrar no painel'}
            </button>
          </form>
        )}
        <p className="admin-login-links">
          <Link to="/admin/recuperar-senha">Esqueci a senha</Link>
        </p>
      </main>
    </div>
  )
}
