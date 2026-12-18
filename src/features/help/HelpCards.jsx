import { Link } from 'react-router-dom'
import {
  IconBriefcase,
  IconChart,
  IconChevron,
  IconCifrao,
  IconCompass,
  IconFile,
  IconFlag,
  IconPlane,
} from '../../components/Icons'
import { helpCards } from './helpTopics'

const icons = {
  trabalho: IconBriefcase,
  reserva: IconCifrao,
  renda: IconChart,
  documentos: IconFile,
  cidade: IconFlag,
  passagens: IconPlane,
}

export function HelpCards({ country, className = '' }) {
  const cards = helpCards(country)
  return (
    <ul className={['help-cards', className].filter(Boolean).join(' ')}>
      {cards.map((card) => {
        const Icon = icons[card.id] || IconCompass
        return (
          <li key={card.id}>
            <Link className="help-card" to={card.to}>
              <span className="help-card-icon" aria-hidden="true">
                <Icon />
              </span>
              <span className="help-card-copy">
                <h2>{card.title}</h2>
                <p>{card.text}</p>
              </span>
              <span className="help-card-go" aria-hidden="true">
                <IconChevron />
              </span>
            </Link>
          </li>
        )
      })}
    </ul>
  )
}
