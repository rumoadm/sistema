import { useEffect } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { useSession } from '../../app/useSession.jsx'
import { countryOf } from '../../data/countries'
import { cidadePtById } from '../../data/cidades-pt'
import { IconChevron } from '../../components/Icons'
import { topicOf } from './helpTopics'
import './help.css'

export function HelpTopicPage() {
  const { topic } = useParams()
  const user = useSession()
  const country = countryOf(user.plan?.countryCode || user.intake?.countryCode)
  const destinationCity = cidadePtById(user.plan?.destinationCityId)
  const help = topicOf(topic, country, destinationCity)

  useEffect(() => {
    document.title = help ? `${help.title} · Rumo` : 'Ajuda · Rumo'
  }, [help])

  if (!help) return <Navigate to="/ajuda" replace />

  return (
    <div className="page help">
      <p className="eyebrow">
        <Link to="/ajuda">Ajuda</Link>
        <span aria-hidden="true"> / </span>
        {country?.name || 'Plano'}
      </p>
      <header className="help-head">
        <h1>{help.title}</h1>
        <p className="lead">{help.lead}</p>
        <Link className="btn ghost" to="/ajuda">
          Voltar à ajuda
          <IconChevron />
        </Link>
      </header>

      {help.sections?.map((section) => (
        <section key={section.title} className="help-section">
          <h2>{section.title}</h2>
          {section.paragraphs?.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </section>
      ))}

      {help.actions?.length ? (
        <section className="help-section">
          <h2>Checklist</h2>
          <ol className="help-actions">
            {help.actions.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ol>
        </section>
      ) : null}

      {help.links?.length ? (
        <section className="help-section">
          <h2>Links úteis</h2>
          <ul className="help-links">
            {help.links.map((link) => (
              <li key={link.url}>
                {link.internal ? (
                  <Link to={link.url}>{link.label}</Link>
                ) : (
                  <a href={link.url} target="_blank" rel="noopener noreferrer">
                    {link.label}
                  </a>
                )}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  )
}
