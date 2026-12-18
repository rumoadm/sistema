import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useSession } from '../../app/useSession.jsx'
import { countryOf } from '../../data/countries'
import { cidadePtById } from '../../data/cidades-pt'
import { IconBriefcase, IconChevron } from '../../components/Icons'
import { workHelp } from './workHelp'
import './work.css'

export function WorkPage() {
  const user = useSession()
  const country = countryOf(user.plan?.countryCode || user.intake?.countryCode)
  const answers = user.intake?.answers || {}
  const destinationCity = cidadePtById(user.plan?.destinationCityId)
  const help = country ? workHelp(answers, country, destinationCity) : null

  useEffect(() => {
    document.title = 'Trabalho · Rumo'
  }, [])

  if (!country) {
    return (
      <div className="page work">
        <h1>Ajuda com trabalho</h1>
        <p className="lead">Escolha um destino para personalizar a ajuda com a sua rota.</p>
        <Link className="btn" to="/paises">
          Ver destinos
        </Link>
      </div>
    )
  }

  return (
    <div className="page work">
      <p className="eyebrow">
        Meu plano <span aria-hidden="true">/</span> {country.name}
      </p>
      <header className="work-head">
        <div>
          <span className="work-badge" aria-hidden="true">
            <IconBriefcase />
          </span>
          <h1>Ajuda com trabalho</h1>
          <p className="lead">{help.lead}</p>
        </div>
        <Link className="btn ghost" to={`/paises/${country.code}?editar=1`}>
          Ajustar respostas
          <IconChevron />
        </Link>
      </header>

      <article className="work-hero">
        <p className="eyebrow">{help.route}</p>
        <h2>{help.headline}</h2>
        {help.focus ? <p className="work-focus">Com base no formulário: {help.focus}</p> : null}
      </article>

      {help.sections?.map((section) => (
        <section key={section.title} className="work-section">
          <h3>{section.title}</h3>
          {section.paragraphs?.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </section>
      ))}

      {help.actions?.length ? (
        <section className="work-section">
          <h3>Checklist</h3>
          <ol className="work-actions">
            {help.actions.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ol>
        </section>
      ) : null}

      {help.tip ? <p className="work-tip">{help.tip}</p> : null}

      {help.links?.length ? (
        <section className="work-section">
          <h3>Links oficiais</h3>
          <ul className="work-links">
            {help.links.map((item) => (
              <li key={item.url}>
                <a href={item.url} target="_blank" rel="noopener noreferrer">
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  )
}
