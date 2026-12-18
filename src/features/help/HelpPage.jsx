import { useEffect } from 'react'
import { useSession } from '../../app/useSession.jsx'
import { countryOf } from '../../data/countries'
import { IconCompass } from '../../components/Icons'
import { HelpCards } from './HelpCards'
import './help.css'

export function HelpPage() {
  const user = useSession()
  const country = countryOf(user.plan?.countryCode || user.intake?.countryCode)

  useEffect(() => {
    document.title = 'Ajuda · Rumo'
  }, [])

  return (
    <div className="page help">
      <p className="eyebrow">
        {country ? (
          <>
            Meu plano <span aria-hidden="true">/</span> {country.name}
          </>
        ) : (
          'Como te ajudar mais'
        )}
      </p>
      <header className="help-head">
        <span className="help-badge" aria-hidden="true">
          <IconCompass />
        </span>
        <h1>Ajuda</h1>
        <p className="lead">Escolha um tema.</p>
      </header>

      <HelpCards country={country} />
    </div>
  )
}
