import { Link } from 'react-router-dom'
import { loadBilling, loadUsers } from './data'
import { billingSummary, formSummary } from './formProgress'
import { signups, signupsByDay } from './metrics'
import { useLoad, usePeriod } from './hooks'
import { LoadState, PeriodFilter } from './parts'
import { addDays, todayBR } from './period'

export function OverviewPage() {
  const period = usePeriod()
  const { range } = period
  const state = useLoad(`${range.start.getTime()}|${range.end.getTime()}`, async () => {
    const [users, billing] = await Promise.all([loadUsers(), loadBilling()])
    return { users, billing }
  })

  return (
    <div className="page admin-page">
      <p className="eyebrow">Painel</p>
      <h1>Métricas</h1>
      <PeriodFilter period={period} />
      <LoadState state={state}>{(data) => <Overview data={data} range={range} />}</LoadState>
    </div>
  )
}

function Overview({ data, range }) {
  const { users, billing } = data
  const forms = formSummary(users)
  const money = billingSummary(users, billing)
  const novos = signups(users, range.start, range.end)
  const days = signupsByDay(users, range.from, range.to, addDays, todayBR)

  return (
    <>
      <section className="metric-hero" aria-label="Números principais">
        <Metric title="Cadastros" value={forms.total} note={`${novos.count} no período`} />
        <Metric title="Terminaram" value={forms.done} note={`${forms.draft} em andamento`} />
        <Metric title="Pagamentos" value="—" note="Ainda não registrados" />
        <Metric title="Assinaturas ativas" value={money.active} note={`${money.pending} aguardando`} />
        <Metric title="Cancelaram" value={money.cancelled} note={`${money.paused} pausadas`} />
      </section>

      <section className="admin-section metric-split" aria-labelledby="cadastros-dia">
        <div className="panel">
          <h2 id="cadastros-dia">Cadastros por dia</h2>
          <DayChart rows={days} />
        </div>
        <div className="panel">
          <h2>Formulário</h2>
          <Donut
            parts={[
              { label: 'Concluíram', value: forms.done, tone: 'menta' },
              { label: 'Em andamento', value: forms.draft, tone: 'amanhecer' },
              { label: 'Não começaram', value: forms.none, tone: 'neutro' },
            ]}
          />
        </div>
      </section>

      <section className="admin-section metric-split" aria-labelledby="paradas">
        <div className="panel">
          <h2 id="paradas">Onde a maioria parou</h2>
          <p className="metric-lead">
            {forms.none >= forms.draft && forms.none > 0
              ? `${forms.none} ainda não começaram`
              : forms.topStop
                ? forms.topStop.label
                : 'Ninguém parado'}
          </p>
          {forms.stopped.length ? (
            <StopBars rows={forms.stopped} />
          ) : (
            <p className="admin-empty">Ninguém parou no meio do formulário.</p>
          )}
        </div>
        <div className="panel">
          <h2>Assinaturas</h2>
          <StopBars
            rows={[
              { label: 'Ativas', count: money.active },
              { label: 'Aguardando', count: money.pending },
              { label: 'Pausadas', count: money.paused },
              { label: 'Canceladas', count: money.cancelled },
              { label: 'Sem cobrança', count: money.none },
            ]}
          />
          <p className="stat-def">Pagamentos confirmados ainda não entram. O painel mostra a situação da assinatura.</p>
        </div>
      </section>

      <section className="admin-section" aria-labelledby="terminaram">
        <h2 id="terminaram">Quem terminou o formulário</h2>
        {forms.finished.length ? (
          <ul className="done-list">
            {forms.finished.map((user) => (
              <li key={user.id}>
                <Link to={`/admin/pessoas/${user.id}`}>{user.name || 'Sem nome'}</Link>
                <span>{user.email}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="admin-empty">Ninguém terminou o formulário ainda.</p>
        )}
      </section>
    </>
  )
}

function Metric({ title, value, note }) {
  return (
    <article className="metric-card">
      <h2>{title}</h2>
      <p>{value}</p>
      <span>{note}</span>
    </article>
  )
}

function DayChart({ rows }) {
  const max = Math.max(1, ...rows.map((row) => row.count))
  const showLabels = rows.length <= 14
  return (
    <div className="day-chart" role="list">
      {rows.map((row) => (
        <div key={row.date} className="day-col" role="listitem" title={`${row.short}: ${row.count}`}>
          <span style={{ height: row.count ? `${(row.count / max) * 100}%` : '0' }} />
          {showLabels ? <strong>{row.count}</strong> : null}
          {showLabels ? <small>{row.short}</small> : null}
        </div>
      ))}
    </div>
  )
}

function Donut({ parts }) {
  const total = Math.max(1, parts.reduce((sum, part) => sum + part.value, 0))
  const radius = 42
  const circle = 2 * Math.PI * radius
  const slices = parts.map((part, index) => {
    const before = parts.slice(0, index).reduce((sum, item) => sum + item.value, 0)
    return { ...part, length: (part.value / total) * circle, offset: (before / total) * circle }
  })
  return (
    <div className="donut-wrap">
      <svg className="donut" viewBox="0 0 120 120" role="img" aria-label="Situação do formulário">
        <circle cx="60" cy="60" r={radius} className="donut-track" />
        {slices.map((part) => (
          <circle
            key={part.label}
            cx="60"
            cy="60"
            r={radius}
            className={`donut-part ${part.tone}`}
            strokeDasharray={`${part.length} ${circle - part.length}`}
            strokeDashoffset={-part.offset}
          />
        ))}
      </svg>
      <ul className="donut-legend">
        {parts.map((part) => (
          <li key={part.label}>
            <i className={part.tone} />
            <span>{part.label}</span>
            <strong>{part.value}</strong>
          </li>
        ))}
      </ul>
    </div>
  )
}

function StopBars({ rows }) {
  const max = Math.max(1, ...rows.map((row) => row.count))
  return (
    <ul className="stop-bars">
      {rows.map((row) => (
        <li key={row.label}>
          <span>{row.label}</span>
          <b>
            <i style={{ width: `${(row.count / max) * 100}%` }} />
          </b>
          <strong>{row.count}</strong>
        </li>
      ))}
    </ul>
  )
}
