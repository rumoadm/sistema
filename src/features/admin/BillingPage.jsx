import { Link } from 'react-router-dom'
import { countryOf } from '../../data/countries'
import { billingLabel } from '../../lib/billing'
import { billingByUser, loadBilling, loadUsers } from './data'
import { useLoad } from './hooks'
import { LoadState, Stat } from './parts'

const pendingRevenue = [
  { title: 'Primeiros pagamentos', text: 'Primeira cobrança confirmada pelo provedor para cada pessoa.' },
  { title: 'Renovações', text: 'Cobranças recorrentes confirmadas e assinantes distintos que renovaram.' },
  { title: 'Receita recebida', text: 'Pagamentos confirmados menos reembolsos, sem as taxas do Mercado Pago.' },
]

async function loadSubscribers() {
  const [users, billing] = await Promise.all([loadUsers(), loadBilling()])
  return { users, billing: billingByUser(billing), records: billing }
}

export function BillingPage() {
  const state = useLoad('assinantes', loadSubscribers)

  return (
    <div className="page admin-page">
      <p className="eyebrow">Painel administrativo</p>
      <h1>Assinaturas e receita</h1>
      <LoadState state={state}>{(data) => <Subscribers data={data} />}</LoadState>
    </div>
  )
}

function countStatus(records, status) {
  return records.filter((item) => item.status === status).length
}

function Subscribers({ data }) {
  const { users, billing, records } = data
  const rows = [...users].sort((a, b) => (a.name || '').localeCompare(b.name || '', 'pt-BR'))
  const active = countStatus(records, 'authorized')
  const pending = countStatus(records, 'pending')
  const paused = countStatus(records, 'paused')
  const cancelled = countStatus(records, 'cancelled')
  const none = users.filter((user) => !billing[user.id]).length

  return (
    <>
      <section className="admin-section" aria-labelledby="estados">
        <h2 id="estados">Situação atual</h2>
        <div className="stats-grid">
          <Stat title="Ativas" value={active} definition="Assinaturas autorizadas no Mercado Pago, inclusive no teste de 7 dias." />
          <Stat title="Aguardando pagamento" value={pending} definition="Checkout aberto e ainda sem autorização." />
          <Stat title="Pausadas" value={paused} definition="Assinatura pausada. O acesso ao produto fica bloqueado." />
          <Stat title="Canceladas" value={cancelled} definition="Assinatura encerrada no Mercado Pago." />
          <Stat title="Sem cobrança" value={none} definition="Contas que ainda não abriram uma assinatura." />
        </div>
      </section>

      <section className="admin-section" aria-labelledby="assinantes">
        <h2 id="assinantes">Assinantes</h2>
        <p className="admin-note">
          {rows.length} {rows.length === 1 ? 'conta' : 'contas'}. A situação vem do Mercado Pago: teste e assinatura
          paga aparecem como “Ativa” enquanto o acesso estiver liberado.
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
                    <span className="tag">{billingLabel(billing[user.id]?.status)}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {rows.length === 0 ? <p className="admin-empty">Nenhuma conta ainda.</p> : null}
        </div>
      </section>

      <p className="admin-error soft">
        Receita, renovações e reembolsos ainda não entram neste painel. Por enquanto o Rumo guarda só a situação da
        assinatura, a R$ 19,90 por mês depois de 7 dias de teste.
      </p>

      <section className="admin-section" aria-labelledby="cobranca">
        <h2 id="cobranca">Receita</h2>
        <div className="stats-grid">
          {pendingRevenue.map((item) => (
            <article key={item.title} className="stat unavailable">
              <h3>{item.title}</h3>
              <p className="stat-off">Ainda sem histórico de cobranças</p>
              <p className="stat-def">{item.text}</p>
            </article>
          ))}
        </div>
      </section>
    </>
  )
}
