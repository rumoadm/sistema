import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { intakeFacts } from '../action/plan'
import { countryOf } from '../../data/countries'
import { billingLabel } from '../../lib/billing'
import { requestPasswordReset } from '../../lib/session'
import { loadPerson } from './data'
import { toMillis } from './metrics'
import { useLoad } from './hooks'
import { LoadState } from './parts'
import { formatDate, formatDateTime } from './period'
import { planStage } from './stage'

const LABELS = {
  page_view: 'Abriu a página inicial',
  signup: 'Criou a conta',
  country_view: 'Abriu a página do país',
  country_choose: 'Escolheu o país',
  form_view: 'Viu a pergunta do caminho',
  form_answer: 'Respondeu a pergunta do caminho',
  form_advance: 'Avançou no formulário',
  plan_created: 'Gerou o plano',
}

export function PersonPage() {
  const { id } = useParams()
  const state = useLoad(`pessoa|${id}`, () => loadPerson(id))

  return (
    <div className="page admin-page">
      <p className="eyebrow">
        <Link to="/admin/pessoas">Pessoas</Link>
      </p>
      <LoadState state={state}>{(data) => <Person data={data} />}</LoadState>
    </div>
  )
}

function Intake({ intake }) {
  const facts = intakeFacts(intake?.answers)
  return (
    <section className="admin-section" aria-labelledby="ficha">
      <h2 id="ficha">Respostas do formulário</h2>
      {facts.length ? (
        <>
          <p className="admin-note">
            {countryOf(intake.countryCode)?.name || intake.countryCode}
            {intake.status === 'draft' ? ' · em andamento' : ''}
            {intake.updatedAt
              ? ` · ${intake.status === 'draft' ? 'salvo' : 'respondido'} em ${formatDateTime(new Date(intake.updatedAt))}`
              : ''}
          </p>
          <dl className="intake-facts">
            {facts.map((fact) => (
              <div key={fact.label}>
                <dt>{fact.label}</dt>
                <dd>{fact.value}</dd>
              </div>
            ))}
          </dl>
        </>
      ) : (
        <p className="admin-empty">Esta pessoa ainda não respondeu o formulário do plano de ação.</p>
      )}
    </section>
  )
}

function ResetPassword({ email }) {
  const [state, setState] = useState('idle')
  const [message, setMessage] = useState('')

  async function send() {
    setState('busy')
    const result = await requestPasswordReset(email)
    if (result.ok) {
      setState('sent')
      setMessage(`Link enviado para ${email}. A pessoa escolhe a senha nova.`)
      return
    }
    setState('error')
    setMessage(result.error)
  }

  return (
    <section className="admin-section" aria-labelledby="senha">
      <h2 id="senha">Redefinir senha</h2>
      <p className="admin-note">O link vai para o e-mail da pessoa. A senha nova ela escolhe. Este painel não mostra a senha.</p>
      {state === 'sent' ? <p className="coverage">{message}</p> : null}
      {state === 'error' ? <p className="form-error">{message}</p> : null}
      {state === 'sent' ? null : (
        <button type="button" className="btn" disabled={state === 'busy' || !email} onClick={send}>
          {state === 'busy' ? 'Enviando…' : 'Enviar link de redefinir senha'}
        </button>
      )}
    </section>
  )
}

function Person({ data }) {
  const { user, events, billing } = data
  if (!user) return <p className="admin-empty">Esta pessoa não foi encontrada.</p>

  const created = toMillis(user.createdAt)
  const timeline = events
    .map((event) => ({ ...event, ms: toMillis(event.at) }))
    .filter((event) => event.ms != null)
  if (created && !timeline.some((event) => event.type === 'signup')) {
    timeline.push({ id: 'cadastro', type: 'signup', ms: created })
  }
  const planAt = toMillis(user.plan?.createdAt)
  if (planAt && !timeline.some((event) => event.type === 'plan_created')) {
    timeline.push({ id: 'plano', type: 'plan_created', ms: planAt, country: user.plan.countryCode })
  }
  timeline.sort((a, b) => b.ms - a.ms)

  return (
    <>
      <h1>{user.name || 'Sem nome'}</h1>
      <p className="lead">{user.email}</p>
      <div className="stats-grid person-facts">
        <article className="stat">
          <h3>Cadastro</h3>
          <p className="stat-value small">{created ? formatDate(new Date(created)) : 'Sem data'}</p>
        </article>
        <article className="stat">
          <h3>Destino</h3>
          <p className="stat-value small">
            {countryOf(user.plan?.countryCode || user.intake?.countryCode)?.name || 'Sem destino'}
          </p>
        </article>
        <article className="stat">
          <h3>Etapa do plano</h3>
          <p className="stat-value small">{planStage(user).label}</p>
        </article>
        <article className="stat">
          <h3>Telefone</h3>
          <p className="stat-value small">{user.phone || '—'}</p>
        </article>
        <article className="stat">
          <h3>Assinatura</h3>
          <p className="stat-value small">{billingLabel(billing?.status)}</p>
          <p className="stat-def">
            {billing?.status === 'authorized'
              ? 'Acesso liberado. O teste de 7 dias e a mensalidade de R$ 19,90 ficam no Mercado Pago.'
              : 'O acesso ao produto depende de uma assinatura autorizada.'}
          </p>
        </article>
      </div>

      <Intake intake={user.intake} />
      <ResetPassword email={user.email} />

      <section className="admin-section" aria-labelledby="linha-do-tempo">
        <h2 id="linha-do-tempo">Linha do tempo</h2>
        {timeline.length ? (
          <ol className="timeline">
            {timeline.map((event) => (
              <li key={event.id}>
                <time>{formatDateTime(new Date(event.ms))}</time>
                <span>
                  {LABELS[event.type] || event.type}
                  {event.country ? ` · ${countryOf(event.country)?.name || event.country}` : ''}
                  {event.device ? ` · ${event.device}` : ''}
                </span>
              </li>
            ))}
          </ol>
        ) : (
          <p className="admin-empty">Nenhum evento registrado para esta pessoa ainda.</p>
        )}
        <p className="admin-note">
          Os eventos mostram que houve uma resposta, sem o conteúdo dela. A coleta de eventos começou com o painel; ações
          anteriores não aparecem.
        </p>
      </section>
    </>
  )
}
