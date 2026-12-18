import { useEffect, useState } from 'react'
import { NavLink } from 'react-router-dom'
import { isAdmin } from '../features/admin/data'
import { firstName } from '../lib/format'
import { logout } from '../lib/session'
import {
  IconBriefcase,
  IconChart,
  IconCheck,
  IconCifrao,
  IconCompass,
  IconFile,
  IconFlag,
  IconHome,
  IconPlan,
} from './Icons'
import { Logo } from './Logo'
import { ThemeToggle } from './ThemeToggle'

const baseLinks = [
  { to: '/plano', label: 'Plano', icon: IconHome, end: true },
  { to: '/reserva', label: 'Reserva', icon: IconCifrao },
  { to: '/acao', label: 'Ação', icon: IconPlan },
  { to: '/ajuda', label: 'Ajuda', icon: IconCompass },
  { to: '/paises', label: 'Destino', icon: IconFlag },
  { to: '/trabalho', label: 'Trabalho', icon: IconBriefcase },
  { to: '/checklist', label: 'Checklist pessoal', icon: IconCheck },
  { to: '/documentos', label: 'Documentos', icon: IconFile },
]

export function AppShell({ user, children }) {
  const [admin, setAdmin] = useState(false)
  const hasPlan = Boolean(user?.plan?.countryCode)
  const hasIntake = user?.intake?.status === 'done' && Boolean(user?.intake?.countryCode)
  const onboarding = !hasPlan && !hasIntake

  useEffect(() => {
    let live = true
    isAdmin(user.id).then((allowed) => {
      if (live) setAdmin(allowed)
    })
    return () => {
      live = false
    }
  }, [user.id])

  const links = admin ? [...baseLinks, { to: '/admin', label: 'Admin', icon: IconChart }] : baseLinks

  return (
    <div className={onboarding ? 'shell is-onboarding' : 'shell'}>
      <a className="skip" href="#conteudo">
        Ir para o conteúdo
      </a>
      {onboarding ? null : (
        <aside className="sidenav">
          <div className="side-brand">
            <Logo />
            <ThemeToggle />
          </div>
          <nav aria-label="Seções">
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
            <span>{firstName(user.name)}</span>
            <button type="button" onClick={logout}>
              Sair
            </button>
          </div>
        </aside>
      )}
      <div className="shell-main">
        <header className="topbar">
          <Logo />
          <div className="top-user">
            <span>{firstName(user.name)}</span>
            <button type="button" onClick={logout}>
              Sair
            </button>
            <ThemeToggle />
          </div>
        </header>
        <main className="content" id="conteudo">
          {children}
        </main>
        {onboarding ? null : (
          <nav className="tabbar" aria-label="Seções">
            {links.map((link) => {
              const Icon = link.icon
              return (
                <NavLink key={link.to} to={link.to} end={link.end}>
                  <Icon />
                  <span>{link.label}</span>
                </NavLink>
              )
            })}
          </nav>
        )}
      </div>
    </div>
  )
}
