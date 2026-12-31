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
  MILHAS_ATUALIZADO_EM,
  MILHAS_CARTOES,
  MILHAS_CUIDADOS,
  MILHAS_MILHEIRO_REF,
  MILHAS_PROGRAMAS,
  MILHAS_SIM,
  MILHAS_STEPS,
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

function partyWho(answers) {
  if (Array.isArray(answers.partyWho)) return answers.partyWho
  if (answers.party === 'conjuge') return ['conjuge']
  if (answers.party === 'filhos') return ['filhos']
  if (answers.party === 'ambos') return ['conjuge', 'filhos']
  return []
}

function partyLabel(answers) {
  const who = partyWho(answers)
  if (!who.length) {
    if (answers.party === 'so' || answers.party === 'sozinho' || Array.isArray(answers.partyWho)) return 'só você'
    return ''
  }
  const labels = { conjuge: 'cônjuge', filhos: 'filhos', pai: 'pai', mae: 'mãe' }
  return `você e ${who.map((id) => labels[id]).filter(Boolean).join(', ')}`
}

/** Nº de viajantes a partir do formulário (filhos = answers.kids). */
function partyTravelerCount(answers) {
  const who = partyWho(answers)
  const kids = Math.max(0, Number(answers.kids) || 0)
  if (!who.length && !answers.party && !Array.isArray(answers.partyWho)) return 2
  let count = 1
  if (who.includes('conjuge')) count += 1
  if (who.includes('filhos')) count += kids || 1
  if (who.includes('pai')) count += 1
  if (who.includes('mae')) count += 1
  return count
}

function showFareCents(value, hidden) {
  if (value == null || value === '') return '—'
  if (hidden) return 'R$ ••••'
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits: 2,
  })
    .format(Number(value) || 0)
    .replace(/\s/g, ' ')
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
        { id: 'milhas', title: 'Milhas', text: 'Pagar menos com pontos.' },
        { id: 'videos', title: 'Vídeos', text: 'Referências em vídeo.' },
        { id: 'links', title: 'Links', text: 'Companhias e comparadores.' },
      ]
    : [
        { id: 'roteiro', title: 'Roteiro de compra', text: 'Um passo de cada vez.' },
        { id: 'aeroportos', title: 'Aeroportos', text: 'Saída, chegada e diretos.' },
        { id: 'mitos', title: 'Mitos e fatos', text: 'O que ajuda de verdade.' },
        { id: 'milhas', title: 'Milhas', text: 'Pagar menos com pontos.' },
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

      {tab === 'milhas' ? (
        <MilesTab
          answers={answers}
          hidden={hidden}
          onShowValues={showValues}
        />
      ) : null}

      {tab === 'embarque' && bought ? <PreBoardChecklist moveDate={answers.moveDate} now={now} /> : null}

      {tab === 'videos' ? (
        <section className="flights-card" aria-label="Vídeos">
          <h2>Vídeos</h2>
          <p className="lead">Tutoriais de milhas e emissão · referências de {MILHAS_ATUALIZADO_EM}.</p>
          <ul className="flights-videos">
            {FLIGHT_VIDEOS.map((video) => (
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
      <>
        <p>
          Turismo curto (até 90 dias): com passaporte brasileiro em geral <strong>não precisa de visto</strong>{' '}
          para entrar em Portugal. Isso é visita — não autoriza morar nem trabalhar.
        </p>
        <p>
          Se o plano é <strong>mudar de país</strong> (trabalho, estudos, reunificação, D7, Mobilidade CPLP,
          etc.), aí sim costuma precisar de <strong>visto de residência</strong>. Só compre a passagem
          definitiva depois da aprovação — ou antes, com tarifa que permita remarcar sem prejuízo.
        </p>
        <p>
          Na Mobilidade CPLP, a passagem de volta costuma estar entre os documentos dispensados; confira
          sempre a lista do seu tipo de visto.
        </p>
      </>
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
        <p>
          Se a mudança ainda não é para já, acumular milhas (ou pontos) pode baixar bastante o custo da
          passagem — às vezes mais do que caçar promoção na última hora.
        </p>
        <p>
          Programas úteis para Brasil → Portugal: Smiles (emite TAP), LATAM Pass, Azul Fidelidade e TAP
          Miles&amp;Go. Cartão com pontos e transferência para o programa costuma ser o caminho mais
          rápido.
        </p>
        <p>
          A aba <strong>Milhas</strong> tem a conta completa, tabela por programa e a calculadora
          “Milhas ou dinheiro?”.
        </p>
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

function MilesTab({ answers, hidden, onShowValues }) {
  const travelers = partyTravelerCount(answers)
  const who = partyLabel(answers) || `${travelers} viajante${travelers > 1 ? 's' : ''}`
  const cashTotal = MILHAS_SIM.cashOneWay * travelers
  const azulTotal = MILHAS_SIM.azulOneWay * travelers
  const saved = Math.max(0, cashTotal - azulTotal)
  const savedPct = cashTotal ? Math.round((saved / cashTotal) * 100) : 0
  const smilesCost =
    (MILHAS_SIM.smilesBadExampleMiles / 1000) * MILHAS_SIM.smilesBadExampleMilheiro +
    MILHAS_SIM.smilesBadExampleTax

  return (
    <section className="flights-card flights-miles" aria-label="Milhas">
      <h2>Milhas</h2>
      <p className="lead">Pagar menos com pontos.</p>
      <p className="flights-note">Referências de {MILHAS_ATUALIZADO_EM} — valores mudam; confira no programa.</p>

      <h3>Como funciona, em 4 passos</h3>
      <ol className="flights-miles-steps">
        {MILHAS_STEPS.map((step, index) => (
          <li key={step.title}>
            <strong>
              {index + 1}. {step.title}
            </strong>
            <p>
              {step.text}
              {step.url ? (
                <>
                  {' '}
                  <a href={step.url} target="_blank" rel="noopener noreferrer">
                    Saiba mais
                  </a>
                </>
              ) : null}
            </p>
          </li>
        ))}
      </ol>
      <p>
        A conta que decide tudo:{' '}
        <strong>custo em R$ = (milhas ÷ 1.000) × valor do milheiro + taxas</strong>. Se der menos que o
        preço em dinheiro, vale a pena.
      </p>
      <p className="flights-note">
        Valor de referência do milheiro ({MILHAS_ATUALIZADO_EM}):{' '}
        {MILHAS_MILHEIRO_REF.map((row, index) => (
          <span key={row.programa}>
            {index ? ' · ' : null}
            {row.programa} até {showFare(row.max, hidden)}
          </span>
        ))}
        . Não compare um programa com outro: o mesmo R$ pode ser caro na Azul e barato na LATAM.
      </p>

      <h3>Milhas ou dinheiro?</h3>
      <MilesCalculator hidden={hidden} onShowValues={onShowValues} />

      <h3>Quantas milhas custa Portugal</h3>
      <p className="flights-note">Econômica, por pessoa, por trecho · {MILHAS_ATUALIZADO_EM}.</p>
      <div className="flights-table-wrap">
        <table className="flights-table">
          <thead>
            <tr>
              <th>Programa</th>
              <th>Quanto custa</th>
              <th>Observação</th>
            </tr>
          </thead>
          <tbody>
            {MILHAS_PROGRAMAS.map((row) => (
              <tr key={row.programa}>
                <td>{row.programa}</td>
                <td>{row.custo}</td>
                <td>{row.nota}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h3>Simulação para quem viaja ({who})</h3>
      <p className="flights-note">Só ida · {travelers} pessoa{travelers > 1 ? 's' : ''} · referências de {MILHAS_ATUALIZADO_EM}.</p>
      <ul className="flights-bullets">
        <li>
          Em dinheiro: novembro costuma ser o mês mais barato para só ida, com média de{' '}
          {showFare(MILHAS_SIM.cashOneWay, hidden)} por pessoa. Para o grupo:{' '}
          <strong>{showFare(cashTotal, hidden)}</strong>.
        </li>
        <li>
          Com pontos Azul: a passagem pode sair perto de {showFare(MILHAS_SIM.azulOneWay, hidden)} por
          pessoa (pontos + taxas). Para o grupo: <strong>{showFare(azulTotal, hidden)}</strong>.
        </li>
        <li>
          Economia estimada: cerca de <strong>{showFare(saved, hidden)}</strong> (≈ {savedPct}%).
        </li>
        <li>
          Na alta temporada a diferença cresce: julho e setembro são os meses mais caros, com ida e volta
          a {showFare(MILHAS_SIM.highSeasonRoundTripJul, hidden)} e{' '}
          {showFare(MILHAS_SIM.highSeasonRoundTripSep, hidden)} (referência por pesquisa).
        </li>
        <li>
          Quando não vale: a Smiles do exemplo ({MILHAS_SIM.smilesBadExampleMiles.toLocaleString('pt-BR')}{' '}
          milhas × {showFare(MILHAS_SIM.smilesBadExampleMilheiro, hidden)} +{' '}
          {showFareCents(MILHAS_SIM.smilesBadExampleTax, hidden)}) sai por uns{' '}
          <strong>{showFareCents(smilesCost, hidden)}</strong> — mais cara que pagar em dinheiro. Por isso
          a conta importa.
        </li>
      </ul>

      <h3>Cartões por perfil</h3>
      <p className="flights-note">
        Informação de mercado, não recomendação financeira. Cartão de milhas só compensa para quem paga a
        fatura inteira.
      </p>
      <div className="flights-miles-cards">
        {MILHAS_CARTOES.map((card) => (
          <article key={card.id} className="flights-miles-card">
            <h4>{card.title}</h4>
            <p>{card.text}</p>
          </article>
        ))}
      </div>
      <p className="flights-highlight">
        Detalhe que importa para Portugal: a parceria Livelo ↔ TAP Miles&amp;Go acabou. Para juntar milhas
        TAP, o caminho mais simples hoje é pelo Átomos (C6).
      </p>

      <h3>Cuidados</h3>
      <div className="flights-faqs">
        {MILHAS_CUIDADOS.map((item) => (
          <details key={item.title} className="flights-faq">
            <summary>{item.title}</summary>
            <p>
              {item.text}
              {item.url ? (
                <>
                  {' '}
                  <a href={item.url} target="_blank" rel="noopener noreferrer">
                    Fonte
                  </a>
                </>
              ) : null}
            </p>
          </details>
        ))}
      </div>
    </section>
  )
}

function MilesCalculator({ hidden, onShowValues }) {
  const [miles, setMiles] = useState('73000')
  const [milheiro, setMilheiro] = useState('13')
  const [taxas, setTaxas] = useState('60')
  const [cash, setCash] = useState('2143')
  const milesN = Math.max(0, Number(String(miles).replace(/\D/g, '')) || 0)
  const milheiroN = parseMoneyDigits(milheiro)
  const taxasN = parseMoneyDigits(taxas)
  const cashN = parseMoneyDigits(cash)
  const cost = (milesN / 1000) * milheiroN + taxasN
  const worth = cost > 0 && cashN > 0 && cost < cashN

  return (
    <div className="flights-bag flights-miles-calc">
      <p className="flights-note">
        Custo = (milhas ÷ 1.000) × milheiro + taxas. Compare com o preço em dinheiro do mesmo trecho.
      </p>
      {hidden ? (
        <button type="button" className="btn ghost" onClick={onShowValues}>
          {SHOW_VALUES_TO_EDIT}
        </button>
      ) : (
        <div className="flights-bag-grid flights-miles-grid">
          <label>
            Milhas / pontos
            <input
              inputMode="numeric"
              value={miles}
              onChange={(e) => setMiles(e.target.value.replace(/\D/g, '').slice(0, 8))}
            />
          </label>
          <label>
            Valor do milheiro (R$)
            <input
              inputMode="numeric"
              value={milheiro ? formatMoneyInput(milheiro) : ''}
              onChange={(e) => setMilheiro(String(parseMoneyDigits(e.target.value) || ''))}
            />
          </label>
          <label>
            Taxas (R$)
            <input
              inputMode="numeric"
              value={taxas ? formatMoneyInput(taxas) : ''}
              onChange={(e) => setTaxas(String(parseMoneyDigits(e.target.value) || ''))}
            />
          </label>
          <label>
            Preço em dinheiro (R$)
            <input
              inputMode="numeric"
              value={cash ? formatMoneyInput(cash) : ''}
              onChange={(e) => setCash(String(parseMoneyDigits(e.target.value) || ''))}
            />
          </label>
        </div>
      )}
      <p>
        Custo em milhas: <strong>{showFareCents(cost, hidden)}</strong>
        {' · '}
        Em dinheiro: <strong>{showFare(cashN, hidden)}</strong>
      </p>
      <p className="flights-highlight">
        {cashN <= 0 || cost <= 0
          ? 'Preencha milhas, milheiro, taxas e o preço em dinheiro para comparar.'
          : worth
            ? 'Vale a pena: o custo em milhas fica menor que pagar em dinheiro.'
            : 'Neste exemplo, pagar em dinheiro sai mais barato (ou empatado).'}
      </p>
    </div>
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
