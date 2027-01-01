import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useSessionState } from '../../app/useSession.jsx'
import { Flag } from '../../components/Flag'
import { countries, countryOf } from '../../data/countries'
import { DOC_STATUS } from '../../lib/format'
import {
  compararProduto,
  formatPesoSalario,
  poderCompraDados,
} from '../../lib/poderCompra'
import { track } from '../../lib/track'
import { scrollToSection, startPath } from './links'
import { SiteFrame } from './Site'

const sample = (() => {
  const country = countryOf('PT')
  const path = country.paths.find((item) => item.id === 'remoto')
  const done = ['encaixe', 'oficial']
  const tasks = path.tasks.slice(0, 4).map((task) => ({
    ...task,
    state: done.includes(task.id) ? 'done' : task.id === 'passaporte' ? 'next' : 'todo',
  }))
  const documents = [
    { id: 'passaporte', status: 'andamento' },
    { id: 'antecedentes', status: 'pendente' },
    { id: 'renda', status: 'pendente' },
  ].map((item) => ({ ...path.documents.find((document) => document.id === item.id), status: item.status }))
  return {
    country,
    path,
    tasks,
    documents,
    next: tasks.find((task) => task.state === 'next'),
    done: done.length,
    total: path.tasks.length,
  }
})()

const OPCOES_COMPRA = [
  { id: 'iphone', rotulo: 'iPhone' },
  { id: 'nike-m', rotulo: 'Tênis' },
  { id: 'sauvage', rotulo: 'Perfume' },
]

const passos = [
  { id: 'situacao', title: 'Conte sua situação' },
  { id: 'plano', title: 'Receba seu plano' },
  { id: 'avanco', title: 'Avance um passo por vez' },
]

const resolve = [
  {
    id: 'trabalho',
    pergunta: 'Vou trabalhar com quê?',
    frase: 'Veja setores, vagas e o que dizer à empresa.',
  },
  {
    id: 'reserva',
    pergunta: 'Quanto preciso juntar?',
    frase: 'Monte sua reserva mês a mês.',
  },
  {
    id: 'visto',
    pergunta: 'Qual visto combina comigo?',
    frase: 'Entenda as opções para o seu caso.',
  },
  {
    id: 'comeco',
    pergunta: 'Por onde eu começo?',
    frase: 'Siga um passo de cada vez.',
  },
]

const perguntas = [
  {
    id: 'visto',
    pergunta: 'O Rumo garante meu visto?',
    resposta: 'Não. Ele organiza seu plano e mostra as fontes oficiais.',
  },
  {
    id: 'decisao',
    pergunta: 'Preciso já saber o que quero?',
    resposta: 'Não. Você pode começar pela opção "Ainda decidindo".',
  },
  {
    id: 'fontes',
    pergunta: 'De onde vêm as informações?',
    resposta: 'De fontes oficiais e estudos, com a data da consulta.',
  },
]

export function LandingPage() {
  const { user } = useSessionState()
  const { hash } = useLocation()
  const start = startPath(user)
  const acao = user ? 'Abrir meu plano' : 'Começar meu plano'

  useEffect(() => {
    document.title = 'Rumo · Do sonho ao próximo passo.'
    track('page_view')
  }, [])

  useEffect(() => {
    if (hash) scrollToSection(hash.slice(1))
  }, [hash])

  return (
    <SiteFrame>
      <div className="lp">
        <section className="lp-hero">
          <img
            className="lp-hero-foto"
            src={`${import.meta.env.BASE_URL}paises/portugal.jpg`}
            alt=""
          />
          <div className="lp-hero-copy">
            <p className="lp-tag">Do sonho ao próximo passo.</p>
            <h1>Seu plano para morar fora começa aqui.</h1>
            <p className="lp-lead">
              Descubra quanto custa, com o que trabalhar e o que fazer primeiro. Tudo em um plano feito para você.
            </p>
            <div className="lp-hero-actions">
              <Link className="btn lp-btn" to={start}>
                {acao}
              </Link>
              <Link className="lp-text-link" to="/paises/PT/sobre">
                Explorar Portugal
                <Arrow />
              </Link>
            </div>
          </div>
          <PlanPreview />
        </section>

        <Comparacao />

        <section className="lp-section" aria-labelledby="resolve-titulo">
          <h2 id="resolve-titulo">O que você resolve no Rumo</h2>
          <div className="lp-resolve">
            {resolve.map((item) => (
              <article key={item.id} className="lp-resolve-card">
                <MiniTela id={item.id} />
                <h3>{item.pergunta}</h3>
                <p>{item.frase}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="lp-section lp-section-curta" id="como-funciona" aria-labelledby="como-funciona-titulo">
          <h2 id="como-funciona-titulo">Como funciona</h2>
          <ol className="lp-steps">
            {passos.map((step, index) => (
              <li key={step.id} className="lp-step">
                <span className="lp-step-number" aria-hidden="true">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <h3>{step.title}</h3>
              </li>
            ))}
          </ol>
        </section>

        <section className="lp-section" id="destinos" aria-labelledby="destinos-titulo">
          <h2 id="destinos-titulo">Destinos</h2>
          <div className="lp-dests">
            {countries.map((country) => (
              <DestinationCard key={country.code} country={country} />
            ))}
          </div>
        </section>

        <section className="lp-section lp-section-curta" aria-labelledby="faq-titulo">
          <h2 id="faq-titulo">Perguntas frequentes</h2>
          <div className="lp-faq">
            {perguntas.map((item) => (
              <details key={item.id} className="lp-faq-item">
                <summary>{item.pergunta}</summary>
                <p>{item.resposta}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="lp-closing" aria-labelledby="fechamento-titulo">
          <h2 id="fechamento-titulo">Comece pelo primeiro passo.</h2>
          <Link className="btn lp-btn lp-btn-light" to={start}>
            {acao}
          </Link>
          {user ? null : (
            <p>
              <Link to="/entrar">Já tem conta? Entrar</Link>
            </p>
          )}
        </section>
      </div>
    </SiteFrame>
  )
}

function Comparacao() {
  const dados = poderCompraDados()
  const [produtoId, setProdutoId] = useState('iphone')
  const produto = dados.produtos.find((item) => item.id === produtoId) || dados.produtos[0]
  const cmp = compararProduto(produto)
  const maior = cmp.estado === 'ok' ? Math.max(cmp.pctBR, cmp.pctPT) : 0

  return (
    <section className="lp-section lp-section-curta" id="bolso" aria-labelledby="bolso-titulo">
      <h2 id="bolso-titulo">Quanto pesa no bolso?</h2>
      <div className="lp-opcoes" role="radiogroup" aria-label="Produto da comparação">
        {OPCOES_COMPRA.map((opcao) => (
          <label key={opcao.id} className="lp-opcao">
            <input
              type="radio"
              name="lp-produto"
              checked={produtoId === opcao.id}
              onChange={() => setProdutoId(opcao.id)}
            />
            <span>{opcao.rotulo}</span>
          </label>
        ))}
      </div>
      {cmp.estado === 'ok' ? (
        <article className="lp-compra">
          <div className="lp-compra-topo">
            <img
              src={`${import.meta.env.BASE_URL}${String(produto.foto || 'produtos/placeholder.svg').replace(/^\//, '')}`}
              alt=""
            />
            <div>
              <h3>{produto.nome}</h3>
              <p>{produto.versao}</p>
            </div>
          </div>
          <LinhaSalario
            code="BR"
            label="Brasil"
            peso={rotuloSalario(cmp.pctBR)}
            width={maior > 0 ? (cmp.pctBR / maior) * 100 : 0}
            barClass="is-br"
          />
          <LinhaSalario
            code="PT"
            label="Portugal"
            peso={rotuloSalario(cmp.pctPT)}
            width={maior > 0 ? (cmp.pctPT / maior) * 100 : 0}
            barClass="is-pt"
          />
          <p className="lp-compra-data">Consulta em {formatData(produto.atualizadoEm)}</p>
          <Link className="lp-text-link" to="/paises/PT/sobre">
            Ver mais comparações
            <Arrow />
          </Link>
        </article>
      ) : (
        <p className="lp-compra-data">A comparação deste produto ainda não está disponível.</p>
      )}
    </section>
  )
}

function LinhaSalario({ code, label, peso, width, barClass }) {
  return (
    <div className="lp-compra-linha">
      <div className="lp-compra-pais">
        <span>
          <Flag code={code} />
          {label}
        </span>
        <strong>{peso}</strong>
      </div>
      <div className="lp-compra-trilho" role="img" aria-label={`${label}: ${peso}`}>
        <i className={barClass} style={{ width: `${Math.min(100, Math.max(width, width > 0 ? 3 : 0))}%` }} />
      </div>
    </div>
  )
}

function rotuloSalario(pct) {
  const texto = formatPesoSalario(pct)
  if (texto.includes('%')) return texto
  if (texto.endsWith('salários')) return `${texto} mínimos`
  if (texto.endsWith('salário')) return `${texto} mínimo`
  return texto
}

function formatData(iso) {
  const [y, m, d] = String(iso || '').slice(0, 10).split('-')
  if (!y || !m || !d) return iso || ''
  return `${d}/${m}/${y}`
}

function PlanPreview() {
  const { country, path, tasks, documents, next, done, total } = sample

  return (
    <figure className="lp-preview" aria-label={`Exemplo de plano para ${country.name}`}>
      <div className="lp-window">
        <div className="lp-window-top">
          <span className="lp-route">
            <Flag code={country.code} />
            {country.name} · {path.name}
          </span>
          <span className="lp-sample">Exemplo de plano</span>
        </div>

        <div className="lp-progress">
          <span>
            {done} de {total} passos
          </span>
          <div className="lp-bar" aria-hidden="true">
            <i style={{ width: `${Math.round((done / total) * 100)}%` }} />
          </div>
        </div>

        <section className="lp-next">
          <p>Seu próximo passo</p>
          <h3>{next.title}</h3>
          <span>{next.detail}</span>
        </section>

        <div className="lp-cols">
          <section className="lp-mini">
            <h4>Plano de ação</h4>
            <ul className="lp-tasks">
              {tasks.map((task) => (
                <li key={task.id} className={`lp-task is-${task.state}`}>
                  <span className="lp-tick" aria-hidden="true">
                    {task.state === 'done' ? (
                      <svg viewBox="0 0 12 12" width="10" height="10">
                        <path d="m2.5 6.2 2.3 2.3 4.7-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    ) : null}
                  </span>
                  <span>{task.title}</span>
                </li>
              ))}
            </ul>
          </section>
          <section className="lp-mini">
            <h4>Meus documentos</h4>
            <ul className="lp-docs">
              {documents.map((document) => (
                <li key={document.id}>
                  <span>{document.name}</span>
                  <span className={`lp-pill is-${document.status}`}>{DOC_STATUS[document.status]}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </figure>
  )
}

function DestinationCard({ country }) {
  const portugal = country.code === 'PT'
  const caminhos = portugal
    ? 'Emprego · Trabalho remoto · Negócio próprio · Estudo'
    : country.paths
        .filter((path) => path.tasks?.length)
        .map((path) => path.name)
        .join(' · ')
  const pouco = !portugal && !country.portrait

  return (
    <article className="lp-dest">
      <img src={`${import.meta.env.BASE_URL}${country.cover}`} alt={country.coverAlt} loading="lazy" />
      <div className="lp-dest-shade" aria-hidden="true" />
      <div className="lp-dest-info">
        <div>
          <h3>
            <Flag code={country.code} />
            {country.name}
          </h3>
          {caminhos ? <p>{caminhos}</p> : null}
          {pouco ? <span className="lp-soon">Em construção</span> : null}
        </div>
        <Link className="lp-dest-link" to={`/paises/${country.code}/sobre`}>
          Conhecer {country.name}
          <Arrow />
        </Link>
      </div>
    </article>
  )
}

function MiniTela({ id }) {
  if (id === 'trabalho') {
    return (
      <div className="lp-mini-tela" aria-hidden="true">
        <b>Setores</b>
        <i className="is-larga" />
        <i />
        <i className="is-media" />
      </div>
    )
  }
  if (id === 'reserva') {
    return (
      <div className="lp-mini-tela" aria-hidden="true">
        <b>Reserva</b>
        <em>
          <i style={{ width: '62%' }} />
        </em>
        <small>Mês a mês</small>
      </div>
    )
  }
  if (id === 'visto') {
    return (
      <div className="lp-mini-tela" aria-hidden="true">
        <b>Visto</b>
        <i className="is-larga" />
        <i className="is-media" />
      </div>
    )
  }
  return (
    <div className="lp-mini-tela" aria-hidden="true">
      <b>Próximo passo</b>
      <i className="is-passo" />
      <i />
    </div>
  )
}

function Arrow() {
  return (
    <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
      <path d="M3 8h9M8.5 4.5 12 8l-3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
