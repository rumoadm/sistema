import { Fragment, useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { Link, Navigate, useMatch, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { useSession } from '../../app/useSession.jsx'
import { Flag } from '../../components/Flag'
import { DestinationMap } from '../../components/DestinationMap'
import { DestinationPhoto } from '../../components/DestinationPhoto'
import { countries, countryOf, pathOf } from '../../data/countries'
import { cidadePtById } from '../../data/cidades-pt'
import { geoPais } from '../../data/geo'
import {
  readFinanceHidden,
  subscribeFinanceHidden,
} from '../../lib/financePrivacy'
import { ActionForm } from '../action/ActionForm'
import { QuickPlanShortcut } from '../action/QuickPlanShortcut'
import { StartPlanDialog } from '../action/StartPlanDialog'
import { choosePath } from '../../lib/session'
import { pathForm, track, trackForm } from '../../lib/track'
import { PoderCompraPanel } from './PoderCompraPanel'
import {
  ClimaDetail,
  CuriosidadesDetail,
  facePortugalCard,
  SalarioDetail,
} from './PortugalCardDetails'
import {
  faceVidaCard,
  SaudeDetail,
  SegurancaDetail,
  TransporteDetail,
} from './VidaPortugalDetails'
import { PaisPainel } from './PaisInfoCards'
import './countries.css'

export function CountriesPage() {
  const user = useSession()
  const { code } = useParams()
  const about = useMatch('/paises/:code/sobre')
  const [searchParams] = useSearchParams()
  const country = code ? countryOf(code) : null

  useEffect(() => {
    document.title = country ? `${country.name} · Rumo` : 'Destino · Rumo'
  }, [country])

  if (code && !country) return <Navigate to={user ? '/paises' : '/'} replace />
  if (country && about) return <CountryAbout country={country} />
  if (country) return <CountryStart user={user} country={country} />

  const selectedCode = user?.plan?.countryCode || (user?.intake?.status === 'done' ? user.intake.countryCode : null)
  const current = selectedCode ? countryOf(selectedCode) : null
  const currentPath = user?.plan ? pathOf(user.plan) : null
  const explore = searchParams.get('explorar') === '1'

  if (user && current && !explore) {
    return <Navigate to={`/paises/${current.code}/sobre`} replace />
  }

  return (
    <div className="page countries">
      <p className="lane-tag">Explorar países</p>
      <h1>Qual país faz sentido para você?</h1>
      <p className="lead">Conheça os destinos e escolha por onde começar.</p>
      <QuickPlanShortcut user={user} />
      {current && currentPath ? (
        <p className="current-plan">
          Seu plano agora é {current.name}, {currentPath.name.toLowerCase()}.{' '}
          <Link to="/plano">Voltar ao plano</Link>
        </p>
      ) : current ? (
        <p className="current-plan">
          Seu destino agora é {current.name}.{' '}
          <Link to={`/paises/${current.code}/sobre`}>Ver as infos do país</Link>
        </p>
      ) : null}

      <div className="country-pick">
        {countries.map((item, index) => (
          <article key={item.code} className={current?.code === item.code ? 'country-option on' : 'country-option'}>
            <DestinationPhoto
              className="country-cover"
              arquivo={item.cover}
              alt={item.coverAlt}
              objectPosition={item.coverPosition}
              width={item.coverWidth}
              height={item.coverHeight}
              loading={index === 0 ? 'eager' : 'lazy'}
            />
            <div className="country-heading">
              <Flag code={item.code} />
              <h2>{item.name}</h2>
            </div>
            <Link className="btn" to={`/paises/${item.code}/sobre`}>
              Ver esse destino
            </Link>
          </article>
        ))}
      </div>
      <p className="pick-note">Você pode explorar antes de decidir.</p>
      <p className="pick-credits">
        <Link to="/creditos-fotos">Créditos das fotos</Link>
      </p>
    </div>
  )
}

function CountryStart({ user, country }) {
  const [showPaths, setShowPaths] = useState(false)
  if (showPaths) return <PathChoice user={user} country={country} onBack={() => setShowPaths(false)} />
  return <ActionForm user={user} country={country} onShowPaths={() => setShowPaths(true)} />
}

function PathChoice({ user, country, onBack }) {
  const navigate = useNavigate()
  const [pending, setPending] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const currentCountry = user.plan ? countryOf(user.plan.countryCode) : null
  const currentPath = user.plan ? pathOf(user.plan) : null
  const question = pathForm.questions[0].id
  const hasPaths = country.paths.length > 0

  useEffect(() => {
    track('country_choose', { country: country.code })
    if (hasPaths) trackForm('form_view', country.code, question)
  }, [country.code, hasPaths, question])

  if (!hasPaths) {
    return (
      <div className="page countries">
        <span className="flag-hero">
          <Flag code={country.code} />
        </span>
        <h1>{country.name}</h1>
        <p className="lead">Os caminhos deste país ainda não estão abertos.</p>
        <p>
          <Link to="/paises?explorar=1">Ver os países</Link>
        </p>
      </div>
    )
  }

  async function start(path) {
    setBusy(true)
    setError('')
    const result = await choosePath(country.code, path.id)
    setBusy(false)
    if (!result.ok) {
      setError(result.error)
      return
    }
    trackForm('form_advance', country.code, question)
    navigate('/plano')
  }

  function ask(path) {
    trackForm('form_answer', country.code, question)
    const same = user.plan?.countryCode === country.code && user.plan?.pathId === path.id
    if (same) {
      trackForm('form_advance', country.code, question)
      navigate('/plano')
      return
    }
    if (user.plan) {
      setPending({
        path,
        from:
          currentCountry && currentPath
            ? `${currentCountry.name}, ${currentPath.name.toLowerCase()}`
            : '',
      })
      setError('')
      return
    }
    start(path)
  }

  return (
    <div className="page countries">
      <AboutSwitch code={country.code} current="escolher" />
      <p className="eyebrow">
        {country.from} → {country.code}
      </p>
      <h1>{country.name}</h1>
      {onBack ? (
        <button type="button" className="btn ghost" onClick={onBack}>
          Voltar ao formulário
        </button>
      ) : null}
      <p className="lead">
        Qual caminho combina com a sua vida? Trabalho remoto e estudo não pedem a mesma papelada.
      </p>
      <p>
        <Link to="/paises?explorar=1">Ver os países</Link>
      </p>

      <div className="path-grid">
        {country.paths.map((path) => {
          const active = user.plan?.countryCode === country.code && user.plan?.pathId === path.id
          return (
            <article key={path.id} className={active ? 'path-card on' : 'path-card'}>
              <p className="eyebrow">{active ? 'Plano atual' : 'Caminho'}</p>
              <h2>{path.name}</h2>
              <p>{path.summary}</p>
              <p className="aside">{path.notThis}</p>
              <p className="country-start">Você vê primeiro como o caminho funciona e confere o passaporte.</p>
              <button type="button" className="btn" disabled={busy} onClick={() => ask(path)}>
                {active ? 'Continuar neste plano' : 'Abrir este plano'}
              </button>
            </article>
          )
        })}
      </div>

      {pending ? (
        <section className="replace" aria-label="Trocar o plano">
          <h2>Trocar o caminho apaga o progresso</h2>
          <p>
            O plano de {pending.from} volta para o zero. O plano de ação, o checklist pessoal e os documentos zeram. O novo começa em{' '}
            {country.name}, {pending.path.name.toLowerCase()}.
          </p>
          <div className="replace-actions">
            <button type="button" className="btn" disabled={busy} onClick={() => start(pending.path)}>
              {busy ? 'Salvando…' : 'Trocar e começar'}
            </button>
            <button type="button" className="btn ghost" disabled={busy} onClick={() => setPending(null)}>
              Manter o plano atual
            </button>
          </div>
        </section>
      ) : null}

      {error ? <p className="form-error">{error}</p> : null}

      <p className="notice">O Rumo organiza o plano. Não promete visto e não substitui um advogado.</p>
    </div>
  )
}

function CountryAbout({ country }) {
  useEffect(() => {
    track('country_view', { country: country.code })
  }, [country.code])

  if (country.portrait) return <CountryPortrait country={country} />

  return (
    <div className="page countries">
      <p className="dest-switch">
        <Link to="/paises?explorar=1">Trocar destino</Link>
      </p>
      <CountryTitle country={country} />
      <p className="lead">{country.about}</p>
      {country.paths.length ? (
        <div className="path-grid">
          {country.paths.map((path) => (
            <article key={path.id} className="path-card">
              <p className="eyebrow">Caminho</p>
              <h2>{path.name}</h2>
              <p>{path.summary}</p>
              <p className="aside">{path.notThis}</p>
            </article>
          ))}
        </div>
      ) : null}
      <AboutActions />
    </div>
  )
}

function ChooseCountryButton({ country, className = 'btn' }) {
  const user = useSession()
  const navigate = useNavigate()
  const [open, setOpen] = useState(0)

  function start() {
    setOpen(0)
    if (!user) {
      navigate('/cadastro')
      return
    }
    const sameCountry =
      user.plan?.countryCode === country.code ||
      (user.intake?.status === 'done' && user.intake?.countryCode === country.code)
    navigate(sameCountry ? `/paises/${country.code}?editar=1` : `/paises/${country.code}`, {
      state: { startPlan: true },
    })
  }

  return (
    <>
      <button type="button" className={className} onClick={() => setOpen((n) => n + 1)}>
        Escolher este país
      </button>
      {open ? (
        <StartPlanDialog key={open} country={country} onStart={start} onClose={() => setOpen(0)} />
      ) : null}
    </>
  )
}

function segurarCard(alvo, topo) {
  const ajustar = () => {
    if (!alvo?.isConnected) return
    const delta = alvo.getBoundingClientRect().top - topo
    if (Math.abs(delta) > 1) window.scrollBy(0, delta)
  }
  ajustar()
  const inicio = performance.now()
  let quadro = 0
  const passo = (agora) => {
    ajustar()
    if (agora - inicio < 360) quadro = window.requestAnimationFrame(passo)
  }
  quadro = window.requestAnimationFrame(passo)
  return () => window.cancelAnimationFrame(quadro)
}

function CountryPortrait({ country }) {
  const user = useSession()
  const { portrait } = country
  const [openId, setOpenId] = useState(null)
  const [popupId, setPopupId] = useState(null)
  const [mapaAberto, setMapaAberto] = useState(true)
  const ancora = useRef(null)
  const popup = portrait.sections.find((item) => item.id === popupId) || null
  const isPt = country.code === 'PT'
  const cityId = user?.plan?.destinationCityId || ''
  const moveDate = user?.intake?.answers?.moveDate || user?.plan?.answers?.moveDate || ''

  useLayoutEffect(() => {
    const atual = ancora.current
    if (!atual) return undefined
    return segurarCard(atual.alvo, atual.topo)
  }, [openId, popupId, mapaAberto])

  return (
    <div className="page countries">
      <p className="dest-switch">
        <Link to="/paises?explorar=1">Trocar destino</Link>
      </p>
      <figure className="place">
        <img src={`${import.meta.env.BASE_URL}${portrait.image}`} alt={portrait.imageAlt} />
        <div className="place-shade" aria-hidden="true" />
        <div className="place-bar">
          <div className="place-name">
            <Flag code={country.code} />
            <h1>{country.name}</h1>
          </div>
          <ChooseCountryButton country={country} />
        </div>
      </figure>

      <section className="topic-list" aria-label="Explore a vida no país">
        <h2>Explore a vida no país</h2>
        {isPt ? (
          <p className="city-plan-note">
            Lisboa, Porto, Braga e outras: depois do seu plano, a gente compara as cidades com base no
            seu perfil.
          </p>
        ) : null}
        <div className="fact-cards">
          {portrait.sections.map((item, index) => {
            const asPopup = index < 4
            const showMapBefore = item.id === 'casa' && geoPais(country.code)
            return (
              <Fragment key={item.id}>
                {showMapBefore ? (
                  <MapCard
                    country={country}
                    open={mapaAberto}
                    onToggle={(event) => {
                      const alvo = event.currentTarget
                      ancora.current = { alvo, topo: alvo.getBoundingClientRect().top }
                      setMapaAberto((atual) => !atual)
                    }}
                  />
                ) : null}
                <FactCard
                  item={item}
                  place={null}
                  popup={asPopup}
                  open={!asPopup && item.id === openId}
                  liveFace={isPt}
                  cityId={cityId}
                  moveDate={moveDate}
                  onToggle={
                    hasDetail(item)
                      ? (event) => {
                          const alvo = event.currentTarget
                          ancora.current = { alvo, topo: alvo.getBoundingClientRect().top }
                          if (asPopup) setPopupId(item.id)
                          else setOpenId(item.id === openId ? null : item.id)
                        }
                      : null
                  }
                />
              </Fragment>
            )
          })}
        </div>
      </section>
      {popup ? (
        <FactDialog
          key={popup.id}
          title={popup.title}
          onClose={() => {
            const alvo = ancora.current?.alvo
            if (alvo?.isConnected) {
              ancora.current = { alvo, topo: alvo.getBoundingClientRect().top }
            }
            setPopupId(null)
          }}
        >
          <FactExtra item={popup} place={null} />
        </FactDialog>
      ) : null}

      <section className="follow">
        <div>
          <p className="lane-tag">Para seguir</p>
          <h2>Seu plano começa pela sua história.</h2>
          <p>Ao escolher {country.name}, o próximo passo olha o que você já tem e o que falta.</p>
        </div>
        <ChooseCountryButton country={country} />
      </section>
    </div>
  )
}

function MapCard({ country, open, onToggle }) {
  const panelId = useId()
  const [expanded, setExpanded] = useState(open)

  useLayoutEffect(() => {
    if (!open) {
      setExpanded(false)
      return undefined
    }
    const frame = window.requestAnimationFrame(() => setExpanded(true))
    return () => window.cancelAnimationFrame(frame)
  }, [open])

  return (
    <article className={open ? 'fact-card fact-card-map on' : 'fact-card fact-card-map'}>
      <button
        type="button"
        className="fact-toggle"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={onToggle}
      >
        <span className="fact-title">
          <TopicIcon id="mapa" />
          <span>Onde fica {country.name}</span>
        </span>
        <span className="chev" aria-hidden="true">
          <svg viewBox="0 0 12 12" width="16" height="16">
            <path
              d="M2.5 4.5 6 8l3.5-3.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
        {open ? null : <span className="fact-hint">Ver detalhes</span>}
      </button>
      <div className={expanded ? 'fact-reveal is-open' : 'fact-reveal'} id={panelId}>
        <div className="fact-reveal-inner">
          <DestinationMap
            countryCode={country.code}
            variant="world"
            title={`${country.name} no mapa`}
            className="is-world"
          />
        </div>
      </div>
    </article>
  )
}

function FactCard({
  item,
  place,
  open,
  onToggle,
  popup,
  liveFace = false,
  cityId = '',
  moveDate = '',
}) {
  const panelId = useId()
  const [now, setNow] = useState(() => new Date())
  const [financeHidden, setFinanceHidden] = useState(readFinanceHidden)
  const [shown, setShown] = useState(Boolean(open))
  const [expanded, setExpanded] = useState(Boolean(open))

  useLayoutEffect(() => {
    if (popup || !open) return undefined
    setShown(true)
    setExpanded(false)
    return undefined
  }, [open, popup])

  useEffect(() => {
    if (popup || !open || !shown) return undefined
    const frame = window.requestAnimationFrame(() => setExpanded(true))
    return () => window.cancelAnimationFrame(frame)
  }, [open, popup, shown])

  useEffect(() => {
    if (popup || open) return undefined
    setExpanded(false)
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const timer = window.setTimeout(() => setShown(false), reduce ? 0 : 280)
    return () => window.clearTimeout(timer)
  }, [open, popup])

  useEffect(() => subscribeFinanceHidden(setFinanceHidden), [])

  useEffect(() => {
    if (!liveFace || (item.id !== 'chegada' && item.id !== 'clima')) return undefined
    const tick = () => setNow(new Date())
    const id = setInterval(tick, 20_000)
    function onVis() {
      if (document.visibilityState === 'visible') tick()
    }
    document.addEventListener('visibilitychange', onVis)
    return () => {
      clearInterval(id)
      document.removeEventListener('visibilitychange', onVis)
    }
  }, [liveFace, item.id])

  const live = liveFace
    ? facePortugalCard(item.id, { cityId, moveDate, now }) || faceVidaCard(item.id, { cityId })
    : null
  let face = live || cardFace(item, place)
  if (live && item.id === 'renda' && financeHidden) {
    face = { ...face, value: '€ ••••' }
  }
  const quiet = titleOnly(item)
  const summary = (
    <>
      <span className="fact-title">
        <TopicIcon id={item.id} />
        <span>{item.title}</span>
      </span>
      {onToggle ? (
        <span className="chev" aria-hidden="true">
          <svg viewBox="0 0 12 12" width="16" height="16">
            <path
              d="M2.5 4.5 6 8l3.5-3.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      ) : null}
      {quiet || item.prices ? null : (
        <>
          <strong>{face.value}</strong>
          {face.label ? <span className="fact-label">{face.label}</span> : null}
        </>
      )}
      {onToggle && !open && !popup ? <span className="fact-hint">Ver detalhes</span> : null}
      {onToggle && popup ? <span className="fact-hint">Ver detalhes</span> : null}
    </>
  )

  return (
    <article className={['fact-card', quiet ? 'quiet' : '', open ? 'on' : ''].filter(Boolean).join(' ')}>
      {onToggle ? (
        <button
          type="button"
          className="fact-toggle"
          aria-expanded={popup ? undefined : Boolean(open)}
          aria-controls={!popup && shown ? panelId : undefined}
          aria-haspopup={popup ? 'dialog' : undefined}
          onClick={onToggle}
        >
          {summary}
        </button>
      ) : (
        <div className="fact-toggle">{summary}</div>
      )}
      {!quiet && item.prices ? <PriceCompare kicker={item.kicker} prices={item.prices} /> : null}
      {!popup && shown ? (
        <div className={expanded ? 'fact-reveal is-open' : 'fact-reveal'}>
          <div className="fact-reveal-inner">
            <div className="fact-extra" id={panelId}>
              <FactExtra item={item} place={place} />
            </div>
          </div>
        </div>
      ) : null}
    </article>
  )
}

function FactDialog({ title, onClose, children }) {
  const ref = useRef(null)
  const closeRef = useRef(onClose)

  useEffect(() => {
    closeRef.current = onClose
  }, [onClose])

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    dialog.showModal()
    function onCancel(event) {
      event.preventDefault()
      closeRef.current()
    }
    dialog.addEventListener('cancel', onCancel)
    return () => {
      dialog.removeEventListener('cancel', onCancel)
      if (dialog.open) dialog.close()
    }
  }, [])

  return (
    <dialog
      className="fact-dialog"
      ref={ref}
      aria-label={title}
      onClick={(event) => {
        if (event.target === ref.current) closeRef.current()
      }}
    >
      <header>
        <h2>{title}</h2>
        <button type="button" className="fact-close" onClick={() => closeRef.current()} aria-label="Fechar">
          <svg viewBox="0 0 12 12" width="14" height="14" aria-hidden="true">
            <path d="M2 2l8 8M10 2 2 10" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
        </button>
      </header>
      <div className="fact-dialog-body">{children}</div>
    </dialog>
  )
}

function FactExtra({ item, place }) {
  return <FactExtraBody item={item} place={place} />
}

function FactExtraBody({ item, place }) {
  if (item.id === 'saude') return <SaudeDetail item={item} />
  if (item.id === 'chegada') return <CuriosidadesDetail item={item} />
  if (item.painel) return <PaisPainel painel={item.painel} />
  if (item.places?.length && place) {
    return (
      <>
        <p className="br-line">
          <Flag code="BR" />
          <strong>{place.value}</strong>
          <span>brasileiros</span>
        </p>
        <p className="detail-share">
          {place.share} Em 2021.
        </p>
        {place.text ? <p>{place.text}</p> : null}
        {place.video ? <VideoCard name={place.name} url={place.video} /> : null}
      </>
    )
  }
  if (item.id === 'clima') return <ClimaDetail />
  if (item.id === 'renda') return <SalarioDetail />
  if (item.id === 'compra') return <PoderCompraPanel />
  if (item.id === 'seguranca') return <SegurancaDetail />
  if (item.id === 'transporte') return <TransporteDetail />
  if (item.prices?.length) return <PriceCompare kicker={item.kicker} prices={item.prices} />
  if (item.bars?.length) return <JobBars kicker={item.kicker} bars={item.bars} note={item.barsNote} />
  if (titleOnly(item)) {
    return (
      <>
        {item.kicker ? <p className="detail-kicker">{item.kicker}</p> : null}
        {item.value ? <strong>{item.value}</strong> : null}
        {item.label ? <span className="fact-label">{item.label}</span> : null}
        {item.text ? <p>{item.text}</p> : null}
      </>
    )
  }
  return (
    <>
      {item.side ? (
        <p className="br-line">
          <Flag code="BR" />
          <strong>{item.side}</strong>
          <span>{item.sideLabel}</span>
        </p>
      ) : null}
      {item.share ? <p className="detail-share">{item.share}</p> : null}
      {item.text ? <p>{item.text}</p> : null}
      {item.places?.some((spot) => spot.video) ? <VideoCarousel places={item.places} /> : null}
    </>
  )
}

function cardFace(item, place) {
  if (item.id === 'clima' && place?.climate) {
    return { value: place.climate.value, label: place.climate.label }
  }
  if (item.places?.length && place) {
    return { value: place.population, label: 'população do distrito' }
  }
  if (item.bars?.length) return { value: item.bars[0].share, label: item.kicker }
  return { value: item.value, label: item.label }
}

function hasDetail(item) {
  if (
    item.id === 'clima' ||
    item.id === 'renda' ||
    item.id === 'chegada' ||
    item.id === 'compra' ||
    item.id === 'seguranca' ||
    item.id === 'saude' ||
    item.id === 'transporte'
  ) {
    return true
  }
  return titleOnly(item) || Boolean(item.text || item.bars?.length || item.places?.length || item.side)
}

function titleOnly(item) {
  return (
    item.id === 'casa' ||
    item.id === 'oficio' ||
    item.id === 'compra' ||
    item.id === 'clima' ||
    item.id === 'saude' ||
    item.id === 'transporte' ||
    item.id === 'chegada'
  )
}

function CountryTitle({ country }) {
  return (
    <header className="country-title">
      <Flag code={country.code} />
      <h1>{country.name}</h1>
      <ChooseCountryButton country={country} />
    </header>
  )
}

function PriceCompare({ kicker, prices }) {
  return (
    <div className="price-compare">
      <p className="detail-kicker">{kicker}</p>
      <div className="price-pair">
        {prices.map((item) => (
          <div className="price-side" key={item.code}>
            <Flag code={item.code} />
            <strong>{item.value}</strong>
            {item.note ? (
              <span className="price-note">
                {item.note.split('\n').map((line) => (
                  <span key={line}>{line}</span>
                ))}
              </span>
            ) : null}
          </div>
        ))}
      </div>
    </div>
  )
}

function JobBars({ kicker, bars, note }) {
  return (
    <div className="job-chart">
      {kicker ? <p className="detail-kicker">{kicker}</p> : null}
      <ul className="job-bars">
        {bars.map((bar) => (
          <li key={bar.label}>
            <span className="job-bar-label">
              <span>{bar.label}</span>
              <span>{bar.share}</span>
            </span>
            <span className="job-track">
              <span className="job-fill" style={{ width: `${bar.value}%` }} />
            </span>
          </li>
        ))}
      </ul>
      {note ? <p>{note}</p> : null}
    </div>
  )
}

/** Vídeos do retrato; nome oficial vem de cidades-pt quando o id bate. */
function placesWithCityCatalog(places = []) {
  return places
    .map((place) => {
      const catalog = cidadePtById(place.id)
      if (!catalog) return null
      return {
        ...place,
        name: catalog.nome,
        id: catalog.id,
      }
    })
    .filter(Boolean)
}

function VideoCarousel({ places }) {
  const scroller = useRef(null)
  const [edge, setEdge] = useState({ start: true, end: false })
  const videos = placesWithCityCatalog(places).filter((place) => place.video)

  function readEdge() {
    const el = scroller.current
    if (!el) return
    setEdge({
      start: el.scrollLeft <= 2,
      end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 2,
    })
  }

  useEffect(() => {
    readEdge()
  }, [])

  function move(direction) {
    const el = scroller.current
    if (!el) return
    const card = el.querySelector('.district-video')
    const width = card?.getBoundingClientRect().width || 260
    el.scrollBy({ left: direction * (width + 12), behavior: 'smooth' })
  }

  if (!videos.length) return null

  return (
    <div className="video-carousel">
      <div className="video-carousel-head">
        <p className="video-kicker">As cidades</p>
        <div className="video-nav">
          <button type="button" aria-label="Vídeo anterior" onClick={() => move(-1)} disabled={edge.start}>
            <span className="video-arrow back" aria-hidden="true" />
          </button>
          <button type="button" aria-label="Próximo vídeo" onClick={() => move(1)} disabled={edge.end}>
            <span className="video-arrow" aria-hidden="true" />
          </button>
        </div>
      </div>
      <div className="video-track" ref={scroller} onScroll={readEdge}>
        {videos.map((place) => (
          <VideoCard key={place.id} name={place.name} url={place.video} />
        ))}
      </div>
    </div>
  )
}

function VideoCard({ name, url }) {
  const id = url.match(/[?&]v=([^&]+)/)?.[1]

  if (!id) return null

  return (
    <a className="district-video" href={url} target="_blank" rel="noopener noreferrer">
      <span className="district-thumb">
        <img src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`} alt="" />
        <span className="play" aria-hidden="true" />
      </span>
      <span>Ver {name} no YouTube</span>
    </a>
  )
}

function AboutSwitch({ code, current }) {
  return (
    <nav className="about-switch" aria-label="Neste país">
      <Link to={`/paises/${code}/sobre`} aria-current={current === 'sobre' ? 'page' : undefined}>
        Entender mais sobre o país
      </Link>
    </nav>
  )
}

function TopicIcon({ id }) {
  const common = {
    width: 20,
    height: 20,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.8,
    'aria-hidden': true,
  }
  if (id === 'clima') {
    return (
      <svg {...common}>
        <circle cx="9.5" cy="10" r="3.2" />
        <path d="M9.5 3.5v1.6M4.2 5.8l1.2 1.2M3.2 11h1.6" strokeLinecap="round" />
        <path
          d="M11 16.5a4.2 4.2 0 1 1 1.2-8.2 5.2 5.2 0 0 1 9.1 2.2 3.6 3.6 0 0 1-.3 7H11z"
          strokeLinejoin="round"
        />
      </svg>
    )
  }
  if (id === 'mapa') {
    return (
      <svg {...common}>
        <path d="M9 5.5 4 7.5v11l5-2 6 2 5-2v-11l-5 2-6-2z" strokeLinejoin="round" />
        <path d="M9 5.5v11M15 7.5v11" strokeLinecap="round" />
      </svg>
    )
  }
  if (id === 'casa') {
    return (
      <svg {...common}>
        <path d="M4 10.5 12 4l8 6.5V20H4z" strokeLinejoin="round" />
      </svg>
    )
  }
  if (id === 'renda') {
    return (
      <svg {...common}>
        <path d="M5 8.5h14v10.5H5z" strokeLinejoin="round" />
        <path d="M8 8.5V7a4 4 0 0 1 8 0v1.5" strokeLinecap="round" />
        <path d="M12 12.5v3" strokeLinecap="round" />
      </svg>
    )
  }
  if (id === 'compra') {
    return (
      <svg {...common}>
        <path d="M12 3v16M7 19h10" strokeLinecap="round" />
        <path d="M12 6 7 7.2 5 13a3.2 3.2 0 0 0 6.4 0z" strokeLinejoin="round" />
        <path d="M12 6l5 1.2L19 13a3.2 3.2 0 0 1-6.4 0z" strokeLinejoin="round" />
      </svg>
    )
  }
  if (id === 'idioma') {
    return (
      <svg {...common}>
        <path d="M5 6h14v9H8l-3 3V6z" strokeLinejoin="round" />
        <path d="M8 10h8M8 13h5" strokeLinecap="round" />
      </svg>
    )
  }
  if (id === 'oficio') {
    return (
      <svg {...common}>
        <path d="M6 5h12v14H6z" />
        <path d="M9 9h6M9 13h6" strokeLinecap="round" />
      </svg>
    )
  }
  if (id === 'chegada') {
    return (
      <svg {...common}>
        <circle cx="12" cy="12" r="8" />
        <path d="M12 8v4l3 2" strokeLinecap="round" />
      </svg>
    )
  }
  if (id === 'seguranca') {
    return (
      <svg {...common}>
        <path d="M12 3.5 19 6.5v5.2c0 4.4-3 7.6-7 8.8-4-1.2-7-4.4-7-8.8V6.5z" strokeLinejoin="round" />
      </svg>
    )
  }
  if (id === 'saude') {
    return (
      <svg {...common}>
        <path
          d="M12 19s-6.5-4.2-8.2-7.2C2.4 9.6 3.6 7 6.2 7c1.5 0 2.6.8 3.3 1.7C10.2 7.8 11.3 7 12.8 7c2.6 0 3.8 2.6 2.4 4.8C13.5 14.8 12 19 12 19z"
          strokeLinejoin="round"
        />
        <path d="M4.5 12.2h2.2l1.2-2.4 1.6 4.2 1.3-2.6h2.4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    )
  }
  if (id === 'transporte') {
    return (
      <svg {...common}>
        <rect x="5" y="4" width="14" height="12" rx="2" />
        <path d="M5 10h14M8 19v-3M16 19v-3M8 7.5h.01M16 7.5h.01" strokeLinecap="round" />
      </svg>
    )
  }
  return (
    <svg {...common}>
      <circle cx="9" cy="9" r="3" />
      <circle cx="16" cy="10" r="2.2" />
      <path d="M4 19c.6-2.6 2.6-4 5-4s4.4 1.4 5 4M14 15.2c.6-1.2 1.8-2 3.2-2 1.6 0 2.8.8 3.4 2.2" strokeLinecap="round" />
    </svg>
  )
}

function AboutActions() {
  const user = useSession()
  return (
    <div className="country-actions about-actions">
      <Link className="btn ghost" to={user ? '/paises?explorar=1' : { pathname: '/', hash: '#destinos' }}>
        Ver os países
      </Link>
    </div>
  )
}
