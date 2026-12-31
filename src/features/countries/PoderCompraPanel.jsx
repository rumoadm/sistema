import { useEffect, useMemo, useRef, useState } from 'react'
import { Flag } from '../../components/Flag'
import { useSession } from '../../app/useSession.jsx'
import {
  categoriasDisponiveis,
  compararProduto,
  formatDinheiro,
  formatImposto,
  formatPesoSalario,
  gravarPrefsPoderCompra,
  ordenarProdutos,
  percentualImposto,
  perfilSugestao,
  poderCompraDados,
  rotuloAnoExemplo,
  salarioFonte,
  salariosNoPeriodo,
  temImposto,
} from '../../lib/poderCompra'
import './poder-compra.css'

const dados = poderCompraDados()
const FOTO_PROVISORIA = `${import.meta.env.BASE_URL}produtos/placeholder.svg`
const ROTULO_CATEGORIA = {
  'Cuidados pessoais': 'Cuidados',
  Tecnologia: 'Eletrônicos',
}
const PREFS_TECH = { mode: 'custom', categorias: ['Tecnologia'] }

export function PoderCompraPanel() {
  const user = useSession()
  const userId = user?.id || 'anon'
  const sex = user?.intake?.answers?.sex || user?.plan?.answers?.sex || null
  const perfilAuto = perfilSugestao(sex)

  const [prefs, setPrefs] = useState(PREFS_TECH)

  useEffect(() => {
    setPrefs(PREFS_TECH)
  }, [userId])

  function savePrefs(next) {
    setPrefs(next)
    gravarPrefsPoderCompra(userId, next)
  }

  function escolherCat(cat) {
    savePrefs({ mode: 'custom', categorias: [cat] })
  }

  const perfilOrdem = prefs.mode === 'auto' ? perfilAuto : 'T'
  const cats = categoriasDisponiveis()
  const categoriaAtiva = prefs.categorias.find((cat) => cats.includes(cat)) || cats[0] || null
  const categoriasFiltro = categoriaAtiva ? [categoriaAtiva] : null

  const lista = useMemo(
    () => ordenarProdutos(dados.produtos, { perfil: perfilOrdem, categorias: categoriasFiltro }),
    [perfilOrdem, categoriasFiltro],
  )

  const visiveis = lista
  const periodoOk = salariosNoPeriodo()

  return (
    <div className="pc-panel">
      <div className="pc-head">
        <div>
          <h3 className="pc-title">Quanto pesa no bolso?</h3>
          <p className="pc-sub">Compare o preço com o salário mínimo e veja quanto é imposto.</p>
        </div>
      </div>

      {!periodoOk ? <p className="pc-banner">{rotuloAnoExemplo()}</p> : null}

      <div className="pc-cats" role="radiogroup" aria-label="Categorias">
        {cats.map((cat) => (
          <label key={cat} className="pc-cat">
            <input
              type="radio"
              name="pc-categoria"
              checked={categoriaAtiva === cat}
              aria-label={ROTULO_CATEGORIA[cat] || cat}
              onChange={() => escolherCat(cat)}
            />
            <span aria-hidden="true">{ROTULO_CATEGORIA[cat] || cat}</span>
          </label>
        ))}
      </div>

      {visiveis.length ? (
        <ProductCarousel produtos={visiveis} />
      ) : (
        <p className="pc-empty">Nenhum produto nesta categoria.</p>
      )}
    </div>
  )
}

function ProductCarousel({ produtos }) {
  const trilhoRef = useRef(null)
  const [indice, setIndice] = useState(0)
  const [noInicio, setNoInicio] = useState(true)
  const [noFim, setNoFim] = useState(false)
  const chave = produtos.map((produto) => produto.id).join('|')
  const podeRolar = !(noInicio && noFim)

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
    trilho.scrollLeft = 0
    atualizar()
    const quadro = window.requestAnimationFrame(atualizar)
    trilho.addEventListener('scroll', atualizar, { passive: true })
    window.addEventListener('resize', atualizar)
    const observador = typeof ResizeObserver === 'function' ? new ResizeObserver(atualizar) : null
    observador?.observe(trilho)
    return () => {
      window.cancelAnimationFrame(quadro)
      trilho.removeEventListener('scroll', atualizar)
      window.removeEventListener('resize', atualizar)
      observador?.disconnect()
    }
  }, [chave])

  return (
    <div className="pc-carrossel">
      <div className={podeRolar ? 'pc-carrossel-linha' : 'pc-carrossel-linha is-so'}>
        {podeRolar ? (
          <button
            type="button"
            className="pc-carrossel-seta"
            aria-label="Produto anterior"
            disabled={noInicio}
            onClick={() => passo(-1)}
          >
            <SetaProduto dir="ant" />
          </button>
        ) : null}
        <div
          className="pc-carrossel-trilho"
          ref={trilhoRef}
          tabIndex={0}
          role="region"
          aria-label="Produtos"
          onKeyDown={(event) => {
            if (event.target !== event.currentTarget) return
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
          {produtos.map((produto) => (
            <div className="pc-carrossel-item" key={produto.id}>
              <ProductCompare cmp={compararProduto(produto)} compact />
            </div>
          ))}
        </div>
        {podeRolar ? (
          <button
            type="button"
            className="pc-carrossel-seta"
            aria-label="Próximo produto"
            disabled={noFim}
            onClick={() => passo(1)}
          >
            <SetaProduto dir="prox" />
          </button>
        ) : null}
      </div>
      {podeRolar ? (
        <div className="pc-carrossel-pontos">
          {produtos.map((produto, i) => (
            <button
              key={produto.id}
              type="button"
              className={i === indice ? 'is-ativo' : undefined}
              aria-label={`Ir para ${produto.nome}`}
              aria-current={i === indice ? 'true' : undefined}
              onClick={() => irPara(i)}
            />
          ))}
        </div>
      ) : null}
    </div>
  )
}

function SetaProduto({ dir }) {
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

function ProductCompare({ cmp, compact = false }) {
  const { produto, estado } = cmp

  if (estado === 'atualizando' || estado === 'salario') {
    return (
      <article className={`pc-card ${compact ? 'is-compact' : ''}`}>
        <ProductHead produto={produto} />
        <p className="pc-status">Atualizando preços</p>
      </article>
    )
  }

  if (estado === 'incompleto') {
    return (
      <article className={`pc-card ${compact ? 'is-compact' : ''}`}>
        <ProductHead produto={produto} />
        <p className="pc-status">Ainda não há comparação para esta versão</p>
      </article>
    )
  }

  const { precoBR, precoPT, pctBR, pctPT, salBR, salPT } = cmp
  const maior = Math.max(pctBR, pctPT)
  const mostraImposto = temImposto(produto)

  return (
    <article className={`pc-card ${compact ? 'is-compact' : ''}`}>
      <ProductHead produto={produto} />

      <div className="pc-corpo">
        <section className="pc-bloco" aria-label="Peso no salário mínimo">
          <h5 className="pc-bloco-titulo">Peso no salário mínimo</h5>
          <CountryRow
            code="BR"
            label="Brasil"
            money={formatDinheiro(precoBR.centavos, 'BR')}
            peso={formatPesoSalario(pctBR)}
            width={maior > 0 ? (pctBR / maior) * 100 : 0}
            oferta={precoBR.oferta}
            condicao={precoBR.condicao}
            barClass="is-br"
          />
          <CountryRow
            code="PT"
            label="Portugal"
            money={formatDinheiro(precoPT.centavos, 'PT')}
            peso={formatPesoSalario(pctPT)}
            width={maior > 0 ? (pctPT / maior) * 100 : 0}
            oferta={precoPT.oferta}
            condicao={precoPT.condicao}
            barClass="is-pt"
          />
        </section>

        {mostraImposto ? (
          <section className="pc-bloco" aria-label="Imposto no preço">
            <h5 className="pc-bloco-titulo">Imposto no preço</h5>
            <TaxRow code="BR" label="Brasil" produto={produto} />
            <TaxRow code="PT" label="Portugal" produto={produto} />
          </section>
        ) : null}
      </div>

      <details className="pc-details">
        <summary>Fontes e cálculo</summary>
        <p>
          Dividimos o preço pelo salário mínimo bruto do próprio país. Sem converter moeda, frete,
          parcelamento ou pagamentos extras. Em Portugal, a referência é o continente.
        </p>
        <p>
          Salário Brasil: {formatDinheiro(salBR, 'BR')} ·{' '}
          <a href={dados.salarios.BR.fonte} target="_blank" rel="noopener noreferrer">
            fonte
          </a>
          <br />
          Salário Portugal: {formatDinheiro(salPT, 'PT')} ·{' '}
          <a href={salarioFonte('PT') || dados.salarios.PT.fonte} target="_blank" rel="noopener noreferrer">
            fonte
          </a>
        </p>
        <p>
          {produto.nome} · {produto.versao}
          <br />
          Brasil:{' '}
          <a href={produto.fontes.BR} target="_blank" rel="noopener noreferrer">
            {produto.fontesLabel?.BR || 'loja'}
          </a>{' '}
          · {formatDinheiro(produto.precoCentavos.BR, 'BR')}
          <br />
          Portugal:{' '}
          <a href={produto.fontes.PT} target="_blank" rel="noopener noreferrer">
            {produto.fontesLabel?.PT || 'loja'}
          </a>{' '}
          · {formatDinheiro(produto.precoCentavos.PT, 'PT')}
          <br />
          Consulta: {formatData(produto.atualizadoEm)}
        </p>
        {mostraImposto ? (
          <p>
            Estimativas de dezembro de 2026. Brasil: Impostômetro (taxa de importados para perfumes,
            tênis e iPhone) e Petrobras para a gasolina em São Paulo. Portugal: IVA de 23%, que
            equivale a 18,7% do preço final; na gasolina, inclui os outros impostos. As metodologias
            são diferentes.
          </p>
        ) : null}
        {mostraImposto && dados.notaImpostos ? <p>{dados.notaImpostos}</p> : null}
      </details>
    </article>
  )
}

function TaxRow({ code, label, produto }) {
  const pct = percentualImposto(produto, code)
  const texto = formatImposto(produto, code)

  return (
    <div className="pc-row">
      <div className="pc-row-top">
        <span className="pc-country">
          <Flag code={code} />
          <strong>{label}</strong>
        </span>
        <strong className="pc-pct">{texto}</strong>
      </div>
      <div className="pc-track" role="img" aria-label={`${label}: ${texto} do preço`}>
        <div
          className={`pc-bar ${code === 'PT' ? 'is-pt' : 'is-br'}`}
          style={{ width: `${larguraBarra(pct)}%` }}
        />
      </div>
    </div>
  )
}

function ProductHead({ produto }) {
  const foto = produto.foto
    ? `${import.meta.env.BASE_URL}${String(produto.foto).replace(/^\//, '')}`
    : FOTO_PROVISORIA

  return (
    <div className="pc-card-top">
      <img className="pc-photo" src={foto} alt="" />
      <div>
        <h4 className="pc-product">{produto.nome}</h4>
        <p className="pc-version">{produto.versao}</p>
      </div>
    </div>
  )
}

function CountryRow({ code, label, money, peso, width, oferta, condicao, barClass }) {
  const accessible = `${label}: ${money}, ${peso}${oferta ? `, oferta${condicao ? ` (${condicao})` : ''}` : ''}`

  return (
    <div className="pc-row">
      <div className="pc-row-top">
        <span className="pc-country">
          <Flag code={code} />
          <strong>{label}</strong>
          {oferta ? <span className="pc-offer">Oferta{condicao ? ` · ${condicao}` : ''}</span> : null}
        </span>
        <span className="pc-nums">
          <span>{money}</span>
          <strong className="pc-pct">{peso}</strong>
        </span>
      </div>
      <div className="pc-track" role="img" aria-label={accessible}>
        <div className={`pc-bar ${barClass}`} style={{ width: `${larguraBarra(width)}%` }} />
      </div>
    </div>
  )
}

function larguraBarra(valor) {
  const n = Number(valor)
  if (!Number.isFinite(n) || n <= 0) return 0
  return Math.min(100, Math.max(n, 3))
}

function formatData(iso) {
  if (!iso) return '—'
  const [y, m, d] = String(iso).slice(0, 10).split('-')
  if (!y || !m || !d) return iso
  return `${d}/${m}/${y}`
}
