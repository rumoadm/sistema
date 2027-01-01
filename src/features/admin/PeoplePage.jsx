import { useState } from 'react'
import { Link } from 'react-router-dom'
import { countries, countryOf } from '../../data/countries'
import { billingLabel } from '../../lib/billing'
import { billingByUser, loadBilling, loadUsers } from './data'
import { toMillis } from './metrics'
import { useLoad } from './hooks'
import { LoadState } from './parts'
import { formatDate } from './period'
import { formState } from './formProgress'
import { planStage } from './stage'

const PAGE = 20

export function PeoplePage() {
  const state = useLoad('users', async () => {
    const [users, billing] = await Promise.all([loadUsers(), loadBilling()])
    return { users, billing: billingByUser(billing) }
  })

  return (
    <div className="page admin-page">
      <p className="eyebrow">Painel administrativo</p>
      <h1>Pessoas</h1>
      <LoadState state={state}>{(data) => <People users={data.users} billing={data.billing} />}</LoadState>
    </div>
  )
}

function People({ users, billing }) {
  const [search, setSearch] = useState('')
  const [country, setCountry] = useState('')
  const [stage, setStage] = useState('')
  const [form, setForm] = useState('')
  const [page, setPage] = useState(0)

  const term = search.trim().toLocaleLowerCase('pt-BR')
  const rows = users
    .map((user) => ({ ...user, stage: planStage(user), form: formState(user), created: toMillis(user.createdAt) }))
    .filter((user) => {
      if (term && !`${user.name} ${user.email} ${user.phone || ''}`.toLocaleLowerCase('pt-BR').includes(term)) return false
      const destination = user.plan?.countryCode || user.intake?.countryCode
      if (country === 'nenhum' && destination) return false
      if (country && country !== 'nenhum' && destination !== country) return false
      if (stage && user.stage.id !== stage) return false
      if (form && user.form.id !== form) return false
      return true
    })
    .sort((a, b) => (b.created ?? 0) - (a.created ?? 0))

  const pages = Math.max(1, Math.ceil(rows.length / PAGE))
  const current = Math.min(page, pages - 1)
  const visible = rows.slice(current * PAGE, current * PAGE + PAGE)

  function update(setter) {
    return (event) => {
      setter(event.target.value)
      setPage(0)
    }
  }

  return (
    <>
      <section className="filters" aria-label="Filtros">
        <label className="filter-search">
          <span>Buscar</span>
          <input type="search" placeholder="Nome ou e-mail" value={search} onChange={update(setSearch)} />
        </label>
        <label>
          <span>Destino</span>
          <select value={country} onChange={update(setCountry)}>
            <option value="">Todos</option>
            {countries.map((item) => (
              <option key={item.code} value={item.code}>
                {item.name}
              </option>
            ))}
            <option value="nenhum">Sem destino</option>
          </select>
        </label>
        <label>
          <span>Etapa</span>
          <select value={stage} onChange={update(setStage)}>
            <option value="">Todas</option>
            <option value="sem-plano">Sem plano</option>
            <option value="andamento">Plano em andamento</option>
            <option value="concluido">Checklist concluído</option>
          </select>
        </label>
        <label>
          <span>Formulário</span>
          <select value={form} onChange={update(setForm)}>
            <option value="">Todos</option>
            <option value="done">Concluíram</option>
            <option value="draft">Em andamento</option>
            <option value="none">Não começaram</option>
          </select>
        </label>
      </section>

      <p className="admin-note">
        {rows.length} {rows.length === 1 ? 'pessoa' : 'pessoas'}. A assinatura mostra a situação gravada pelo Mercado
        Pago.
      </p>

      <div className="table-wrap">
        <table className="people">
          <thead>
            <tr>
              <th scope="col">Pessoa</th>
              <th scope="col">Cadastro</th>
              <th scope="col">Destino</th>
              <th scope="col">Formulário</th>
              <th scope="col">Etapa do plano</th>
              <th scope="col">Assinatura</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((user) => (
              <tr key={user.id}>
                <td data-label="Pessoa">
                  <Link to={`/admin/pessoas/${user.id}`}>{user.name || 'Sem nome'}</Link>
                  <small>{user.email}</small>
                </td>
                <td data-label="Cadastro">{user.created ? formatDate(new Date(user.created)) : 'Sem data'}</td>
                <td data-label="Destino">{countryOf(user.plan?.countryCode || user.intake?.countryCode)?.name || '—'}</td>
                <td data-label="Formulário">{user.form.label}</td>
                <td data-label="Etapa do plano">{user.stage.label}</td>
                <td data-label="Assinatura">
                  <span className="tag">{billingLabel(billing[user.id]?.status)}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {visible.length === 0 ? <p className="admin-empty">Ninguém encontrado com esses filtros.</p> : null}
      </div>

      {pages > 1 ? (
        <nav className="pager" aria-label="Páginas">
          <button type="button" className="btn ghost" disabled={current === 0} onClick={() => setPage(current - 1)}>
            Anterior
          </button>
          <span>
            Página {current + 1} de {pages}
          </span>
          <button
            type="button"
            className="btn ghost"
            disabled={current >= pages - 1}
            onClick={() => setPage(current + 1)}
          >
            Próxima
          </button>
        </nav>
      ) : null}
    </>
  )
}
