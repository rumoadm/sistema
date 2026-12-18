import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useSession } from '../../app/useSession.jsx'
import { countryOf } from '../../data/countries'
import { cidadePtById, AEROPORTO_LABEL } from '../../data/cidades-pt'
import {
  COMPARADORES,
  COMPANHIAS_LINKS,
  FLIGHT_GUIDE_STEPS,
  FLIGHT_VIDEOS,
  MYTHS,
  PROMO_CALENDAR,
  VOOS_ATUALIZADO_EM,
  VOOS_DIRETOS_PT,
  nextPromoEvent,
  suggestDepartureAirport,
} from '../../data/voos-pt'
import { IconChevron, IconEye, IconEyeOff, IconPlane } from '../../components/Icons'
import {
  formatMoneyInput,
  parseMoneyDigits,
  readFinanceHidden,
  revealFinanceValues,
  SHOW_VALUES_TO_EDIT,
  showMoneyBrl,
  subscribeFinanceHidden,
  writeFinanceHidden,
} from '../../lib/financePrivacy'
import { toggleFlightGuideStep } from '../../lib/session'
import { FlightTicketPrompt } from '../plan/FlightDateForm'
import '../plan/plan.css'
import './help.css'
import './flights-guide.css'

function showFare(value, hidden) {
  if (value == null || value === '') return '—'
  return showMoneyBrl(value, hidden)
}

function dateLabel(iso) {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return ''
  const [y, m, d] = iso.split('-')
  return `${d}/${m}/${y}`
}

function addDays(iso, days) {
  const date = new Date(`${iso}T12:00:00`)
  date.setDate(date.getDate() + days)
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

function daysUntil(iso, now = new Date()) {
  const target = new Date(`${iso}T12:00:00`)
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  return Math.round((target - today) / (1000 * 60 * 60 * 24))
}

function partyLabel(answers) {
  const map = {
    sozinho: 'só você',
    conjuge: 'você e cônjuge/companheiro(a)',
    filhos: 'você e filhos',
    ambos: 'você, cônjuge e filhos',
  }
  return map[answers.party] || ''
}

export function FlightsGuidePage() {
  const user = useSession()
  const country = countryOf(user.plan?.countryCode || user.intake?.countryCode)
  const answers = user.intake?.answers || {}
  const destinationCity = cidadePtById(user.plan?.destinationCityId)
  const checks = user.plan?.flightGuideChecks || {}
  const bought = answers.ticket === 'sim' && Boolean(answers.moveDate)
  const [hidden, setHidden] = useState(readFinanceHidden)
  const [now] = useState(() => new Date())
  const [tab, setTab] = useState(bought ? 'embarque' : 'roteiro')
  const [stepIndex, setStepIndex] = useState(0)
  const departure = useMemo(
    () => suggestDepartureAirport(answers.city, answers.state),
    [answers.city, answers.state],
  )
  const arrivalCode = destinationCity?.aeroporto_mais_proximo || 'LIS'
  const arrivalLabel = AEROPORTO_LABEL[arrivalCode] || arrivalCode
  const nextPromo = useMemo(() => nextPromoEvent(now), [now])
  const isPR = String(answers.state || '').toUpperCase() === 'PR'
  const doneCount = FLIGHT_GUIDE_STEPS.filter((step) => checks[step.id]).length
  const step = FLIGHT_GUIDE_STEPS[stepIndex] || FLIGHT_GUIDE_STEPS[0]

  const tabs = bought
    ? [
        { id: 'embarque', title: 'Pré-embarque', text: 'Prazos até a data da ida.' },
        { id: 'videos', title: 'Vídeos', text: 'Referências em vídeo.' },
        { id: 'links', title: 'Links', text: 'Companhias e comparadores.' },
      ]
    : [
        { id: 'roteiro', title: 'Roteiro de compra', text: 'Um passo de cada vez.' },
        { id: 'aeroportos', title: 'Aeroportos', text: 'Saída, chegada e diretos.' },
        { id: 'mitos', title: 'Mitos e fatos', text: 'O que ajuda de verdade.' },
        { id: 'videos', title: 'Vídeos', text: 'Referências em vídeo.' },
        { id: 'links', title: 'Links', text: 'Companhias e comparadores.' },
      ]

  useEffect(() => {
    document.title = 'Passagens · Rumo'
  }, [])

  useEffect(() => {
    setTab(bought ? 'embarque' : 'roteiro')
  }, [bought])

  useEffect(() => subscribeFinanceHidden(setHidden), [])

  function toggleHidden() {
    const next = !hidden
    setHidden(next)
    writeFinanceHidden(next)
  }

  function showValues() {
    revealFinanceValues(setHidden)
  }

  async function toggleStep(id) {
    await toggleFlightGuideStep(id, Boolean(checks[id]))
  }

  return (
    <div className="page help flights-guide">
      <p className="eyebrow">
        <Link to="/ajuda">Ajuda</Link>
        <span aria-hidden="true"> / </span>
        {country?.name || 'Plano'}
      </p>
      <header className="help-head flights-head">
        <div>
          <span className="help-badge" aria-hidden="true">
            <IconPlane />
          </span>
          <h1>Passagens aéreas</h1>
          <p className="lead">
            Escolha o que deseja conferir antes de viajar.
          </p>
          {partyLabel(answers) ? (
            <p className="flights-meta">Quem viaja (formulário): {partyLabel(answers)}.</p>
          ) : null}
        </div>
        <button
          type="button"
          className="dash-finance-eye"
          onClick={toggleHidden}
          aria-pressed={hidden}
          aria-label={hidden ? 'Mostrar valores' : 'Ocultar valores'}
        >
          {hidden ? <IconEyeOff /> : <IconEye />}
        </button>
      </header>

      {!bought ? (
        <section className="flights-card flights-summary" aria-label="Resumo">
          <p>
            Saída sugerida: <strong>{departure.label}</strong>
            {' · '}
            Destino sugerido: <strong>{arrivalLabel}</strong>
            {destinationCity ? ` (${destinationCity.nome})` : ' (padrão LIS)'}
          </p>
          {isPR ? (
            <p className="flights-highlight">
              Curitiba tem voo direto da TAP para Lisboa (terças, quintas e sábados, com parada no Rio sem troca
              de avião). Compare também com GRU.
            </p>
          ) : null}
          <p className="flights-note">
            Roteiro: {doneCount} de {FLIGHT_GUIDE_STEPS.length} passos marcados · referências de {VOOS_ATUALIZADO_EM}
          </p>
        </section>
      ) : (
        <section className="flights-card flights-summary" aria-label="Resumo">
          <p>
            Passagem marcada · ida em <strong>{dateLabel(answers.moveDate)}</strong>
          </p>
          <p className="flights-note">Foque no checklist de pré-embarque abaixo.</p>
        </section>
      )}

      <nav className="flights-tabs" aria-label="Temas da ajuda">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            className={tab === item.id ? 'flights-tab is-on' : 'flights-tab'}
            aria-pressed={tab === item.id}
            onClick={() => setTab(item.id)}
          >
            <strong>{item.title}</strong>
            <span>{item.text}</span>
          </button>
        ))}
      </nav>

      {tab === 'roteiro' && !bought ? (
        <section className="flights-card" aria-label="Roteiro de compra">
          <div className="flights-step-nav">
            <p className="flights-step-count">
              Passo {stepIndex + 1} de {FLIGHT_GUIDE_STEPS.length}
            </p>
            <div className="flights-step-dots" aria-hidden="true">
              {FLIGHT_GUIDE_STEPS.map((item, index) => (
                <button
                  key={item.id}
                  type="button"
                  className={[
                    'flights-dot',
                    index === stepIndex ? 'is-current' : '',
                    checks[item.id] ? 'is-done' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  onClick={() => setStepIndex(index)}
                  title={item.title}
                />
              ))}
            </div>
          </div>

          <label className="flights-step-check">
            <input
              type="checkbox"
              checked={Boolean(checks[step.id])}
              onChange={() => toggleStep(step.id)}
            />
            <span>
              <strong>
                {stepIndex + 1}. {step.title}
              </strong>
            </span>
          </label>

          <div className="flights-step-body is-focus">
            <StepBody
              id={step.id}
              departure={departure}
              arrivalLabel={arrivalLabel}
              hidden={hidden}
              onShowValues={showValues}
              nextPromo={nextPromo}
              now={now}
              ticket={answers.ticket}
              moveDate={answers.moveDate}
            />
          </div>

          <div className="flights-step-actions">
            <button
              type="button"
              className="btn ghost"
              disabled={stepIndex === 0}
              onClick={() => setStepIndex((value) => Math.max(0, value - 1))}
            >
              Anterior
            </button>
            <button
              type="button"
              className="btn"
              disabled={stepIndex >= FLIGHT_GUIDE_STEPS.length - 1}
              onClick={() => setStepIndex((value) => Math.min(FLIGHT_GUIDE_STEPS.length - 1, value + 1))}
            >
              Próximo
              <IconChevron />
            </button>
          </div>
        </section>
      ) : null}

      {tab === 'aeroportos' && !bought ? (
        <section className="flights-card" aria-label="Aeroportos">
          <h2>Aeroportos</h2>
          <p>
            Saída: <strong>{departure.label}</strong>. Chegada: <strong>{arrivalLabel}</strong>.
          </p>
          {departure.notas ? <p className="flights-note">{departure.notas}</p> : null}
          {departure.alsoCompare ? (
            <p className="flights-note">Vale comparar também com {departure.alsoCompare}.</p>
          ) : null}
          <h3>Cidades com voo direto para Portugal</h3>
          <div className="flights-table-wrap">
            <table className="flights-table">
              <thead>
                <tr>
                  <th>Cidade</th>
                  <th>Aeroporto</th>
                  <th>Companhia</th>
                </tr>
              </thead>
              <tbody>
                {VOOS_DIRETOS_PT.map((row) => (
                  <tr key={row.iata + row.cidade} className={row.iata === departure.iata ? 'is-you' : undefined}>
                    <td>{row.cidade}</td>
                    <td>{row.iata}</td>
                    <td>{row.companhia}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="flights-note">Referência de rotas ({VOOS_ATUALIZADO_EM}). Confirme no site da companhia.</p>
        </section>
      ) : null}

      {tab === 'mitos' && !bought ? (
        <section className="flights-card" aria-label="Mitos e fatos">
          <h2>Mitos e fatos</h2>
          <p className="lead">Abra só o que quiser conferir.</p>
          <div className="flights-faqs">
            {MYTHS.map((myth) => (
              <details key={myth.id} className="flights-faq">
                <summary>{myth.title}</summary>
                <p>{myth.text}</p>
              </details>
            ))}
          </div>
        </section>
      ) : null}

      {tab === 'embarque' && bought ? <PreBoardChecklist moveDate={answers.moveDate} now={now} /> : null}

      {tab === 'videos' ? (
        <section className="flights-card" aria-label="Vídeos">
          <h2>Vídeos</h2>
          <ul className="flights-videos">
            {FLIGHT_VIDEOS.slice(0, 3).map((video) => (
              <li key={video.id}>
                <div className="flights-embed">
                  <iframe
                    src={`https://www.youtube-nocookie.com/embed/${video.id}`}
                    title={video.title}
                    loading="lazy"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                    referrerPolicy="strict-origin-when-cross-origin"
                  />
                </div>
                <p>
                  {video.title}
                  {video.atualizado_em ? ` · atualizado em ${video.atualizado_em}` : ''}
                </p>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {tab === 'links' ? (
        <section className="flights-card" aria-label="Links oficiais">
          <h2>Links oficiais</h2>
          <ul className="help-links">
            {COMPANHIAS_LINKS.map((link) => (
              <li key={link.url}>
                <a href={link.url} target="_blank" rel="noopener noreferrer">
                  {link.label}
                </a>
              </li>
            ))}
            {COMPARADORES.map((link) => (
              <li key={link.url}>
                <a href={link.url} target="_blank" rel="noopener noreferrer">
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <p className="reserva-back">
        <Link className="btn ghost" to="/ajuda">
          Voltar à ajuda
          <IconChevron />
        </Link>
      </p>
    </div>
  )
}

function StepBody({ id, departure, arrivalLabel, hidden, onShowValues, nextPromo, now, ticket, moveDate }) {
  if (id === 'voo-1') {
    return (
      <p>
        Só compre antes do visto com tarifa que permita alteração. Nos vistos de residência pela Mobilidade
        CPLP, a passagem de volta está entre os documentos dispensados — confira a lista do seu visto.
      </p>
    )
  }
  if (id === 'voo-2') {
    return (
      <>
        <p>Pesquise 1 a 2 semanas para sentir o preço “normal” da sua rota.</p>
        <p>
          Referência ida e volta ({VOOS_ATUALIZADO_EM}): {showFare(3000, hidden)}–{showFare(4500, hidden)} na
          baixa/média temporada; {showFare(5000, hidden)}–{showFare(7000, hidden)} na alta. Valores mudam —
          use só como âncora.
        </p>
      </>
    )
  }
  if (id === 'voo-3') {
    return (
      <p>
        Saída sugerida: <strong>{departure.label}</strong>. Chegada sugerida: <strong>{arrivalLabel}</strong>.
        Compare ±3 dias e, se fizer sentido, um hub vizinho. A tabela completa está no card Aeroportos.
      </p>
    )
  }
  if (id === 'voo-4') {
    return (
      <>
        <p>A tarifa promocional pode durar poucas horas — deixe o alerta ligado.</p>
        <ul className="help-links">
          {COMPARADORES.map((link) => (
            <li key={link.url}>
              <a href={link.url} target="_blank" rel="noopener noreferrer">
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      </>
    )
  }
  if (id === 'voo-5') {
    return (
      <p>
        Antecedência de referência: 3 a 6 meses na baixa/média temporada; 6 a 9 meses para junho–agosto e
        feriados (Carnaval, Natal, Ano Novo). Março costuma ser o mês mais barato; voos noturnos tendem a sair
        mais em conta — sempre confira no calendário.
      </p>
    )
  }
  if (id === 'voo-6') {
    return <PromoCalendar nextPromo={nextPromo} now={now} />
  }
  if (id === 'voo-7') {
    return <BagCalculator hidden={hidden} onShowValues={onShowValues} />
  }
  if (id === 'voo-8') {
    return (
      <ul className="flights-bullets">
        <li>Mala extra além da franquia da tarifa.</li>
        <li>Deslocamento até o aeroporto (táxi, estacionamento, conexão doméstica).</li>
        <li>Horário de chegada: chegar de noite pode exigir uma diária a mais de hotel.</li>
      </ul>
    )
  }
  if (id === 'voo-9') {
    return (
      <>
        <p>Programas úteis: Smiles (emite TAP), LATAM Pass, Azul Fidelidade, TAP Miles&amp;Go.</p>
        <p>Setembro costuma ter janela de bônus de transferência — aniversário não garante promoção, é só atenção.</p>
      </>
    )
  }
  if (id === 'voo-10') {
    return (
      <>
        <ul className="flights-bullets">
          <li>Confirme o preço final no site da companhia.</li>
          <li>Nome igual ao do passaporte de cada passageiro.</li>
          <li>Comprar em reais no site brasileiro costuma evitar IOF de compra internacional.</li>
        </ul>
        <div className="flights-bought-box">
          <p className="eyebrow">Já comprou?</p>
          <h3>Já comprei — informar data da ida</h3>
          <FlightTicketPrompt ticket={ticket || ''} moveDate={moveDate || ''} compact hideAsk />
        </div>
      </>
    )
  }
  return null
}

function PromoCalendar({ nextPromo, now }) {
  const month = now.getMonth() + 1
  return (
    <>
      {nextPromo ? (
        <p className="flights-highlight">
          Próxima janela de atenção: <strong>{nextPromo.label}</strong> (
          {dateLabel(
            `${nextPromo.date.getFullYear()}-${String(nextPromo.date.getMonth() + 1).padStart(2, '0')}-${String(
              nextPromo.date.getDate(),
            ).padStart(2, '0')}`,
          )}
          ).
        </p>
      ) : null}
      <p className="flights-note">Aniversário não garante promoção — é janela de atenção.</p>
      <ul className="flights-promo-list">
        {PROMO_CALENDAR.map((event) => (
          <li key={event.id} className={event.month === month ? 'is-near' : undefined}>
            <span>
              {String(event.month).padStart(2, '0')}/{String(event.day).padStart(2, '0')}
            </span>
            {event.label}
          </li>
        ))}
      </ul>
    </>
  )
}

function BagCalculator({ hidden, onShowValues }) {
  const [fareLight, setFareLight] = useState('2800')
  const [bagExtra, setBagExtra] = useState('450')
  const [bags, setBags] = useState('1')
  const [fareWithBag, setFareWithBag] = useState('3400')
  const light = parseMoneyDigits(fareLight)
  const extra = parseMoneyDigits(bagExtra)
  const n = Math.max(0, Number(String(bags).replace(/\D/g, '')) || 0)
  const withBag = parseMoneyDigits(fareWithBag)
  const lightTotal = light + extra * n
  const cheaper = lightTotal <= withBag ? 'sem-mala' : 'com-mala'

  return (
    <div className="flights-bag">
      <p>
        Exemplo TAP (referência): Discount só mão; Basic e Classic com mala de 23 kg; Prime com 2 malas.
        Confirme a regra da tarifa no site.
      </p>
      {hidden ? (
        <button type="button" className="btn ghost" onClick={onShowValues}>
          {SHOW_VALUES_TO_EDIT}
        </button>
      ) : (
        <div className="flights-bag-grid">
          <label>
            Tarifa sem mala
            <input
              inputMode="numeric"
              value={fareLight ? formatMoneyInput(fareLight) : ''}
              onChange={(e) => setFareLight(String(parseMoneyDigits(e.target.value) || ''))}
            />
          </label>
          <label>
            Mala extra (cada)
            <input
              inputMode="numeric"
              value={bagExtra ? formatMoneyInput(bagExtra) : ''}
              onChange={(e) => setBagExtra(String(parseMoneyDigits(e.target.value) || ''))}
            />
          </label>
          <label>
            Nº de malas extras
            <input
              inputMode="numeric"
              value={bags}
              onChange={(e) => setBags(e.target.value.replace(/\D/g, '').slice(0, 2))}
            />
          </label>
          <label>
            Tarifa com mala inclusa
            <input
              inputMode="numeric"
              value={fareWithBag ? formatMoneyInput(fareWithBag) : ''}
              onChange={(e) => setFareWithBag(String(parseMoneyDigits(e.target.value) || ''))}
            />
          </label>
        </div>
      )}
      <p>
        Sem mala + extras: <strong>{showFare(lightTotal, hidden)}</strong>
        {' · '}
        Com mala na tarifa: <strong>{showFare(withBag, hidden)}</strong>
      </p>
      <p className="flights-highlight">
        {cheaper === 'sem-mala'
          ? 'Neste exemplo, a opção sem mala + extras sai mais barata.'
          : 'Neste exemplo, a tarifa com mala inclusa sai mais barata.'}{' '}
        Use só como referência — o site da companhia manda.
      </p>
    </div>
  )
}

function PreBoardChecklist({ moveDate, now }) {
  const items = useMemo(() => {
    if (!moveDate) return []
    return [
      {
        id: 'd30',
        due: addDays(moveDate, -30),
        title: '30 dias antes',
        text: 'Conferir validade do passaporte e do visto; seguro ou CDAM; pesar e organizar malas pela franquia.',
      },
      {
        id: 'd7',
        due: addDays(moveDate, -7),
        title: '7 dias antes',
        text: 'Separar pasta de mão com passaporte, visto, documentos apostilados, comprovantes de meios e moradia (impressos e digitais).',
      },
      {
        id: 'd2',
        due: addDays(moveDate, -2),
        title: 'Antes do embarque',
        text: 'Confira quando a companhia libera o check-in do seu voo e revise o horário de embarque.',
      },
      {
        id: 'd0',
        due: moveDate,
        title: 'No dia',
        text: 'Chegar 3 h antes; documentos na bagagem de mão, nunca na mala despachada.',
      },
    ]
      .map((item) => ({ ...item, days: daysUntil(item.due, now) }))
      .sort((a, b) => a.due.localeCompare(b.due))
  }, [moveDate, now])

  return (
    <section className="flights-card" aria-label="Checklist pré-embarque">
      <h2>Checklist pré-embarque</h2>
      <p>
        Ida em <strong>{dateLabel(moveDate)}</strong>. Destaque nos que vencem nos próximos 7 dias.
      </p>
      <ul className="flights-preboard">
        {items.map((item) => {
          const soon = item.days >= 0 && item.days <= 7
          const past = item.days < 0
          return (
            <li key={item.id} className={soon ? 'is-soon' : past ? 'is-past' : undefined}>
              <div>
                <strong>{item.title}</strong>
                <span>
                  {dateLabel(item.due)}
                  {soon ? ' · nos próximos 7 dias' : past ? ' · prazo passou' : ''}
                </span>
              </div>
              <p>{item.text}</p>
            </li>
          )
        })}
      </ul>
      <p className="flights-note">
        Precisa alterar a data? <Link to="/plano">Volte ao plano</Link>.
      </p>
      <FlightTicketPrompt ticket="sim" moveDate={moveDate} compact hideAsk />
    </section>
  )
}
