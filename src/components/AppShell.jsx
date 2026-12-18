import { useEffect, useState } from 'react'
import { NavLink } from 'react-router-dom'
import { useAccessGate } from '../app/useAccessGate'
import { isAdmin } from '../features/admin/data'
import { shouldGateUser } from '../lib/accessGate'
import { firstName } from '../lib/format'
import { logout } from '../lib/session'
import { AccessToggle } from './AccessToggle'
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
import { TrialGateDialog } from './TrialGateDialog'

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
  const [trialOpen, setTrialOpen] = useState(false)
  const accessMode = useAccessGate()
  const hasPlan = Boolean(user?.plan?.countryCode)
  const hasIntake = user?.intake?.status === 'done' && Boolean(user?.intake?.countryCode)
  const onboarding = !hasPlan && !hasIntake
  const gateOn = accessMode === 'locked' && shouldGateUser(user)

  useEffect(() => {
    let live = true
    isAdmin(user.id).then((allowed) => {
      if (live) setAdmin(allowed)
    })
    return () => {
      live = false
    }
  }, [user.id])

  useEffect(() => {
    if (accessMode === 'paid') setTrialOpen(false)
  }, [accessMode])

  const links = admin ? [...baseLinks, { to: '/admin', label: 'Admin', icon: IconChart }] : baseLinks

  function blockIfLocked(event) {
    if (!gateOn) return false
    const target = event.target
    if (!(target instanceof Element)) return false
    if (target.closest('[data-access-exempt="true"]')) return false
    const hit = target.closest('a, button, [role="button"], input, select, textarea, summary')
    if (!hit) return false
    event.preventDefault()
    event.stopPropagation()
    setTrialOpen(true)
    return true
  }

  function onNavClick(event) {
    blockIfLocked(event)
  }

  function onContentClick(event) {
    blockIfLocked(event)
  }

  return (
    <div className={onboarding ? 'shell is-onboarding' : 'shell'}>
      <a className="skip" href="#conteudo">
        Ir para o conteúdo
      </a>
      {onboarding ? null : (
        <aside className="sidenav">
          <div className="side-brand">
            <Logo />
            <div className="side-toggles" data-access-exempt="true">
              <AccessToggle />
              <ThemeToggle />
            </div>
          </div>
          <nav aria-label="Seções" onClickCapture={onNavClick}>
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
          <div className="side-user" data-access-exempt="true">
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
          <div className="top-user" data-access-exempt="true">
            <span>{firstName(user.name)}</span>
            <button type="button" onClick={logout}>
              Sair
            </button>
            <AccessToggle />
            <ThemeToggle />
          </div>
        </header>
        <main className="content" id="conteudo" onClickCapture={onContentClick}>
          {children}
        </main>
        {onboarding ? null : (
          <nav className="tabbar" aria-label="Seções" onClickCapture={onNavClick}>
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
      <TrialGateDialog open={trialOpen} onClose={() => setTrialOpen(false)} />
    </div>
  )
}
