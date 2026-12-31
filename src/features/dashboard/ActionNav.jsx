import { Link } from 'react-router-dom'
import { IconChevron } from '../../components/Icons'

const ACTION_TRAIL = [{ to: '/acao', label: 'Plano de ação' }]

export function ActionNav({ trail = ACTION_TRAIL, current, onBack, backTo = '/acao' }) {
  return (
    <nav className="acao-nav" aria-label="Navegação do plano de ação">
      <p className="acao-nav-path">
        {trail.map((item) => (
          <span key={item.to} className="acao-nav-step">
            <Link to={item.to}>{item.label}</Link>
            <IconChevron />
          </span>
        ))}
        <span>{current}</span>
      </p>
      {onBack ? (
        <button type="button" className="acao-nav-back" onClick={onBack}>
          Voltar
        </button>
      ) : (
        <Link className="acao-nav-back" to={backTo}>
          Voltar
        </Link>
      )}
    </nav>
  )
}
