import { useEffect, useState } from 'react'
import { Link, Navigate, NavLink, Outlet } from 'react-router-dom'
import { useSessionState } from '../../app/useSession.jsx'
import { IconCard, IconChart, IconCheck, IconGear, IconUsers } from '../../components/Icons'
import { Logo } from '../../components/Logo'
import { ThemeToggle } from '../../components/ThemeToggle'
import { firstName } from '../../lib/format'
import { logout } from '../../lib/session'
import { isAdmin } from './data'
import './admin.css'

const links = [
  { to: '/admin', label: 'Métricas', short: 'Métricas', icon: IconChart, end: true },
  { to: '/admin/pessoas', label: 'Pessoas', short: 'Pessoas', icon: IconUsers },
  { to: '/admin/formularios', label: 'Formulários', short: 'Formulário', icon: IconCheck },
  { to: '/admin/assinaturas', label: 'Assinaturas e receita', short: 'Receita', icon: IconCard },
  { to: '/admin/contas', label: 'Contas', short: 'Contas', icon: IconGear },
]

export function AdminGate() {
  const { user, ready } = useSessionState()
  const [access, setAccess] = useState({ uid: null, allowed: false })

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

  useEffect(() => {
    const previous = document.title
    document.title = 'Admin · Rumo'
    return () => {
      document.title = previous
    }
  }, [])

  if (!ready) return <p className="page">Abrindo o painel…</p>
  if (!user) return <Navigate to="/admin/entrar" replace />
  if (access.uid !== user.id) return <p className="page">Conferindo o acesso…</p>
  if (!access.allowed) {
    return (
      <div className="page admin-denied">
        <Logo />
        <h1>Área restrita</h1>
        <p>Esta conta não abre o painel.</p>
        <button className="btn" type="button" onClick={logout}>
          Sair
        </button>
        <Link to="/admin/entrar">Entrar no painel</Link>
      </div>
    )
  }

  return (
    <div className="shell admin">
      <a className="skip" href="#conteudo">
        Ir para o conteúdo
      </a>
      <aside className="sidenav">
        <div className="side-brand">
          <Logo />
          <ThemeToggle />
        </div>
        <p className="admin-badge">Painel administrativo</p>
        <nav aria-label="Seções do painel">
          {links.map((link) => {
            const Icon = link.icon
            return (
              <NavLink key={link.to} to={link.to} end={link.end}>
                <Icon />
                {link.label}
              </NavLink>
            )
          })}
        </nav>
        <div className="side-user">
          <span>{firstName(user.name) || 'Admin'}</span>
          <button type="button" onClick={logout}>
            Sair
          </button>
        </div>
      </aside>
      <div className="shell-main">
        <header className="topbar">
          <Logo />
          <span className="admin-badge">Admin</span>
          <div className="top-user">
            <button type="button" onClick={logout}>
              Sair
            </button>
            <ThemeToggle />
          </div>
        </header>
        <main className="content admin-content" id="conteudo">
          <Outlet />
        </main>
        <nav className="tabbar" aria-label="Seções do painel">
          {links.map((link) => {
            const Icon = link.icon
            return (
              <NavLink key={link.to} to={link.to} end={link.end}>
                <Icon />
                {link.short}
              </NavLink>
            )
          })}
        </nav>
      </div>
    </div>
  )
}
