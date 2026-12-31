import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { Flag } from '../../components/Flag'
import { useSession } from '../../app/useSession.jsx'
import {
  categoriasDisponiveis,
  compararProduto,
  formatDinheiro,
  formatPercentual,
  formatSalariosInteiros,
  gravarPrefsPoderCompra,
  ordenarProdutos,
  perfilSugestao,
  poderCompraDados,
  rotuloAnoExemplo,
  salarioFonte,
  salariosNoPeriodo,
} from '../../lib/poderCompra'
import './poder-compra.css'

const dados = poderCompraDados()
const CARDS_NO_PAINEL = 4
const FOTO_PROVISORIA = `${import.meta.env.BASE_URL}produtos/placeholder.svg`
const ROTULO_CATEGORIA = {
  'Cuidados pessoais': 'Cuidados',
  Tecnologia: 'Tech',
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

  function toggleCat(cat) {
    const set = new Set(prefs.categorias)
    if (set.has(cat)) set.delete(cat)
    else set.add(cat)
    const categorias = [...set]
    savePrefs({ mode: categorias.length ? 'custom' : 'auto', categorias })
  }

  const perfilOrdem = prefs.mode === 'auto' ? perfilAuto : 'T'
  const cats = categoriasDisponiveis()
  const categoriasMarcadas = prefs.categorias.filter((cat) => cats.includes(cat))
  const categoriasFiltro = categoriasMarcadas.length ? categoriasMarcadas : null

  const lista = useMemo(
    () => ordenarProdutos(dados.produtos, { perfil: perfilOrdem, categorias: categoriasFiltro }),
    [perfilOrdem, categoriasFiltro],
  )

  const visiveis = categoriasFiltro ? lista : lista.slice(0, CARDS_NO_PAINEL)
  const periodoOk = salariosNoPeriodo()

  return (
    <div className="pc-panel">
      <div className="pc-head">
        <div>
          <p className="pc-kicker">Comparar Brasil e Portugal</p>
          <h3 className="pc-title">Quanto do salário mínimo custa?</h3>
        </div>
      </div>

      {!periodoOk ? <p className="pc-banner">{rotuloAnoExemplo()}</p> : null}

      <div className="pc-cats" role="group" aria-label="Categorias">
        {cats.map((cat) => (
          <label key={cat} className="pc-cat">
            <input
              type="checkbox"
              checked={prefs.categorias.includes(cat)}
              aria-label={cat}
              onChange={() => toggleCat(cat)}
            />
            <span aria-hidden="true">{ROTULO_CATEGORIA[cat] || cat}</span>
          </label>
        ))}
      </div>

      {visiveis.length > 1 ? (
        <ProductCarousel produtos={visiveis} />
      ) : visiveis.length ? (
        <ProductCompare cmp={compararProduto(visiveis[0])} compact />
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
    trilho.addEventListener('scroll', atualizar, { passive: true })
    window.addEventListener('resize', atualizar)
    return () => {
      trilho.removeEventListener('scroll', atualizar)
      window.removeEventListener('resize', atualizar)
    }
  }, [chave])

  return (
    <div className="pc-carrossel">
      <div className="pc-carrossel-linha">
        <button
          type="button"
          className="pc-carrossel-seta"
          aria-label="Produto anterior"
          disabled={noInicio}
          onClick={() => passo(-1)}
        >
          <SetaProduto dir="ant" />
        </button>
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
        <button
          type="button"
          className="pc-carrossel-seta"
          aria-label="Próximo produto"
          disabled={noFim}
          onClick={() => passo(1)}
        >
          <SetaProduto dir="prox" />
        </button>
      </div>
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
  const [aba, setAba] = useState('salario')
  const tabId = useId()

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

  const { precoBR, precoPT, pctBR, pctPT, escala, salBR, salPT } = cmp
  const acima = escala > 100

  return (
    <article className={`pc-card ${compact ? 'is-compact' : ''}`}>
      <ProductHead produto={produto} />

      <div className="pc-tabs" role="tablist" aria-label={`Comparar ${produto.nome}`}>
        <button
          type="button"
          role="tab"
          id={`${tabId}-salario`}
          aria-controls={`${tabId}-painel-salario`}
          aria-selected={aba === 'salario'}
          onClick={() => setAba('salario')}
        >
          Salário mínimo
        </button>
        <button
          type="button"
          role="tab"
          id={`${tabId}-imposto`}
          aria-controls={`${tabId}-painel-imposto`}
          aria-selected={aba === 'imposto'}
          onClick={() => setAba('imposto')}
        >
          Imposto
        </button>
      </div>

      {aba === 'salario' ? (
        <div role="tabpanel" id={`${tabId}-painel-salario`} aria-labelledby={`${tabId}-salario`}>
          <CountryRow
            code="BR"
            label="Brasil"
            money={formatDinheiro(precoBR.centavos, 'BR')}
            pct={formatPercentual(pctBR)}
            width={(pctBR / escala) * 100}
            oferta={precoBR.oferta}
            condicao={precoBR.condicao}
            barClass="is-br"
          />
          <CountryRow
            code="PT"
            label="Portugal"
            money={formatDinheiro(precoPT.centavos, 'PT')}
            pct={formatPercentual(pctPT)}
            width={(pctPT / escala) * 100}
            oferta={precoPT.oferta}
            condicao={precoPT.condicao}
            barClass="is-pt"
          />

          <p className="pc-info">
            {acima ? (
              <>
                Esse valor corresponde a {formatSalariosInteiros(pctBR)} salários mínimos brutos
                inteiros no Brasil e {formatSalariosInteiros(pctPT)} em Portugal, antes de pagar
                moradia, alimentação e outras contas.
              </>
            ) : (
              <>
                De cada 100 partes do salário mínimo bruto, essa compra usa {formatPartes(pctBR)} no
                Brasil e {formatPartes(pctPT)} em Portugal.
              </>
            )}
          </p>

          {escala > 100 ? (
            <p className="pc-scale" aria-hidden="true">
              Escala até {formatPercentual(escala)}
            </p>
          ) : null}

          <details className="pc-details">
            <summary>Como calculamos?</summary>
            <p>
              Dividimos o preço pelo salário mínimo bruto do próprio país e multiplicamos por 100.
              Sem converter moeda, frete, parcelamento ou pagamentos extras. Em Portugal, a referência
              é o continente.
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
          </details>
        </div>
      ) : (
        <TaxPanel produto={produto} tabId={tabId} />
      )}
    </article>
  )
}

function TaxPanel({ produto, tabId }) {
  return (
    <div role="tabpanel" id={`${tabId}-painel-imposto`} aria-labelledby={`${tabId}-imposto`}>
      <p className="pc-tax-lead">
        Quanto do preço deste produto é imposto em cada país.
      </p>
      <TaxRow code="BR" label="Brasil" produto={produto} />
      <TaxRow code="PT" label="Portugal" produto={produto} />
      <details className="pc-details">
        <summary>Fontes e data</summary>
        <p>
          Estimativas de dezembro de 2026. Brasil: Impostômetro (taxa de importados para perfumes,
          tênis e iPhone) e Petrobras para a gasolina em São Paulo.
          Portugal: IVA de 23%, que equivale a 18,7% do preço final; na gasolina, inclui os outros
          impostos. As metodologias são diferentes.
        </p>
      </details>
    </div>
  )
}

function TaxRow({ code, label, produto }) {
  const pct = percentualImposto(produto, code)
  const semDado = pct == null
  const texto = semDado
    ? 'Sem dado'
    : `${produto.impostoAte?.[code] ? 'até ' : ''}${formatPercentual(pct)}`

  return (
    <div className="pc-row">
      <div className="pc-row-top">
        <span className="pc-country">
          <Flag code={code} />
          <strong>{label}</strong>
        </span>
        <strong className="pc-pct">{texto}</strong>
      </div>
      {semDado ? null : (
        <div className="pc-track" role="img" aria-label={`${label}: ${texto} do preço`}>
          <div
            className={`pc-bar ${code === 'PT' ? 'is-pt' : 'is-br'}`}
            style={{ width: `${Math.min(100, Math.max(0, pct))}%` }}
          />
        </div>
      )}
    </div>
  )
}

function ProductHead({ produto }) {
  const foto = produto.foto
    ? `${import.meta.env.BASE_URL}${String(produto.foto).replace(/^\//, '')}`
    : FOTO_PROVISORIA

  return (
    <div className="pc-card-top">
      <img className="pc-photo" src={foto} alt={produto.nome} />
      <div>
        <span className="pc-cat-tag">{produto.categoria}</span>
        <h4 className="pc-product">{produto.nome}</h4>
        <p className="pc-version">{produto.versao}</p>
      </div>
    </div>
  )
}

function CountryRow({ code, label, money, pct, width, oferta, condicao, barClass }) {
  const accessible = `${label}: ${money}, ${pct} do salário mínimo${oferta ? `, oferta${condicao ? ` (${condicao})` : ''}` : ''}`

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
          <span className="pc-pct-wrap">
            <strong className="pc-pct">{pct}</strong>
            <span className="pc-pct-note">do salário mínimo</span>
          </span>
        </span>
      </div>
      <div className="pc-track" role="img" aria-label={accessible}>
        <div className={`pc-bar ${barClass}`} style={{ width: `${Math.min(100, Math.max(0, width))}%` }} />
      </div>
    </div>
  )
}

function percentualImposto(produto, pais) {
  const raw = produto?.impostoPct?.[pais]
  if (raw == null || raw === '') return null
  const n = Number(raw)
  return Number.isFinite(n) && n >= 0 ? n : null
}

function formatData(iso) {
  if (!iso) return '—'
  const [y, m, d] = String(iso).slice(0, 10).split('-')
  if (!y || !m || !d) return iso
  return `${d}/${m}/${y}`
}

function formatPartes(pct) {
  if (pct == null || !Number.isFinite(pct) || pct <= 0) return 'menos de 0,01'
  if (pct < 0.01) return 'menos de 0,01'
  if (pct < 0.1) {
    return pct.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  }
  return pct.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })
}
