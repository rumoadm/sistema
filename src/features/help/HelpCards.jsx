import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  IconBriefcase,
  IconChart,
  IconChevron,
  IconCifrao,
  IconCompass,
  IconFile,
  IconFlag,
  IconPlane,
} from '../../components/Icons'
import { helpCards } from './helpTopics'

const icons = {
  trabalho: IconBriefcase,
  reserva: IconCifrao,
  renda: IconChart,
  documentos: IconFile,
  cidade: IconFlag,
  passagens: IconPlane,
}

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

function HelpCard({ card }) {
  const Icon = icons[card.id] || IconCompass
  return (
    <Link className="help-card" to={card.to}>
      <span className="help-card-icon" aria-hidden="true">
        <Icon />
      </span>
      <span className="help-card-copy">
        <h2>{card.title}</h2>
        <p>{card.text}</p>
      </span>
      <span className="help-card-go" aria-hidden="true">
        <IconChevron />
      </span>
    </Link>
  )
}

function HelpCarrossel({ cards, className = '' }) {
  const trilhoRef = useRef(null)
  const [indice, setIndice] = useState(0)

  function atualizar() {
    const trilho = trilhoRef.current
    if (!trilho) return
    const max = Math.max(0, trilho.scrollWidth - trilho.clientWidth)
    const itens = [...trilho.children]
    if (trilho.scrollLeft <= 2) {
      setIndice(0)
      return
    }
    if (max <= 2 || trilho.scrollLeft >= max - 2) {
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
    <div className={['help-carrossel', className].filter(Boolean).join(' ')}>
      <div
        className="help-carrossel-trilho"
        ref={trilhoRef}
        tabIndex={0}
        role="region"
        aria-label="Ajuda"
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
          <div className="help-carrossel-item" key={card.id}>
            <HelpCard card={card} />
          </div>
        ))}
      </div>
      <div className="help-carrossel-pontos">
        {cards.map((card, i) => (
          <button
            key={card.id}
            type="button"
            className={i === indice ? 'is-ativo' : undefined}
            aria-label={`Ir para ${card.title}`}
            aria-current={i === indice ? 'true' : undefined}
            onClick={() => irPara(i)}
          />
        ))}
      </div>
    </div>
  )
}

export function HelpCards({ country, className = '', carrosselCelular = false }) {
  const cards = helpCards(country)
  const celular = useCelular()

  if (carrosselCelular && celular) {
    return <HelpCarrossel cards={cards} className={className} />
  }

  return (
    <ul className={['help-cards', className].filter(Boolean).join(' ')}>
      {cards.map((card) => (
        <li key={card.id}>
          <HelpCard card={card} />
        </li>
      ))}
    </ul>
  )
}
