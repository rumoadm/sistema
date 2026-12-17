import { Flag } from '../../components/Flag'
import { PRESETS, formatDateTime, formatRange, todayBR } from './period'

export function PeriodFilter({ period }) {
  const { preset, custom, range, choose } = period
  const today = todayBR()

  return (
    <section className="admin-period" aria-label="Período">
      <div className="period-chips" role="group" aria-label="Escolha o período">
        {PRESETS.map((item) => (
          <button
            key={item.id}
            type="button"
            className={preset === item.id ? 'chip on' : 'chip'}
            aria-pressed={preset === item.id}
            onClick={() => choose(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>
      {preset === 'custom' ? (
        <div className="period-dates">
          <label>
            <span>De</span>
            <input
              type="date"
              value={custom.from}
              max={today}
              onChange={(event) => event.target.value && choose('custom', { ...custom, from: event.target.value })}
            />
          </label>
          <label>
            <span>Até</span>
            <input
              type="date"
              value={custom.to}
              max={today}
              onChange={(event) => event.target.value && choose('custom', { ...custom, to: event.target.value })}
            />
          </label>
        </div>
      ) : null}
      <p className="period-range">
        {formatRange(range.start, range.end)} <span>· horário de Brasília</span>
      </p>
    </section>
  )
}

export function LoadState({ state, children }) {
  if (state.error) {
    return (
      <p className="admin-error" role="alert">
        {state.error}
      </p>
    )
  }
  if (!state.data) return <p className="admin-loading">Carregando os dados…</p>
  return children(state.data)
}

export function Delta({ value, previous }) {
  if (value == null) return null
  const text = value > 0 ? `+${value}%` : `${value}%`
  return (
    <span className={value > 0 ? 'delta up' : value < 0 ? 'delta down' : 'delta'}>
      {text} <small>vs {previous} no período anterior</small>
    </span>
  )
}

export function Stat({ title, value, definition, children, unavailable }) {
  return (
    <article className={unavailable ? 'stat unavailable' : 'stat'}>
      <h3>{title}</h3>
      {unavailable ? <p className="stat-off">{unavailable}</p> : <p className="stat-value">{value}</p>}
      {children}
      <p className="stat-def">{definition}</p>
    </article>
  )
}

export function Coverage({ since, start }) {
  if (since == null) {
    return <p className="coverage off">Dados ainda indisponíveis: a coleta começa no próximo acesso ao site.</p>
  }
  if (since > start.getTime()) {
    return <p className="coverage">Cobertura parcial: eventos registrados desde {formatDateTime(new Date(since))}.</p>
  }
  return null
}

export function Bars({ rows, value, countries }) {
  const max = Math.max(1, ...rows.map((row) => row[value]))
  return (
    <ul className="bars">
      {rows.map((row) => {
        const country = countries.find((item) => item.code === row.code)
        return (
          <li key={row.code}>
            <span className="bars-name">
              <Flag code={row.code} />
              {country?.name || row.code}
            </span>
            <span className="bars-track" aria-hidden="true">
              <span className="bars-fill" style={{ width: `${(row[value] / max) * 100}%` }} />
            </span>
            <strong>{row[value]}</strong>
          </li>
        )
      })}
    </ul>
  )
}
