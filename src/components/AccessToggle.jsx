import { useAccessGate } from '../app/useAccessGate'
import { toggleAccessMode } from '../lib/accessGate'

/** Toggle de teste: bloqueado ↔ pago (como o de tema claro/escuro). */
export function AccessToggle() {
  const locked = useAccessGate() === 'locked'

  return (
    <button
      type="button"
      className="theme-toggle access-toggle"
      data-access-exempt="true"
      onClick={toggleAccessMode}
      aria-pressed={locked}
      aria-label={locked ? 'Simular acesso pago' : 'Simular acesso bloqueado'}
      title={locked ? 'Modo bloqueado · clique para liberar' : 'Modo pago · clique para bloquear'}
    >
      {locked ? <IconLock /> : <IconUnlock />}
    </button>
  )
}

function IconLock() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <rect x="5" y="11" width="14" height="10" rx="2" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3" strokeLinecap="round" />
    </svg>
  )
}

function IconUnlock() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <rect x="5" y="11" width="14" height="10" rx="2" />
      <path d="M8 11V8a4 4 0 0 1 7.5-1.9" strokeLinecap="round" />
    </svg>
  )
}
