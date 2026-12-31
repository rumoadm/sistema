import { useEffect, useRef, useState } from 'react'
import { Flag } from '../../components/Flag'
import { telHref, vidaPortugal } from '../../lib/vidaPortugal'
import './pais-info-cards.css'

const atualizadoEm = vidaPortugal().atualizadoEm

function useCelular() {
  const [celular, setCelular] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 719px)').matches : false,
  )

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 719px)')
    const onChange = () => setCelular(mq.matches)
    onChange()
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  return celular
}

export function PaisPainel({ painel, acoes = {} }) {
  const celular = useCelular()
  if (!painel?.blocos?.length) return null
  const cardsCarrossel = painel.carrossel ? painel.blocos.flatMap((bloco) => bloco.cards) : null
  const esteiraPorBloco = Boolean(painel.carrosselBlocos && celular)
  return (
    <div className="pais-painel">
      {painel.abertura ? <p className="pais-painel-abertura">{painel.abertura}</p> : null}
      {cardsCarrossel ? (
        <PaisCarrossel cards={cardsCarrossel} acoes={acoes} />
      ) : (
        painel.blocos.map((bloco) => (
          <section className="pais-painel-bloco" key={bloco.titulo || bloco.cards[0]?.id}>
            {bloco.titulo ? <h4>{bloco.titulo}</h4> : null}
            {esteiraPorBloco ? (
              <PaisCarrossel cards={bloco.cards} acoes={acoes} rotulo={bloco.titulo} />
            ) : (
              <div className="pais-card-grade">
                {bloco.cards.map((card) => (
                  <PaisInfoCard key={card.id} card={card} acoes={acoes[card.id]} />
                ))}
              </div>
            )}
          </section>
        ))
      )}
      {painel.destaque ? <PaisInfoCard card={painel.destaque} destaque /> : null}
      {painel.aviso ? <p className="pais-painel-aviso">{painel.aviso}</p> : null}
      {painel.contatos?.length ? <PaisContatos itens={painel.contatos} /> : null}
      <FontesRecolhidas nota={painel.nota} fontes={painel.fontes} atualizadoEm={painel.atualizadoEm} />
    </div>
  )
}

function PaisContatos({ itens }) {
  return (
    <div className="pais-contatos">
      {itens.map((item) => {
        const href = telHref(item.telefone)
        return href ? (
          <a className="pais-contato" key={item.id} href={href}>
            {item.telefone}
          </a>
        ) : (
          <p className="pais-contato" key={item.id}>
            {item.telefone}
          </p>
        )
      })}
    </div>
  )
}

function PaisCarrossel({ cards, acoes = {}, rotulo = 'Curiosidades' }) {
  const trilhoRef = useRef(null)
  const [indice, setIndice] = useState(0)
  const [noInicio, setNoInicio] = useState(true)
  const [noFim, setNoFim] = useState(false)

  function atualizar() {
    const trilho = trilhoRef.current
    if (!trilho) return
    const max = Math.max(0, trilho.scrollWidth - trilho.clientWidth)
    const inicio = trilho.scrollLeft <= 2
    const fim = max <= 2 || trilho.scrollLeft >= max - 2
    setNoInicio(inicio)
    setNoFim(fim)
    const itens = [...trilho.children]
    if (inicio) {
      setIndice(0)
      return
    }
    if (fim) {
      setIndice(Math.max(0, itens.length - 1))
      return
    }
    let melhor = 0
    let dist = Infinity
    itens.forEach((item, i) => {
      const d = Math.abs(item.offsetLeft - trilho.scrollLeft)
      if (d < dist) {
        dist = d
        melhor = i
      }
    })
    setIndice(melhor)
  }

  function irPara(i) {
    const trilho = trilhoRef.current
    const item = trilho?.children[i]
    if (!trilho || !item) return
    const max = Math.max(0, trilho.scrollWidth - trilho.clientWidth)
    const reduz = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    trilho.scrollTo({ left: Math.min(item.offsetLeft, max), behavior: reduz ? 'auto' : 'smooth' })
  }

  function passo(delta) {
    const trilho = trilhoRef.current
    const item = trilho?.children[0]
    if (!trilho || !item) return
    const gap = Number.parseFloat(getComputedStyle(trilho).columnGap) || 0
    const max = Math.max(0, trilho.scrollWidth - trilho.clientWidth)
    const alvo = Math.max(0, Math.min(max, trilho.scrollLeft + delta * (item.offsetWidth + gap)))
    const reduz = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    trilho.scrollTo({ left: alvo, behavior: reduz ? 'auto' : 'smooth' })
  }

  useEffect(() => {
    const trilho = trilhoRef.current
    if (!trilho) return undefined
    atualizar()
    trilho.addEventListener('scroll', atualizar, { passive: true })
    window.addEventListener('resize', atualizar)
    return () => {
      trilho.removeEventListener('scroll', atualizar)
      window.removeEventListener('resize', atualizar)
    }
  }, [cards.length])

  return (
    <div className="pais-carrossel">
      <div className="pais-carrossel-linha">
        <button
          type="button"
          className="pais-carrossel-seta"
          aria-label="Card anterior"
          disabled={noInicio}
          onClick={() => passo(-1)}
        >
          <SetaCarrossel dir="ant" />
        </button>
        <div
          className="pais-carrossel-trilho"
          ref={trilhoRef}
          tabIndex={0}
          role="region"
          aria-label={rotulo}
          onKeyDown={(event) => {
            if (event.key === 'ArrowRight') {
              event.preventDefault()
              passo(1)
            }
            if (event.key === 'ArrowLeft') {
              event.preventDefault()
              passo(-1)
            }
          }}
        >
          {cards.map((card) => (
            <div
              className={card.pares?.length ? 'pais-carrossel-item has-pares' : 'pais-carrossel-item'}
              key={card.id}
            >
              <PaisInfoCard card={card} acoes={acoes[card.id]} />
            </div>
          ))}
        </div>
        <button
          type="button"
          className="pais-carrossel-seta"
          aria-label="Próximo card"
          disabled={noFim}
          onClick={() => passo(1)}
        >
          <SetaCarrossel dir="prox" />
        </button>
      </div>
      <div className="pais-carrossel-pontos">
        {cards.map((card, i) => (
          <button
            key={card.id}
            type="button"
            className={i === indice ? 'is-ativo' : undefined}
            aria-label={`Ir para ${card.titulo}`}
            aria-current={i === indice ? 'true' : undefined}
            onClick={() => irPara(i)}
          />
        ))}
      </div>
    </div>
  )
}

function SetaCarrossel({ dir }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      {dir === 'ant' ? (
        <path d="M14.5 5.5 8 12l6.5 6.5" strokeLinecap="round" strokeLinejoin="round" />
      ) : (
        <path d="M9.5 5.5 16 12l-6.5 6.5" strokeLinecap="round" strokeLinejoin="round" />
      )}
    </svg>
  )
}

export function PaisInfoCard({ card, destaque = false, acoes = null }) {
  return (
    <article
      className={[
        'pais-info-card',
        destaque ? 'is-destaque' : '',
        card.pares?.length ? 'has-pares' : '',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <p className="pais-info-titulo">
        <PaisInfoIcon id={card.icone || card.id} />
        <span>{card.titulo}</span>
      </p>
      {card.pares?.length ? (
        <div className="pais-info-pares">
          {card.pares.map((par, i) => (
            <div className={i === 0 ? 'is-primeiro' : undefined} key={par.pais}>
              <Flag code={par.pais} />
              {par.nome ? <span>{par.nome}</span> : null}
              <strong>{par.valor}</strong>
            </div>
          ))}
        </div>
      ) : card.valor ? (
        <>
          {card.acima ? <p className="pais-info-apoio">{card.acima}</p> : null}
          <strong>{card.valor}</strong>
        </>
      ) : null}
      {card.apoio ? <p className="pais-info-apoio">{card.apoio}</p> : null}
      {card.links?.length ? (
        <p className="pais-info-links">
          {card.links.map((link) => (
            <a key={link.url} href={link.url} target="_blank" rel="noopener noreferrer">
              {link.label}
            </a>
          ))}
        </p>
      ) : null}
      {acoes}
    </article>
  )
}

function FontesRecolhidas({ nota, fontes = [], atualizadoEm: data = atualizadoEm }) {
  if (!nota && !fontes.length) return null
  return (
    <details className="pt-sources">
      <summary>
        Fontes e data
        {data ? ` · ${formatData(data)}` : ''}
      </summary>
      {nota ? <p>{nota}</p> : null}
      {fontes.length ? (
        <ol>
          {fontes.map((fonte) => {
            const url = typeof fonte === 'string' ? fonte : fonte.url
            return (
              <li key={url}>
                <a href={url} target="_blank" rel="noopener noreferrer">
                  {typeof fonte === 'string' ? labelHost(url) : fonte.label || labelHost(url)}
                </a>
              </li>
            )
          })}
        </ol>
      ) : null}
    </details>
  )
}

function PaisInfoIcon({ id }) {
  const common = {
    width: 18,
    height: 18,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.8,
    'aria-hidden': true,
  }
  if (id === 'quarto' || id === 'casa') {
    return (
      <svg {...common}>
        <path d="M4 10.5 12 4l8 6.5V20H4z" strokeLinejoin="round" />
      </svg>
    )
  }
  if (id === 'apartamento') {
    return (
      <svg {...common}>
        <path d="M5 20V6.5L12 3l7 3.5V20" strokeLinejoin="round" />
        <path d="M9 20v-5h6v5M9 9h.01M15 9h.01M9 13h.01M15 13h.01" strokeLinecap="round" />
      </svg>
    )
  }
  if (id === 'luz') {
    return (
      <svg {...common}>
        <path d="M9 18h6M10 21h4" strokeLinecap="round" />
        <path
          d="M8.2 14.2A5.2 5.2 0 1 1 15.8 14c-.8.9-1.3 1.8-1.5 3H9.7c-.2-1.2-.7-2.1-1.5-2.8z"
          strokeLinejoin="round"
        />
      </svg>
    )
  }
  if (id === 'gas') {
    return (
      <svg {...common}>
        <path
          d="M12 3.5c2.4 3 4.5 5.2 4.5 8.2a4.5 4.5 0 1 1-9 0c0-1.8.8-3.2 2-4.6.3 1.6 1.2 2.5 2.2 2.8C11.2 8 11.4 5.8 12 3.5z"
          strokeLinejoin="round"
        />
      </svg>
    )
  }
  if (id === 'agua') {
    return (
      <svg {...common}>
        <path d="M12 3.5c3.4 4.2 6 7.2 6 10.2a6 6 0 1 1-12 0c0-3 2.6-6 6-10.2z" strokeLinejoin="round" />
      </svg>
    )
  }
  if (id === 'internet') {
    return (
      <svg {...common}>
        <path d="M4.5 10.2a11 11 0 0 1 15 0M7.4 13.2a7 7 0 0 1 9.2 0" strokeLinecap="round" />
        <circle cx="12" cy="17.2" r="1.2" fill="currentColor" stroke="none" />
      </svg>
    )
  }
  if (id === 'supermercado') {
    return (
      <svg {...common}>
        <path d="M5 8.5h14l-1.2 10.2H6.2z" strokeLinejoin="round" />
        <path d="M8.5 8.5V7a3.5 3.5 0 0 1 7 0v1.5" strokeLinecap="round" />
      </svg>
    )
  }
  if (id === 'transporte') {
    return (
      <svg {...common}>
        <rect x="5" y="4" width="14" height="12" rx="2" />
        <path d="M5 10h14M8 19v-3M16 19v-3M8 7.5h.01M16 7.5h.01" strokeLinecap="round" />
      </svg>
    )
  }
  if (id === 'total' || id === 'salario') {
    return (
      <svg {...common}>
        <path d="M5 8.5h14v10.5H5z" strokeLinejoin="round" />
        <path d="M8 8.5V7a4 4 0 0 1 8 0v1.5" strokeLinecap="round" />
        <path d="M12 12.5v3" strokeLinecap="round" />
      </svg>
    )
  }
  if (id === 'limpeza' || id === 'hoteis' || id === 'agricultura' || id === 'construcao' || id === 'comercio' || id === 'industria') {
    return (
      <svg {...common}>
        <path d="M4 19V9l8-5 8 5v10" strokeLinejoin="round" />
        <path d="M9 19v-6h6v6" strokeLinejoin="round" />
      </svg>
    )
  }
  if (id === 'emergencia') {
    return (
      <svg {...common}>
        <path d="M12 4v16M4 12h16" strokeLinecap="round" />
      </svg>
    )
  }
  if (id === 'sns' || id === 'rede') {
    return (
      <svg {...common}>
        <path
          d="M7.5 5.5h9A2.5 2.5 0 0 1 19 8v5.5A2.5 2.5 0 0 1 16.5 16H12l-3.5 3v-3H7.5A2.5 2.5 0 0 1 5 13.5V8A2.5 2.5 0 0 1 7.5 5.5z"
          strokeLinejoin="round"
        />
      </svg>
    )
  }
  if (id === 'medicina') {
    return (
      <svg {...common}>
        <path d="M12 4v16M4 12h16" strokeLinecap="round" />
      </svg>
    )
  }
  if (id === 'bebes') {
    return (
      <svg {...common}>
        <circle cx="12" cy="8" r="3" />
        <path d="M7 19c.7-3 2.6-4.6 5-4.6s4.3 1.6 5 4.6" strokeLinecap="round" />
      </svg>
    )
  }
  if (id === 'hospitais') {
    return (
      <svg {...common}>
        <path d="M5 20V6.5L12 3l7 3.5V20" strokeLinejoin="round" />
        <path d="M12 9v6M9 12h6" strokeLinecap="round" />
      </svg>
    )
  }
  if (id === 'vida') {
    return (
      <svg {...common}>
        <circle cx="12" cy="8" r="3" />
        <path d="M5.5 19c.8-3.2 3.2-5 6.5-5s5.7 1.8 6.5 5" strokeLinecap="round" />
      </svg>
    )
  }
  if (id === 'leitos') {
    return (
      <svg {...common}>
        <path d="M4 18V9h7v4h9v5" strokeLinejoin="round" />
        <path d="M4 14h16" strokeLinecap="round" />
      </svg>
    )
  }
  if (id === 'urgencia') {
    return (
      <svg {...common}>
        <path d="M12 19s-6.5-4.2-8.2-7.2C2.4 9.6 3.6 7 6.2 7c1.5 0 2.6.8 3.3 1.7C10.2 7.8 11.3 7 12.8 7c2.6 0 3.8 2.6 2.4 4.8C13.5 14.8 12 19 12 19z" strokeLinejoin="round" />
      </svg>
    )
  }
  if (id === 'fila') {
    return (
      <svg {...common}>
        <circle cx="12" cy="12" r="8" />
        <path d="M12 8v4.5l3 1.5" strokeLinecap="round" />
      </svg>
    )
  }
  if (id === 'medico') {
    return (
      <svg {...common}>
        <path d="M8 4h8v4h4v8h-4v4H8v-4H4V8h4z" strokeLinejoin="round" />
      </svg>
    )
  }
  if (id === 'hora') {
    return (
      <svg {...common}>
        <circle cx="12" cy="12" r="8" />
        <path d="M12 8v4.5l3 1.5" strokeLinecap="round" />
      </svg>
    )
  }
  if (id === 'cafe') {
    return (
      <svg {...common}>
        <path d="M6 9h10v5.5A3.5 3.5 0 0 1 12.5 18h-3A3.5 3.5 0 0 1 6 14.5z" strokeLinejoin="round" />
        <path d="M16 10.5h1.6a2 2 0 0 1 0 4H16M9 6.5c.4-.8.4-1.6 0-2.4M12 6.5c.4-.8.4-1.6 0-2.4" strokeLinecap="round" />
      </svg>
    )
  }
  if (id === 'renda') {
    return (
      <svg {...common}>
        <path d="M4 10.5 12 4l8 6.5V20H4z" strokeLinejoin="round" />
      </svg>
    )
  }
  if (id === 'ferias') {
    return (
      <svg {...common}>
        <rect x="4" y="6" width="16" height="14" rx="2" />
        <path d="M8 4v4M16 4v4M4 11h16" strokeLinecap="round" />
      </svg>
    )
  }
  if (id === 'livraria') {
    return (
      <svg {...common}>
        <path d="M5 5.5h6.5A2.5 2.5 0 0 1 14 8v11H7.5A2.5 2.5 0 0 0 5 21.5z" strokeLinejoin="round" />
        <path d="M19 5.5h-6.5A2.5 2.5 0 0 0 10 8v11h6.5A2.5 2.5 0 0 1 19 21.5z" strokeLinejoin="round" />
      </svg>
    )
  }
  if (id === 'bacalhau') {
    return (
      <svg {...common}>
        <path d="M4 12c3-4 7-6 11-6 2.5 0 4.5 1.2 5.5 3-1 1.8-3 3-5.5 3-4 0-8-2-11-6z" strokeLinejoin="round" />
        <path d="M15 12c1.2 1.4 2.2 3.2 2.5 5.5M8 13.2c.2 1.6-.2 3.2-1.2 4.6" strokeLinecap="round" />
      </svg>
    )
  }
  if (id === 'ondas') {
    return (
      <svg {...common}>
        <path d="M3 15c2-2.5 4-2.5 6 0s4 2.5 6 0 4-2.5 6 0" strokeLinecap="round" />
        <path d="M3 10c2-2.5 4-2.5 6 0s4 2.5 6 0 4-2.5 6 0" strokeLinecap="round" />
      </svg>
    )
  }
  if (id === 'cortica') {
    return (
      <svg {...common}>
        <ellipse cx="12" cy="12" rx="7" ry="8" />
        <path d="M12 4v16M8 7.5c1.2 1 2.6 1.5 4 1.5s2.8-.5 4-1.5M8 16.5c1.2-1 2.6-1.5 4-1.5s2.8.5 4 1.5" strokeLinecap="round" />
      </svg>
    )
  }
  if (id === 'cdam') {
    return (
      <svg {...common}>
        <rect x="5" y="4" width="14" height="16" rx="2" />
        <path d="M9 9h6M9 13h6M9 17h3" strokeLinecap="round" />
      </svg>
    )
  }
  return (
    <svg {...common}>
      <circle cx="12" cy="12" r="7" />
    </svg>
  )
}

function formatData(iso) {
  const [y, m, d] = String(iso).slice(0, 10).split('-')
  if (!y || !m || !d) return iso
  return `${d}/${m}/${y}`
}

function labelHost(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return url
  }
}
