import { Link } from 'react-router-dom'
import { countryOf } from '../../data/countries'
import { loadUsers } from './data'
import { useLoad } from './hooks'
import { LoadState } from './parts'

const billing = [
  { title: 'Primeiros pagamentos', text: 'Primeira cobrança confirmada pelo provedor para cada pessoa.' },
  { title: 'Renovações', text: 'Cobranças recorrentes confirmadas e assinantes distintos que renovaram.' },
  { title: 'Cobranças pendentes', text: 'Cobranças criadas e ainda não confirmadas. Não entram como pagamento.' },
  { title: 'Cancelamentos', text: 'Pedidos de cancelamento, com a data de encerramento efetivo.' },
  { title: 'Reembolsos', text: 'Valores devolvidos, descontados da receita do período em que foram processados.' },
]

export function BillingPage() {
  const state = useLoad('assinantes', loadUsers)

  return (
    <div className="page admin-page">
      <p className="eyebrow">Painel administrativo</p>
      <h1>Assinaturas e receita</h1>
      <LoadState state={state}>{(users) => <Subscribers users={users} />}</LoadState>
      <p className="admin-error soft">
        Receita, renovações e cancelamentos ficam indisponíveis até a cobrança estar integrada. A lista de contas acima
        é real: hoje nenhuma delas é assinante.
      </p>

      <section className="admin-section" aria-labelledby="cobranca">
        <h2 id="cobranca">Estados de cobrança</h2>
        <div className="stats-grid">
          {billing.map((item) => (
            <article key={item.title} className="stat unavailable">
              <h3>{item.title}</h3>
              <p className="stat-off">Aguardando integração</p>
              <p className="stat-def">{item.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="admin-section" aria-labelledby="acesso">
        <h2 id="acesso">Estados de acesso ao produto</h2>
        <div className="stats-grid">
          <article className="stat unavailable">
            <h3>Com acesso</h3>
            <p className="stat-off">Aguardando integração</p>
            <p className="stat-def">Assinatura paga ou cancelada que ainda está dentro do ciclo pago.</p>
          </article>
          <article className="stat unavailable">
            <h3>Sem acesso</h3>
            <p className="stat-off">Aguardando integração</p>
            <p className="stat-def">Ciclo encerrado após cancelamento, reembolso ou falta de pagamento.</p>
          </article>
        </div>
        <p className="admin-note">
          Cobrança e acesso ficam separados: uma pessoa pode ter cancelado e ainda ter acesso até o fim do ciclo.
        </p>
      </section>
    </div>
  )
}

function Subscribers({ users }) {
  const rows = [...users].sort((a, b) => (a.name || '').localeCompare(b.name || '', 'pt-BR'))
  return (
    <section className="admin-section" aria-labelledby="assinantes">
      <h2 id="assinantes">Assinantes</h2>
      <p className="admin-note">
        {rows.length} {rows.length === 1 ? 'conta' : 'contas'}. Nenhuma é assinante: a cobrança ainda não está
        integrada. Quando o pagamento existir, esta lista separa teste, pago e cancelado.
      </p>
      <div className="table-wrap">
        <table className="people">
          <thead>
            <tr>
              <th scope="col">Pessoa</th>
              <th scope="col">Destino</th>
              <th scope="col">Situação</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((user) => (
              <tr key={user.id}>
                <td data-label="Pessoa">
                  <Link to={`/admin/pessoas/${user.id}`}>{user.name || 'Sem nome'}</Link>
                  <small>{user.email}</small>
                </td>
                <td data-label="Destino">{countryOf(user.plan?.countryCode || user.intake?.countryCode)?.name || '—'}</td>
                <td data-label="Situação">
                  <span className="tag">Sem cobrança</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length === 0 ? <p className="admin-empty">Nenhuma conta ainda.</p> : null}
      </div>
    </section>
  )
}
