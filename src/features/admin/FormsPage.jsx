import { useState } from 'react'
import { countries } from '../../data/countries'
import { pathForm } from '../../lib/track'
import { loadCoverage, loadEvents, loadUsers } from './data'
import { usePeriod, useLoad } from './hooks'
import { PAUSE_HOURS, formRows, personResolver } from './metrics'
import { Coverage, LoadState, PeriodFilter } from './parts'

export function FormsPage() {
  const period = usePeriod()
  const { range } = period
  const state = useLoad(`forms|${range.start.getTime()}|${range.end.getTime()}`, async () => {
    const loadedAt = new Date()
    const [users, events, since] = await Promise.all([loadUsers(), loadEvents(range.start, loadedAt), loadCoverage()])
    return { users, events, since, loadedAt }
  })

  return (
    <div className="page admin-page">
      <p className="eyebrow">Painel administrativo</p>
      <h1>Formulários</h1>
      <PeriodFilter period={period} />
      <LoadState state={state}>{(data) => <Forms data={data} range={range} />}</LoadState>
    </div>
  )
}

function Forms({ data, range }) {
  const [country, setCountry] = useState('')
  const [device, setDevice] = useState('')
  const [version, setVersion] = useState('')
  const { users, events, since, loadedAt } = data
  const resolve = personResolver(events, users)
  const versions = [...new Set(events.map((event) => event.formVersion).filter(Boolean))]
  const rows = formRows(events, resolve, pathForm.questions, {
    start: range.start,
    end: range.end,
    now: loadedAt,
    country,
    device,
    version,
  })

  return (
    <section className="admin-section" aria-labelledby="onde-param">
      <h2 id="onde-param">Onde as pessoas param</h2>
      <Coverage since={since} start={range.start} />
      <section className="filters" aria-label="Filtros do formulário">
        <label>
          <span>País</span>
          <select value={country} onChange={(event) => setCountry(event.target.value)}>
            <option value="">Todos</option>
            {countries.map((item) => (
              <option key={item.code} value={item.code}>
                {item.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span>Dispositivo</span>
          <select value={device} onChange={(event) => setDevice(event.target.value)}>
            <option value="">Todos</option>
            <option value="computador">Computador</option>
            <option value="celular">Celular</option>
          </select>
        </label>
        <label>
          <span>Versão do formulário</span>
          <select value={version} onChange={(event) => setVersion(event.target.value)}>
            <option value="">Todas</option>
            {(versions.length ? versions : [pathForm.version]).map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>
      </section>

      <div className="table-wrap">
        <table className="people form-table">
          <thead>
            <tr>
              <th scope="col">Pergunta</th>
              <th scope="col">Viram</th>
              <th scope="col">Responderam</th>
              <th scope="col">Avançaram</th>
              <th scope="col">Sem avançar</th>
              <th scope="col">Pausa de {PAUSE_HOURS} h</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <td data-label="Pergunta">
                  {row.label}
                  <small>
                    {pathForm.id} · {row.id}
                  </small>
                </td>
                <td data-label="Viram">{row.viewed}</td>
                <td data-label="Responderam">{row.answered}</td>
                <td data-label="Avançaram">{row.advanced}</td>
                <td data-label="Sem avançar">{row.waiting}</td>
                <td data-label={`Pausa de ${PAUSE_HOURS} h`}>
                  {row.pauseRate == null ? (
                    <span className="muted-text">Ninguém completou a janela</span>
                  ) : (
                    `${row.pauseRate}% (${row.paused} de ${row.matured})`
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="admin-note">
        Cada pergunta conta só quem chegou a ela no período. “Sem avançar” inclui quem ainda pode continuar. A pausa
        considera só quem viu a pergunta há mais de {PAUSE_HOURS} horas e ficou {PAUSE_HOURS} horas sem nenhuma ação
        nela. Se a pessoa voltar e avançar, sai da pausa.
      </p>
      <p className="admin-note">
        Hoje o formulário tem uma pergunta: a escolha do caminho, logo depois do país. Os eventos guardam só que houve
        uma resposta, sem o conteúdo.
      </p>
    </section>
  )
}
