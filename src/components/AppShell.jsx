import { useEffect, useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { useAccessGate } from '../app/useAccessGate'
import { useBilling } from '../app/useBilling'
import { isAdmin } from '../features/admin/data'
import { shouldGateUser } from '../lib/accessGate'
import { BILLING_ON, refreshBilling } from '../lib/billing'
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
  IconMore,
  IconPlan,
} from './Icons'
import { Logo } from './Logo'
import { ThemeToggle } from './ThemeToggle'
import { TrialGateDialog } from './TrialGateDialog'

const baseLinks = [
  { to: '/plano', label: 'Resumo', icon: IconHome, end: true },
  { to: '/acao', label: 'Plano de ação', icon: IconPlan },
  { to: '/reserva', label: 'Reserva', icon: IconCifrao },
  { to: '/ajuda', label: 'Ajuda', icon: IconCompass },
  { to: '/paises', label: 'Destino', icon: IconFlag },
  { to: '/trabalho', label: 'Trabalho', icon: IconBriefcase },
  { to: '/checklist', label: 'Minha lista', icon: IconCheck },
  { to: '/documentos', label: 'Documentos', icon: IconFile },
]

const tabLinks = [
  { to: '/plano', label: 'Resumo', icon: IconHome, end: true },
  { to: '/acao', label: 'Plano de ação', icon: IconPlan },
  { to: '/reserva', label: 'Reserva', icon: IconCifrao },
  { to: '/paises', label: 'Destino', icon: IconFlag },
]

const moreLinks = [
  { to: '/ajuda', label: 'Ajuda', icon: IconCompass },
  { to: '/trabalho', label: 'Trabalho', icon: IconBriefcase },
  { to: '/checklist', label: 'Minha lista', icon: IconCheck },
  { to: '/documentos', label: 'Documentos', icon: IconFile },
]

function isMorePath(pathname) {
  return moreLinks.some((link) => pathname === link.to || pathname.startsWith(`${link.to}/`))
    || pathname === '/admin'
    || pathname.startsWith('/admin/')
    || pathname === '/creditos-fotos'
}

function navClass(to, pathname) {
  return ({ isActive }) => {
    if (isActive) return 'active'
    if (to === '/acao' && (pathname === '/pet' || pathname.startsWith('/pet/'))) return 'active'
    return undefined
  }
}

export function AppShell({ user, children }) {
  const [admin, setAdmin] = useState(false)
  const [adminReady, setAdminReady] = useState(false)
  const [trialOpen, setTrialOpen] = useState(false)
  const [moreOpen, setMoreOpen] = useState(false)
  const accessMode = useAccessGate()
  const billing = useBilling(user.id)
  const location = useLocation()
  const hasPlan = Boolean(user?.plan?.countryCode)
  const hasIntake = user?.intake?.status === 'done' && Boolean(user?.intake?.countryCode)
  const onboarding = !hasPlan && !hasIntake
  const testUnlock = import.meta.env.DEV
  const entitled = admin || billing.record?.status === 'authorized' || (testUnlock && accessMode === 'paid')
  const gateOn = BILLING_ON
    ? adminReady && billing.ready && shouldGateUser(user) && !entitled
    : accessMode === 'locked' && shouldGateUser(user)
  const moreActive = isMorePath(location.pathname)

  useEffect(() => {
    let live = true
    isAdmin(user.id).then((allowed) => {
      if (!live) return
      setAdmin(allowed)
      setAdminReady(true)
    })
    return () => {
      live = false
    }
  }, [user.id])

  useEffect(() => {
    if (BILLING_ON ? entitled : accessMode === 'paid') setTrialOpen(false)
  }, [accessMode, entitled])

  useEffect(() => {
    if (!BILLING_ON) return undefined
    const params = new URLSearchParams(location.search)
    if (params.get('assinatura') !== 'retorno') return undefined
    refreshBilling().catch(() => {})
    return undefined
  }, [location.search])

  useEffect(() => {
    setMoreOpen(false)
  }, [location.pathname])

  useEffect(() => {
    if (!moreOpen) return undefined
    function onKey(event) {
      if (event.key === 'Escape') setMoreOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [moreOpen])

  const links = admin ? [...baseLinks, { to: '/admin', label: 'Admin', icon: IconChart }] : baseLinks
  const sheetLinks = admin ? [...moreLinks, { to: '/admin', label: 'Admin', icon: IconChart }] : moreLinks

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
              {BILLING_ON && !testUnlock ? null : <AccessToggle />}
              <ThemeToggle />
            </div>
          </div>
          <nav aria-label="Seções" onClickCapture={onNavClick}>
            {links.map((link) => {
              const Icon = link.icon
              return (
                <NavLink key={link.to} to={link.to} end={link.end} className={navClass(link.to, location.pathname)}>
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
            {BILLING_ON && !testUnlock ? null : <AccessToggle />}
            <ThemeToggle />
          </div>
        </header>
        <main className="content" id="conteudo" onClickCapture={onContentClick}>
          {children}
        </main>
        {onboarding ? null : (
          <nav className="tabbar" aria-label="Seções" onClickCapture={onNavClick}>
            {tabLinks.map((link) => {
              const Icon = link.icon
              return (
                <NavLink key={link.to} to={link.to} end={link.end} className={navClass(link.to, location.pathname)}>
                  <Icon />
                  <span>{link.label}</span>
                </NavLink>
              )
            })}
            <button
              type="button"
              className={moreActive || moreOpen ? 'tabbar-more is-on' : 'tabbar-more'}
              aria-expanded={moreOpen}
              aria-controls="mais-secoes"
              onClick={() => setMoreOpen((open) => !open)}
            >
              <IconMore />
              <span>Mais</span>
            </button>
          </nav>
        )}
      </div>
      {moreOpen ? (
        <div className="more-sheet-layer">
          <button
            type="button"
            className="more-sheet-backdrop"
            data-access-exempt="true"
            aria-label="Fechar mais seções"
            onClick={() => setMoreOpen(false)}
          />
          <div
            className="more-sheet"
            id="mais-secoes"
            role="dialog"
            aria-modal="true"
            aria-label="Mais seções"
            onClickCapture={onNavClick}
          >
            <p className="more-sheet-title">Mais</p>
            <nav aria-label="Outras seções">
              {sheetLinks.map((link) => {
                const Icon = link.icon
                return (
                  <NavLink key={link.to} to={link.to} onClick={() => setMoreOpen(false)}>
                    <Icon />
                    {link.label}
                  </NavLink>
                )
              })}
            </nav>
          </div>
        </div>
      ) : null}
      <TrialGateDialog open={trialOpen} email={user.email} onClose={() => setTrialOpen(false)} />
    </div>
  )
}
