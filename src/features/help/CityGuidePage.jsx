import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useSession } from '../../app/useSession.jsx'
import { countryOf } from '../../data/countries'
import {
  AEROPORTO_LABEL,
  CIDADES_PT,
  cidadePtById,
  cidadesPtSorted,
} from '../../data/cidades-pt'
import { DestinationMap } from '../../components/DestinationMap'
import { DestinationPhoto } from '../../components/DestinationPhoto'
import { IconChevron } from '../../components/Icons'
import { destinoCidadePt } from '../../data/destinos'
import { cityDistancePairs, geoCidadePt } from '../../data/geo'
import { readFinanceHidden, subscribeFinanceHidden } from '../../lib/financePrivacy'
import { saveDestinationCities } from '../../lib/session'
import { CITY_SUGGEST_HIDDEN_INTRO, sugerirCidades } from './sugerirCidades'
import './help.css'
import './city-guide.css'
import '../../components/destination-map.css'

function CityPhoto({ city, variant = 'panorama', loading = 'lazy' }) {
  const foto = destinoCidadePt(city?.id)
  if (!foto) return null
  return (
    <DestinationPhoto
      arquivo={foto.arquivo}
      alt={foto.alt}
      objectPosition={foto.objectPosition}
      width={foto.width}
      height={foto.height}
      variant={variant}
      loading={loading}
    />
  )
}

const TABS = [
  { id: 'sugeridas', title: 'Para você', text: 'Sugestões com base no formulário' },
  { id: 'comparar', title: 'Comparar', text: 'Duas ou três cidades lado a lado' },
  { id: 'lista', title: 'Todas', text: 'Abrir detalhes de cada cidade' },
]

const eur = new Intl.NumberFormat('pt-PT', {
  style: 'currency',
  currency: 'EUR',
  maximumFractionDigits: 0,
})

const eurDec = new Intl.NumberFormat('pt-PT', {
  style: 'currency',
  currency: 'EUR',
  maximumFractionDigits: 1,
})

function formatEuro(value, decimals = false, hidden = false) {
  if (hidden) return '••••'
  if (value == null || !Number.isFinite(Number(value))) return null
  return decimals ? eurDec.format(value) : eur.format(value)
}

function communityLabel(value) {
  return { grande: 'Grande', média: 'Média', pequena: 'Pequena' }[value] || null
}

function airportLabel(city) {
  return AEROPORTO_LABEL[city.aeroporto_mais_proximo] || city.aeroporto_mais_proximo
}

function CityMetrics({ city, hidden = false }) {
  const rows = [
    {
      label: hidden ? 'Aluguel pedido' : 'Aluguel pedido (€/m²)',
      value: hidden && city.aluguel_m2_anuncio != null ? '••••' : formatEuro(city.aluguel_m2_anuncio, true, hidden),
    },
    {
      label: 'Quarto / mês',
      value: hidden && city.quarto_mes != null ? '••••' : formatEuro(city.quarto_mes, false, hidden),
    },
    {
      label: 'T1 ~50 m²',
      value: hidden && city.t1_50m2_estimado != null ? '••••' : formatEuro(city.t1_50m2_estimado, false, hidden),
    },
    {
      label: 'Desemprego (região)',
      value: city.desemprego_regiao != null ? `${city.desemprego_regiao}%` : null,
    },
    { label: 'Comunidade BR', value: communityLabel(city.comunidade_brasileira) },
    { label: 'Aeroporto', value: airportLabel(city) },
  ].filter((row) => row.value)

  return (
    <dl className="city-metrics">
      {rows.map((row) => (
        <div key={row.label}>
          <dt>{row.label}</dt>
          <dd>{row.value}</dd>
        </div>
      ))}
    </dl>
  )
}

function CityActions({ city, primaryId, backupId, busy, onDefine }) {
  const isPrimary = primaryId === city.id
  const isBackup = backupId === city.id
  return (
    <div className="city-card-actions">
      <button type="button" className="btn" disabled={busy || isPrimary} onClick={() => onDefine(city.id, 'primary')}>
        {isPrimary ? 'Sua cidade' : 'Escolher esta'}
      </button>
      <button
        type="button"
        className="btn ghost"
        disabled={busy || isBackup || isPrimary}
        onClick={() => onDefine(city.id, 'backup')}
      >
        {isBackup ? 'Já é segunda opção' : 'Guardar como segunda opção'}
      </button>
    </div>
  )
}

export function CityGuidePage() {
  const user = useSession()
  const country = countryOf(user.plan?.countryCode || user.intake?.countryCode)
  const answers = user.intake?.answers || {}
  const primaryId = user.plan?.destinationCityId || ''
  const backupId = user.plan?.destinationCityBackupId || ''
  const primary = cidadePtById(primaryId)
  const backup = cidadePtById(backupId)
  const [hidden, setHidden] = useState(readFinanceHidden)
  const suggestions = useMemo(() => sugerirCidades(answers, CIDADES_PT, { hidden }), [answers, hidden])
  const [tab, setTab] = useState('sugeridas')
  const [compare, setCompare] = useState(() => {
    const seed = [primaryId, backupId].filter(Boolean)
    if (seed.length >= 2) return seed.slice(0, 3)
    return suggestions.slice(0, 2).map((item) => item.city.id)
  })
  const [openId, setOpenId] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [ok, setOk] = useState('')
  const allCities = useMemo(() => cidadesPtSorted(), [])
  const compareCities = compare.map((id) => cidadePtById(id)).filter(Boolean)
  const compareDistances = useMemo(
    () => cityDistancePairs(compare.map((id) => cidadePtById(id)).filter(Boolean)),
    [compare],
  )
  const sources = useMemo(() => {
    const map = new Map()
    for (const city of CIDADES_PT) {
      for (const source of city.fontes || []) {
        const key = `${source.nome}|${source.url}`
        if (!map.has(key)) map.set(key, source)
      }
    }
    return [...map.values()]
  }, [])

  useEffect(() => {
    document.title = country ? `Cidade em ${country.name} · Rumo` : 'Cidade · Rumo'
  }, [country])

  useEffect(() => subscribeFinanceHidden(setHidden), [])

  function toggleCompare(id) {
    setCompare((current) => {
      if (current.includes(id)) return current.filter((item) => item !== id)
      if (current.length >= 3) return [...current.slice(1), id]
      return [...current, id]
    })
  }

  async function defineCity(id, role) {
    if (!id) return
    setError('')
    setOk('')
    if (role === 'backup') {
      if (!primaryId) {
        setError('Escolha primeiro a cidade principal.')
        return
      }
      if (primaryId === id) {
        setError('A cidade reserva precisa ser diferente da principal.')
        return
      }
    }
    setBusy(true)
    const result = await saveDestinationCities({
      cityId: role === 'primary' ? id : primaryId,
      backupId: role === 'backup' ? id : backupId === id ? '' : backupId,
    })
    setBusy(false)
    if (!result.ok) {
      setError(result.error)
      return
    }
    setOk(
      role === 'primary'
        ? `${cidadePtById(id)?.nome || 'Cidade'} definida como sua cidade.`
        : `${cidadePtById(id)?.nome || 'Cidade'} definida como cidade reserva.`,
    )
  }

  if (!country || country.code !== 'PT') {
    return (
      <div className="page help">
        <p className="eyebrow">
          <Link to="/ajuda">Ajuda</Link>
        </p>
        <h1>Escolher cidade</h1>
        <p className="lead">
          Esta ferramenta cobre cidades em Portugal. Escolha Portugal no plano para usar sugestões e
          comparador.
        </p>
        <Link className="btn" to="/paises">
          Ver destinos
        </Link>
      </div>
    )
  }

  return (
    <div className="page help city-guide">
      <p className="eyebrow">
        <Link to="/ajuda">Ajuda</Link>
        <span aria-hidden="true"> / </span>
        {country.name}
      </p>
      <header className="help-head">
        <h1>Escolher cidade</h1>
        <p className="lead">
          Escolha onde começar em {country.name}. Use uma aba de cada vez.
        </p>
        {(primary || backup) && (
          <p className="city-chosen">
            {primary ? (
              <>
                Sua cidade: <strong>{primary.nome}</strong>
              </>
            ) : null}
            {primary && backup ? <span aria-hidden="true"> · </span> : null}
            {backup ? (
              <>
                Reserva: <strong>{backup.nome}</strong>
              </>
            ) : null}
          </p>
        )}
      </header>

      {error ? <p className="city-feedback is-error">{error}</p> : null}
      {ok ? <p className="city-feedback is-ok">{ok}</p> : null}

      <nav className="city-tabs" aria-label="Como escolher">
        {TABS.map((item) => (
          <button
            key={item.id}
            type="button"
            className={tab === item.id ? 'city-tab is-on' : 'city-tab'}
            aria-pressed={tab === item.id}
            onClick={() => setTab(item.id)}
          >
            <strong>{item.title}</strong>
            <span>{item.text}</span>
          </button>
        ))}
      </nav>

      {tab === 'sugeridas' ? (
        <section className="city-block" aria-label="Sugeridas para você">
          <h2>Sugeridas para você</h2>
          {hidden ? <p className="city-hidden-intro">{CITY_SUGGEST_HIDDEN_INTRO}</p> : null}
          {suggestions[0]?.notice ? <p className="city-kids-note">{suggestions[0].notice}</p> : null}
          <div className="city-suggest-grid">
            {suggestions.map(({ city, reason }, index) => (
              <article key={city.id} className="city-card">
                <CityPhoto city={city} variant="panorama" loading={index < 2 ? 'eager' : 'lazy'} />
                <header>
                  <h3>{city.nome}</h3>
                  <p className="city-region">{city.regiao}</p>
                </header>
                <p className="city-why">{reason}</p>
                <ul className="city-highlights">
                  {!hidden && city.quarto_mes != null ? (
                    <li>Quarto ~{formatEuro(city.quarto_mes)}/mês (anúncio)</li>
                  ) : null}
                  <li>Aeroporto: {airportLabel(city)}</li>
                </ul>
                {geoCidadePt(city.id) ? (
                  <DestinationMap
                    cityId={city.id}
                    variant="city"
                    title={`Mapa de ${city.nome}`}
                    className="is-compact"
                  />
                ) : null}
                <CityActions
                  city={city}
                  primaryId={primaryId}
                  backupId={backupId}
                  busy={busy}
                  onDefine={defineCity}
                />
              </article>
            ))}
          </div>
          <p className="city-hint">
            Quer ver números lado a lado? Abra a aba <button type="button" className="city-inline" onClick={() => setTab('comparar')}>Comparar</button>.
          </p>
        </section>
      ) : null}

      {tab === 'comparar' ? (
        <section className="city-block" aria-label="Comparador">
          <h2>Comparar</h2>
          <p className="lead">Marque 2 ou 3. No celular, deslize as colunas.</p>
          <div className="city-compare-picks">
            {allCities.map((city) => (
              <label key={city.id} className={compare.includes(city.id) ? 'is-on' : undefined}>
                <input
                  type="checkbox"
                  checked={compare.includes(city.id)}
                  onChange={() => toggleCompare(city.id)}
                />
                {city.nome}
              </label>
            ))}
          </div>
          {compareCities.length >= 2 ? (
            <>
              {compareDistances.length ? (
                <aside className="city-distance-board" aria-label="Distâncias entre as cidades">
                  <h3>Distância em linha reta</h3>
                  <p>Não é tempo de viagem — só a distância no mapa entre os centros.</p>
                  <ul className="city-distance-list">
                    {compareDistances.map((pair) => (
                      <li key={`${pair.from}-${pair.to}`}>
                        <span>
                          {pair.from} ↔ {pair.to}
                        </span>
                        <strong>{pair.label}</strong>
                      </li>
                    ))}
                  </ul>
                </aside>
              ) : null}
              <div className="city-compare-scroll">
                <div className="city-compare-grid" style={{ '--city-cols': compareCities.length }}>
                  {compareCities.map((city) => (
                    <article key={city.id} className="city-compare-col">
                      <CityPhoto city={city} variant="compare" />
                      <h3>{city.nome}</h3>
                      <p className="city-region">{city.regiao}</p>
                      {geoCidadePt(city.id) ? (
                        <DestinationMap
                          cityId={city.id}
                          variant="city"
                          title={`Mapa de ${city.nome}`}
                          className="is-compact"
                        />
                      ) : null}
                      <CityMetrics city={city} hidden={hidden} />
                      {!hidden ? (
                        <p className="city-rent-note">
                          Preço pedido em anúncio. Contrato costuma sair mais barato.
                        </p>
                      ) : null}
                      <CityActions
                        city={city}
                        primaryId={primaryId}
                        backupId={backupId}
                        busy={busy}
                        onDefine={defineCity}
                      />
                    </article>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <p className="city-empty">Marque pelo menos duas cidades.</p>
          )}
        </section>
      ) : null}

      {tab === 'lista' ? (
        <section className="city-block" aria-label="Todas as cidades">
          <h2>Todas as cidades</h2>
          <p className="lead">Toque numa cidade para ver detalhes.</p>
          <div className="city-accordion">
            {allCities.map((city) => {
              const open = openId === city.id
              return (
                <details
                  key={city.id}
                  open={open}
                  onToggle={(event) => {
                    if (event.currentTarget.open) setOpenId(city.id)
                    else if (openId === city.id) setOpenId('')
                  }}
                >
                  <summary>
                    <span className="city-summary-main">
                      <CityPhoto city={city} variant="thumb" />
                      <span>
                        {city.nome}
                        <small>{city.regiao}</small>
                      </span>
                    </span>
                    {!hidden && city.quarto_mes != null ? (
                      <span className="city-summary-rent">~{formatEuro(city.quarto_mes)} quarto</span>
                    ) : !hidden && city.aluguel_m2_anuncio != null ? (
                      <span className="city-summary-rent">
                        {formatEuro(city.aluguel_m2_anuncio, true)}/m²
                      </span>
                    ) : hidden ? (
                      <span className="city-summary-rent">••••</span>
                    ) : null}
                  </summary>
                  <div className="city-accordion-body">
                    <CityPhoto city={city} variant="panorama" />
                    {geoCidadePt(city.id) ? (
                      <DestinationMap
                        cityId={city.id}
                        variant="city"
                        title={`Mapa de ${city.nome}`}
                        className="is-compact"
                      />
                    ) : null}
                    <CityMetrics city={city} hidden={hidden} />
                    {!hidden ? (
                      <p className="city-rent-note">
                        Preço pedido em anúncio. Contrato costuma sair mais barato.
                      </p>
                    ) : null}
                    {city.pontos_fortes?.length ? (
                      <>
                        <h4>Pontos fortes</h4>
                        <ul>
                          {city.pontos_fortes.map((item) => (
                            <li key={item}>{item}</li>
                          ))}
                        </ul>
                      </>
                    ) : null}
                    {city.pontos_de_atencao?.length ? (
                      <>
                        <h4>Pontos de atenção</h4>
                        <ul>
                          {city.pontos_de_atencao.map((item) => (
                            <li key={item}>{item}</li>
                          ))}
                        </ul>
                      </>
                    ) : null}
                    <CityActions
                      city={city}
                      primaryId={primaryId}
                      backupId={backupId}
                      busy={busy}
                      onDefine={defineCity}
                    />
                  </div>
                </details>
              )
            })}
          </div>
        </section>
      ) : null}

      <details className="city-sources-fold">
        <summary>Fontes e aviso de preços</summary>
        <p>
          Valores de aluguel = preço pedido em anúncio (Idealista). Desemprego = Inquérito ao Emprego
          (INE), quando disponível por região. Atualizado em 03/2026 — revisar a cada trimestre. Nada
          disso garante emprego, visto ou preço de contrato.
        </p>
        <ul>
          {sources.map((source) => (
            <li key={source.url + source.nome}>
              <a href={source.url} target="_blank" rel="noopener noreferrer">
                {source.nome}
              </a>
              {source.data ? ` · ${source.data}` : ''}
            </li>
          ))}
        </ul>
      </details>

      <p className="city-photo-credits">
        <Link to="/creditos-fotos">Créditos das fotos</Link>
      </p>

      <p className="reserva-back">
        <Link className="btn ghost" to="/ajuda">
          Voltar à ajuda
          <IconChevron />
        </Link>
      </p>
    </div>
  )
}
