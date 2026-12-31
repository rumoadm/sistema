import { useState } from 'react'
import { countries } from '../../data/countries'
import { loadBilling, loadCoverage, loadEvents, loadUsers } from './data'
import { activePlans, delta, destinations, funnel, personResolver, signups, signupsByDay, visits } from './metrics'
import { percent, useLoad, usePeriod } from './hooks'
import { Bars, Coverage, Delta, LoadState, PeriodFilter, Stat } from './parts'
import { addDays, formatDate, formatDateTime, todayBR } from './period'

const codes = countries.map((country) => country.code)
const NO_REVENUE = 'Ainda sem histórico de cobranças confirmadas.'

export function OverviewPage() {
  const period = usePeriod()
  const { range } = period
  const state = useLoad(`${range.start.getTime()}|${range.end.getTime()}`, async () => {
    const loadedAt = new Date()
    const [users, events, since, billing] = await Promise.all([
      loadUsers(),
      loadEvents(range.prevStart, loadedAt),
      loadCoverage(),
      loadBilling(),
    ])
    return { users, events, since, loadedAt, billing }
  })

  return (
    <div className="page admin-page">
      <p className="eyebrow">Painel administrativo</p>
      <h1>Visão geral</h1>
      <PeriodFilter period={period} />
      <LoadState state={state}>{(data) => <Overview data={data} range={range} />}</LoadState>
    </div>
  )
}

function Overview({ data, range }) {
  const { users, events, since, loadedAt, billing } = data
  const active = billing.filter((item) => item.status === 'authorized').length
  const pending = billing.filter((item) => item.status === 'pending').length
  const now = signups(users, range.start, range.end)
  const before = signups(users, range.prevStart, range.prevEnd)
  const comparable = now.undated === 0
  const resolve = personResolver(events, users)
  const visit = visits(events, users, range.start, range.end)
  const eventsComparable = since != null && since <= range.prevStart.getTime()

  return (
    <>
      <section className="admin-section" aria-labelledby="indicadores">
        <h2 id="indicadores">Indicadores</h2>
        <div className="stats-grid">
          <Stat title="Novos cadastros" value={now.count} definition="Pessoas que criaram conta no período.">
            {comparable ? (
              <Delta value={delta(now.count, before.count)} previous={before.count} />
            ) : (
              <p className="coverage">
                {now.undated} {now.undated === 1 ? 'conta antiga ainda não tem' : 'contas antigas ainda não têm'} data de
                cadastro. A data entra no próximo acesso da pessoa.
              </p>
            )}
          </Stat>
          <Stat
            title="Novos pagantes"
            unavailable={NO_REVENUE}
            definition="Pessoas cujo primeiro pagamento foi confirmado pelo provedor no período."
          />
          <Stat
            title="Assinaturas ativas"
            value={active}
            definition="Assinaturas autorizadas agora, inclusive quem ainda está no teste de 7 dias."
          />
          <Stat
            title="Aguardando pagamento"
            value={pending}
            definition="Checkouts abertos que ainda não foram autorizados."
          />
          <Stat
            title="Renovações pagas"
            unavailable={NO_REVENUE}
            definition="Cobranças recorrentes confirmadas no período, com o número de assinantes distintos que renovaram."
          />
          <Stat
            title="Receita recebida"
            unavailable={NO_REVENUE}
            definition="Pagamentos confirmados menos reembolsos processados no período, por moeda, sem as taxas do provedor."
          />
        </div>
        <DayChart rows={signupsByDay(users, range.from, range.to, addDays, todayBR)} />
      </section>

      <section className="admin-section" aria-labelledby="funil">
        <h2 id="funil">Funil de conversão</h2>
        <Coverage since={since} start={range.start} />
        <div className="funnel-wrap">
          <article className="panel visits">
            <h3>Visitou a página</h3>
            <p className="stat-value">{since == null ? '—' : visit.visitors}</p>
            <p className="stat-def">
              Navegadores distintos que abriram a página inicial. {visit.fromVisit} deles criaram conta neste período. A
              ligação entre visita e conta vale para cadastros feitos a partir da coleta.
            </p>
          </article>
          <Funnel steps={funnel(users, events, range.start, range.end)} paid={active} />
        </div>
        <p className="admin-note">
          O funil acompanha quem criou conta no período e conta cada pessoa uma vez, na ordem das etapas. Hoje a escolha
          do país já abre a primeira pergunta do formulário, então as duas etapas andam juntas.
        </p>
        <article className="panel muted">
          <h3>Cadastro → primeiro pagamento (janela de 7 dias)</h3>
          <p className="stat-off">{NO_REVENUE}</p>
          <p className="stat-def">
            Cada grupo de novos cadastros será acompanhado por 7 dias quando o histórico de cobranças existir. Grupos com
            menos de 7 dias aparecem como incompletos.
          </p>
        </article>
      </section>

      <Destinations events={events} users={users} resolve={resolve} range={range} since={since} />

      <p className="admin-note">
        Atualizado em {formatDateTime(loadedAt)}.{' '}
        {eventsComparable
          ? 'Eventos com base de comparação no período anterior.'
          : since != null
            ? `Eventos coletados desde ${formatDate(new Date(since))}, sem base completa para comparar com o período anterior.`
            : ''}
      </p>
    </>
  )
}

function DayChart({ rows }) {
  if (rows.length < 2) return null
  const max = Math.max(1, ...rows.map((row) => row.count))
  const showLabels = rows.length <= 14
  return (
    <section className="panel" aria-labelledby="cadastros-dia">
      <h3 id="cadastros-dia">Cadastros por dia</h3>
      <p className="stat-def">Cada coluna é um dia do período, no fuso de Brasília. A altura segue a quantidade de contas criadas.</p>
      <div className="day-chart" role="list">
        {rows.map((row) => (
          <div key={row.date} className="day-col" role="listitem" title={`${row.short}: ${row.count}`}>
            <span style={{ height: row.count ? `${(row.count / max) * 100}%` : '0' }} />
            {showLabels ? <strong>{row.count}</strong> : null}
            {showLabels ? <small>{row.short}</small> : null}
          </div>
        ))}
      </div>
    </section>
  )
}

function Funnel({ steps, paid }) {
  const top = Math.max(1, steps[0].count)
  const last = steps[steps.length - 1]
  return (
    <ol className="funnel">
      {steps.map((step, index) => {
        const next = steps[index + 1]
        return (
          <li key={step.id}>
            <div className="funnel-row">
              <span className="funnel-label">{step.label}</span>
              <span className="funnel-track" aria-hidden="true">
                <span className="funnel-fill" style={{ width: `${(step.count / top) * 100}%` }} />
              </span>
              <strong>{step.count}</strong>
            </div>
            {next ? <p className="funnel-rate">{percent(next.count, step.count)} seguem para a próxima etapa</p> : null}
          </li>
        )
      })}
      <li>
        <div className="funnel-row">
          <span className="funnel-label">Assinatura ativa</span>
          <span className="funnel-track" aria-hidden="true">
            <span className="funnel-fill" style={{ width: `${(paid / top) * 100}%` }} />
          </span>
          <strong>{paid}</strong>
        </div>
        <p className="funnel-rate">
          {percent(paid, last.count)} das contas com plano estão com assinatura ativa agora. O número não segue só o
          grupo deste período.
        </p>
      </li>
    </ol>
  )
}

function Destinations({ events, users, resolve, range, since }) {
  const [tab, setTab] = useState('explored')
  const rows = destinations(events, resolve, range.start, range.end, codes).sort((a, b) => b[tab] - a[tab])
  const active = activePlans(users, codes)

  return (
    <section className="admin-section" aria-labelledby="destinos">
      <h2 id="destinos">Destinos</h2>
      <Coverage since={since} start={range.start} />
      <div className="panel">
        <div className="tabs" role="tablist" aria-label="Tipo de contagem">
          <button type="button" role="tab" aria-selected={tab === 'explored'} onClick={() => setTab('explored')}>
            Explorados
          </button>
          <button type="button" role="tab" aria-selected={tab === 'chosen'} onClick={() => setTab('chosen')}>
            Escolhidos
          </button>
        </div>
        <p className="stat-def">
          {tab === 'explored'
            ? 'Pessoas distintas que abriram a página do país no período.'
            : 'Pessoas distintas que confirmaram o país para montar um plano no período.'}
        </p>
        <Bars rows={rows} value={tab} countries={countries} />
        <table className="mini-table">
          <thead>
            <tr>
              <th scope="col">País</th>
              <th scope="col">Planos gerados no período</th>
              <th scope="col">Planos ativos hoje</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.code}>
                <td>{countries.find((country) => country.code === row.code)?.name}</td>
                <td>{row.plans}</td>
                <td>{active[row.code]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}
