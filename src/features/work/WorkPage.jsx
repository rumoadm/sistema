import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useSession } from '../../app/useSession.jsx'
import { countryOf } from '../../data/countries'
import { cidadePtById } from '../../data/cidades-pt'
import { IconBriefcase, IconChevron } from '../../components/Icons'
import { atualizarQuadro, garantirQuadro, patchIntakeAnswers, saveIntake, startActionPlan } from '../../lib/session'
import { COLUNA_FAZER, cardsDaColuna, novoId, quadroDaLista, quadroVazio } from '../plan/board'
import { WorkCenarioPage } from './WorkCenarioPage'
import { workHelp } from './workHelp'
import './work.css'

function WorkPageAtual({ country, answers, destinationCity }) {
  const help = workHelp(answers, country, destinationCity)

  return (
    <div className="page work">
      <p className="eyebrow">
        Meu plano <span aria-hidden="true">/</span> {country.name}
      </p>
      <header className="work-head">
        <div>
          <span className="work-badge" aria-hidden="true">
            <IconBriefcase />
          </span>
          <h1>Ajuda com trabalho</h1>
          <p className="lead">{help.lead}</p>
        </div>
        <Link className="btn ghost" to={`/paises/${country.code}?editar=1`}>
          Ajustar respostas
          <IconChevron />
        </Link>
      </header>

      <article className="work-hero">
        <p className="eyebrow">{help.route}</p>
        <h2>{help.headline}</h2>
        {help.focus ? <p className="work-focus">Com base no formulário: {help.focus}</p> : null}
      </article>

      {help.sections?.map((section) => (
        <section key={section.title} className="work-section">
          <h3>{section.title}</h3>
          {section.paragraphs?.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </section>
      ))}

      {help.actions?.length ? (
        <section className="work-section">
          <h3>Checklist</h3>
          <ol className="work-actions">
            {help.actions.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ol>
        </section>
      ) : null}

      {help.tip ? <p className="work-tip">{help.tip}</p> : null}

      {help.links?.length ? (
        <section className="work-section">
          <h3>Links oficiais</h3>
          <ul className="work-links">
            {help.links.map((item) => (
              <li key={item.url}>
                <a href={item.url} target="_blank" rel="noopener noreferrer">
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  )
}

export function WorkPage() {
  const user = useSession()
  const country = countryOf(user.plan?.countryCode || user.intake?.countryCode)
  const answers = user.intake?.answers || {}
  const destinationCity = cidadePtById(user.plan?.destinationCityId)

  useEffect(() => {
    if (country?.code === 'PT') return
    document.title = 'Trabalho · Rumo'
  }, [country?.code])

  if (!country) {
    return (
      <div className="page work">
        <h1>Ajuda com trabalho</h1>
        <p className="lead">Escolha um destino para personalizar a ajuda com a sua rota.</p>
        <Link className="btn" to="/paises">
          Ver destinos
        </Link>
      </div>
    )
  }

  if (country.code !== 'PT') {
    return <WorkPageAtual country={country} answers={answers} destinationCity={destinationCity} />
  }

  async function guardar(nextAnswers) {
    const intake = {
      ...(user.intake || {}),
      countryCode: user.intake?.countryCode || country.code,
      answers: { ...nextAnswers, trabalhoPassos: null },
      status: 'done',
      updatedAt: new Date().toISOString(),
    }
    const saved = await saveIntake(intake, { force: true })
    if (!saved.ok) return saved
    return startActionPlan(country.code, nextAnswers)
  }

  async function guardarProgresso(trabalhoPassos) {
    return patchIntakeAnswers({ trabalhoPassos })
  }

  async function guardarNegocio(negocio) {
    return patchIntakeAnswers({
      negocio,
      venture: negocio.negocio || answers.venture || '',
      ventureKnown: negocio.negocio ? 'sim' : answers.ventureKnown,
    })
  }

  async function adicionarTarefas(titulos) {
    let board = user.plan?.board?.version === 1 ? user.plan.board : null
    if (!board) {
      board = quadroDaLista(user.plan || {}) || quadroVazio()
      const criado = await garantirQuadro(board)
      if (!criado.ok) return criado
    }
    const existentes = new Set(
      Object.values(board.cards || {}).map((card) => String(card.title || '').trim().toLocaleLowerCase('pt-BR')),
    )
    const colunaId = board.columns?.[COLUNA_FAZER] ? COLUNA_FAZER : Object.keys(board.columns || {})[0]
    if (!colunaId) return { ok: false, error: 'Não deu para achar a coluna do quadro.' }
    const campos = {}
    let ordem = cardsDaColuna(board, colunaId).length
    let adicionadas = 0
    titulos.forEach((titulo) => {
      const nome = String(titulo || '').trim()
      if (!nome || existentes.has(nome.toLocaleLowerCase('pt-BR'))) return
      const id = novoId('card')
      campos[`cards.${id}`] = {
        title: nome.slice(0, 120),
        description: '',
        labelId: board.labels?.eti_trabalho ? 'eti_trabalho' : '',
        due: '',
        columnId: colunaId,
        order: ordem,
        checklist: [],
        createdAt: new Date().toISOString(),
      }
      existentes.add(nome.toLocaleLowerCase('pt-BR'))
      ordem += 1
      adicionadas += 1
    })
    if (!adicionadas) return { ok: true, adicionadas: 0 }
    const salvo = await atualizarQuadro(campos)
    if (!salvo.ok) return salvo
    return { ok: true, adicionadas }
  }

  return (
    <WorkCenarioPage
      answers={answers}
      country={country}
      destinationCity={destinationCity}
      onSave={guardar}
      onProgress={guardarProgresso}
      onPerfil={guardarNegocio}
      onTarefas={adicionarTarefas}
    />
  )
}
