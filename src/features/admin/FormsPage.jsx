import { Link } from 'react-router-dom'
import { loadUsers } from './data'
import { formSummary } from './formProgress'
import { useLoad } from './hooks'
import { LoadState } from './parts'

export function FormsPage() {
  const state = useLoad('formularios', loadUsers)

  return (
    <div className="page admin-page">
      <p className="eyebrow">Painel</p>
      <h1>Formulários</h1>
      <LoadState state={state}>{(users) => <Forms users={users} />}</LoadState>
    </div>
  )
}

function Forms({ users }) {
  const forms = formSummary(users)
  const open = forms.waiting.filter((user) => user.form.id === 'draft')

  return (
    <>
      <section className="metric-hero" aria-label="Situação do formulário">
        <article className="metric-card">
          <h2>Concluíram</h2>
          <p>{forms.done}</p>
        </article>
        <article className="metric-card">
          <h2>Em andamento</h2>
          <p>{forms.draft}</p>
        </article>
        <article className="metric-card">
          <h2>Não começaram</h2>
          <p>{forms.none}</p>
        </article>
      </section>

      <section className="admin-section" aria-labelledby="onde-param">
        <h2 id="onde-param">Onde pararam</h2>
        <p className="metric-lead">
          {forms.none >= forms.draft && forms.none > 0
            ? `${forms.none} ainda não começaram`
            : forms.topStop
              ? forms.topStop.label
              : 'Ninguém no meio do formulário'}
        </p>
        {forms.stopped.length ? (
          <div className="panel">
            <ul className="stop-bars">
              {forms.stopped.map((row) => (
                <li key={row.label}>
                  <span>{row.label}</span>
                  <b>
                    <i style={{ width: `${(row.count / forms.stopped[0].count) * 100}%` }} />
                  </b>
                  <strong>{row.count}</strong>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <p className="admin-empty">Ninguém parou no meio do formulário.</p>
        )}
      </section>

      <section className="admin-section" aria-labelledby="ainda-nao">
        <h2 id="ainda-nao">Em andamento</h2>
        {open.length ? (
          <div className="table-wrap">
            <table className="people">
              <thead>
                <tr>
                  <th scope="col">Pessoa</th>
                  <th scope="col">Onde está</th>
                </tr>
              </thead>
              <tbody>
                {open.map((user) => (
                  <tr key={user.id}>
                    <td data-label="Pessoa">
                      <Link to={`/admin/pessoas/${user.id}`}>{user.name || 'Sem nome'}</Link>
                      <small>{user.email}</small>
                    </td>
                    <td data-label="Onde está">{user.form.label}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="admin-empty">Ninguém está no meio do formulário.</p>
        )}
      </section>
    </>
  )
}
