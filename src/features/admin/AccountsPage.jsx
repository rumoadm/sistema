import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { loadUsers } from './data'
import { useLoad } from './hooks'
import { LoadState } from './parts'
import { AccountTools } from './AccountTools'

export function AccountsPage() {
  const state = useLoad('contas', loadUsers)

  return (
    <div className="page admin-page">
      <p className="eyebrow">Painel</p>
      <h1>Contas</h1>
      <LoadState state={state}>{(users) => <Accounts users={users} />}</LoadState>
    </div>
  )
}

function Accounts({ users }) {
  const [search, setSearch] = useState('')
  const [picked, setPicked] = useState('')
  const [emails, setEmails] = useState({})

  const term = search.trim().toLocaleLowerCase('pt-BR')
  const rows = useMemo(
    () =>
      users
        .map((user) => ({ ...user, email: emails[user.id] || user.email }))
        .filter((user) => !term || `${user.name} ${user.email}`.toLocaleLowerCase('pt-BR').includes(term))
        .sort((a, b) => (a.name || '').localeCompare(b.name || '', 'pt-BR')),
    [users, emails, term],
  )
  const current = rows.find((user) => user.id === picked) || null

  return (
    <>
      <section className="filters" aria-label="Buscar conta">
        <label className="filter-search">
          <span>Buscar</span>
          <input
            type="search"
            placeholder="Nome ou e-mail"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </label>
      </section>

      <div className="account-pick">
        <div className="table-wrap">
          <table className="people">
            <thead>
              <tr>
                <th scope="col">Pessoa</th>
                <th scope="col">E-mail</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((user) => (
                <tr key={user.id} className={user.id === picked ? 'is-picked' : undefined}>
                  <td data-label="Pessoa">
                    <button
                      type="button"
                      className="account-choose"
                      aria-pressed={user.id === picked}
                      onClick={() => setPicked(user.id)}
                    >
                      {user.name || 'Sem nome'}
                    </button>
                  </td>
                  <td data-label="E-mail">{user.email || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {rows.length === 0 ? <p className="admin-empty">Ninguém encontrado.</p> : null}
        </div>

        {current ? (
          <div>
            <p className="admin-note">
              <Link to={`/admin/pessoas/${current.id}`}>{current.name || 'Sem nome'}</Link>
            </p>
            <AccountTools
              key={current.id}
              uid={current.id}
              email={current.email}
              onEmail={(email) => setEmails((atual) => ({ ...atual, [current.id]: email }))}
            />
          </div>
        ) : (
          <p className="admin-empty">Escolha uma pessoa para enviar o link ou trocar o e-mail.</p>
        )}
      </div>
    </>
  )
}
