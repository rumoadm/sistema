import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { DESTINOS } from '../../data/destinos'
import { IconChevron } from '../../components/Icons'
import './help.css'
import './photo-credits.css'

export function PhotoCreditsPage() {
  useEffect(() => {
    document.title = 'Créditos das fotos · Rumo'
  }, [])

  return (
    <div className="page help photo-credits">
      <p className="eyebrow">
        <Link to="/ajuda">Ajuda</Link>
        <span aria-hidden="true"> / </span>
        Créditos
      </p>
      <header className="help-head">
        <h1>Créditos das fotos</h1>
        <p className="lead">
          Fotografias do Wikimedia Commons. Cada versão WebP mantém a licença da foto original.
          Conversão de formato, ajuste de resolução e enquadramento de exibição por CSS.
        </p>
      </header>

      <ul className="photo-credits-list">
        {DESTINOS.map((item) => (
          <li key={item.arquivo}>
            <h2>{item.nome}</h2>
            <p className="photo-credits-meta">
              <a href={item.fonte} target="_blank" rel="noopener noreferrer">
                {item.tituloOriginal}
              </a>
              {' — '}
              {item.autor}
            </p>
            <p className="photo-credits-meta">
              Licença:{' '}
              <a href={item.urlLicenca} target="_blank" rel="noopener noreferrer">
                {item.licenca}
              </a>
            </p>
            {item.alteracoes ? <p className="photo-credits-note">{item.alteracoes}</p> : null}
          </li>
        ))}
      </ul>

      <p className="reserva-back">
        <Link className="btn ghost" to="/paises?explorar=1">
          Voltar aos países
          <IconChevron />
        </Link>
      </p>
    </div>
  )
}
