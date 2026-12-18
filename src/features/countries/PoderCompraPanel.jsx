import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { Flag } from '../../components/Flag'
import { useSession } from '../../app/useSession.jsx'
import {
  readFinanceHidden,
  subscribeFinanceHidden,
  writeFinanceHidden,
} from '../../lib/financePrivacy'
import {
  categoriasDisponiveis,
  compararProduto,
  formatDinheiro,
  formatPercentual,
  formatSalariosInteiros,
  gravarPrefsPoderCompra,
  lerPrefsPoderCompra,
  ordenarProdutos,
  perfilSugestao,
  poderCompraDados,
  rotuloAnoExemplo,
  salarioFonte,
  salariosNoPeriodo,
} from '../../lib/poderCompra'
import './poder-compra.css'

const dados = poderCompraDados()

export function PoderCompraPanel() {
  const user = useSession()
  const userId = user?.id || 'anon'
  const sex = user?.intake?.answers?.sex || user?.plan?.answers?.sex || null
  const perfilAuto = perfilSugestao(sex)

  const [hidden, setHidden] = useState(readFinanceHidden)
  const [prefs, setPrefs] = useState(() => lerPrefsPoderCompra(userId))
  const [panelOpen, setPanelOpen] = useState(false)
  const [pickCats, setPickCats] = useState(false)

  useEffect(() => subscribeFinanceHidden(setHidden), [])

  useEffect(() => {
    setPrefs(lerPrefsPoderCompra(userId))
  }, [userId])

  function savePrefs(next) {
    setPrefs(next)
    gravarPrefsPoderCompra(userId, next)
  }

  const perfilOrdem = prefs.mode === 'auto' ? perfilAuto : 'T'
  const categoriasFiltro = prefs.mode === 'custom' && prefs.categorias.length ? prefs.categorias : null

  const lista = useMemo(
    () => ordenarProdutos(dados.produtos, { perfil: perfilOrdem, categorias: categoriasFiltro }),
    [perfilOrdem, categoriasFiltro],
  )

  const destaque = lista[0] || null
  const comparacaoDestaque = destaque ? compararProduto(destaque) : null
  const periodoOk = salariosNoPeriodo()
  const cats = categoriasDisponiveis()

  function toggleHidden() {
    const next = !hidden
    setHidden(next)
    writeFinanceHidden(next)
  }

  return (
    <div className="pc-panel">
      <div className="pc-head">
        <div>
          <p className="pc-kicker">Comparar Brasil e Portugal</p>
          <h3 className="pc-title">Quanto do salário custa?</h3>
        </div>
        <button
          type="button"
          className="pc-hide"
          onClick={toggleHidden}
          aria-pressed={hidden}
          aria-label={hidden ? 'Mostrar valores' : 'Ocultar valores'}
        >
          {hidden ? 'Mostrar valores' : 'Ocultar valores'}
        </button>
      </div>

      <p className="pc-lead">
        Imagine que o seu salário fosse dividido em 100 partes. Aqui você vê quantas delas seriam
        usadas para comprar o mesmo produto em cada país.
      </p>

      {!periodoOk ? <p className="pc-banner">{rotuloAnoExemplo()}</p> : null}

      {comparacaoDestaque ? (
        <ProductCompare
          cmp={comparacaoDestaque}
          hidden={hidden}
          compact
        />
      ) : (
        <p className="pc-empty">Ainda não há produto para destacar.</p>
      )}

      <button type="button" className="btn pc-open" onClick={() => setPanelOpen(true)}>
        Comparar outros produtos
      </button>

      <p className="pc-foot">
        Comparação de produtos selecionados. Aluguel, impostos sobre a renda e despesas da família
        podem mudar o que sobra no fim do mês. Os exemplos são de marcas específicas e não medem o
        custo de vida geral.
      </p>

      {panelOpen ? (
        <CompareDialog
          onClose={() => {
            setPanelOpen(false)
            setPickCats(false)
          }}
          lista={lista}
          hidden={hidden}
          onToggleHidden={toggleHidden}
          prefs={prefs}
          onPrefs={savePrefs}
          perfilAuto={perfilAuto}
          cats={cats}
          pickCats={pickCats}
          setPickCats={setPickCats}
          periodoOk={periodoOk}
        />
      ) : null}
    </div>
  )
}

function CompareDialog({
  onClose,
  lista,
  hidden,
  onToggleHidden,
  prefs,
  onPrefs,
  perfilAuto,
  cats,
  pickCats,
  setPickCats,
  periodoOk,
}) {
  const ref = useRef(null)
  const titleId = useId()
  const closeRef = useRef(onClose)

  useEffect(() => {
    closeRef.current = onClose
  }, [onClose])

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    dialog.showModal()
    function onCancel(event) {
      event.preventDefault()
      closeRef.current()
    }
    dialog.addEventListener('cancel', onCancel)
    return () => {
      dialog.removeEventListener('cancel', onCancel)
      if (dialog.open) dialog.close()
    }
  }, [])

  function setMode(mode) {
    if (mode === 'custom') {
      setPickCats(true)
      onPrefs({ ...prefs, mode: 'custom' })
      return
    }
    setPickCats(false)
    onPrefs({ mode, categorias: mode === 'all' ? [] : prefs.categorias })
  }

  function toggleCat(cat) {
    const set = new Set(prefs.categorias)
    if (set.has(cat)) set.delete(cat)
    else set.add(cat)
    onPrefs({ mode: 'custom', categorias: [...set] })
  }

  const sugestaoLabel =
    perfilAuto === 'F' ? 'Sugestão a partir do perfil' : perfilAuto === 'M' ? 'Sugestão a partir do perfil' : 'Seleção mista'

  return (
    <dialog
      className="pc-dialog"
      ref={ref}
      aria-labelledby={titleId}
      onClick={(event) => {
        if (event.target === ref.current) closeRef.current()
      }}
    >
      <header className="pc-dialog-head">
        <button type="button" className="pc-back" onClick={() => closeRef.current()}>
          Voltar
        </button>
        <h2 id={titleId}>Quanto do salário custa?</h2>
        <button
          type="button"
          className="pc-hide"
          onClick={onToggleHidden}
          aria-pressed={hidden}
          aria-label={hidden ? 'Mostrar valores' : 'Ocultar valores'}
        >
          {hidden ? 'Mostrar' : 'Ocultar'}
        </button>
      </header>

      <div className="pc-dialog-body">
        {!periodoOk ? <p className="pc-banner">{rotuloAnoExemplo()}</p> : null}

        <nav className="pc-filters" aria-label="Como ordenar os produtos">
          <button
            type="button"
            aria-pressed={prefs.mode === 'auto'}
            onClick={() => setMode('auto')}
          >
            {sugestaoLabel}
          </button>
          <button type="button" aria-pressed={prefs.mode === 'all'} onClick={() => setMode('all')}>
            Todos
          </button>
          <button
            type="button"
            aria-pressed={prefs.mode === 'custom'}
            onClick={() => setMode('custom')}
          >
            Escolher interesses
          </button>
        </nav>

        {prefs.mode === 'auto' ? (
          <p className="pc-hint">
            A ordem inicial é editorial. Nenhuma categoria fica bloqueada. Sua escolha explícita
            prevalece e não altera o sexo do cadastro.
          </p>
        ) : null}

        {(pickCats || prefs.mode === 'custom') && (
          <div className="pc-cats" role="group" aria-label="Categorias de interesse">
            {cats.map((cat) => (
              <label key={cat} className="pc-cat">
                <input
                  type="checkbox"
                  checked={prefs.categorias.includes(cat)}
                  onChange={() => toggleCat(cat)}
                />
                <span>{cat}</span>
              </label>
            ))}
          </div>
        )}

        <p className="pc-count" aria-live="polite">
          {lista.length} de {dados.produtos.length} itens
        </p>

        {lista.length === 0 ? (
          <p className="pc-empty">Nenhum produto nesta seleção. Escolha outra categoria ou Todos.</p>
        ) : (
          <div className="pc-grid">
            {lista.map((produto) => (
              <ProductCompare key={produto.id} cmp={compararProduto(produto)} hidden={hidden} />
            ))}
          </div>
        )}

        <p className="pc-foot">
          Comparação de produtos selecionados. Aluguel, impostos sobre a renda e despesas da família
          podem mudar o que sobra no fim do mês. Os exemplos são de marcas específicas e não medem o
          custo de vida geral.
        </p>
      </div>
    </dialog>
  )
}

function ProductCompare({ cmp, hidden, compact = false }) {
  const { produto, estado } = cmp

  if (estado === 'atualizando') {
    return (
      <article className={`pc-card ${compact ? 'is-compact' : ''}`}>
        <ProductName produto={produto} />
        <p className="pc-status">Atualizando preços</p>
      </article>
    )
  }

  if (estado === 'incompleto') {
    return (
      <article className={`pc-card ${compact ? 'is-compact' : ''}`}>
        <ProductName produto={produto} />
        <p className="pc-status">Ainda não há comparação para esta versão</p>
      </article>
    )
  }

  if (estado === 'salario') {
    return (
      <article className={`pc-card ${compact ? 'is-compact' : ''}`}>
        <ProductName produto={produto} />
        <p className="pc-status">Atualizando preços</p>
      </article>
    )
  }

  const { precoBR, precoPT, pctBR, pctPT, escala, salBR, salPT } = cmp
  const acima = escala > 100
  const mask = '••••'
  const pctLabelBR = hidden ? mask : formatPercentual(pctBR)
  const pctLabelPT = hidden ? mask : formatPercentual(pctPT)

  return (
    <article className={`pc-card ${compact ? 'is-compact' : ''}`}>
      <ProductName produto={produto} />

      <CountryRow
        code="BR"
        label="Brasil"
        hidden={hidden}
        money={formatDinheiro(precoBR.centavos, 'BR')}
        pct={pctLabelBR}
        width={(pctBR / escala) * 100}
        oferta={precoBR.oferta}
        condicao={precoBR.condicao}
        barClass="is-br"
      />
      <CountryRow
        code="PT"
        label="Portugal"
        hidden={hidden}
        money={formatDinheiro(precoPT.centavos, 'PT')}
        pct={pctLabelPT}
        width={(pctPT / escala) * 100}
        oferta={precoPT.oferta}
        condicao={precoPT.condicao}
        barClass="is-pt"
      />

      <p className="pc-info">
        {hidden ? (
          'Valores ocultos'
        ) : acima ? (
          <>
            Esse valor corresponde a {formatSalariosInteiros(pctBR)} salários mínimos brutos
            inteiros no Brasil e {formatSalariosInteiros(pctPT)} em Portugal, antes de pagar
            moradia, alimentação e outras contas.
          </>
        ) : (
          <>
            De cada 100 partes do salário, essa compra usa {formatPartes(pctBR)} no Brasil e{' '}
            {formatPartes(pctPT)} em Portugal.
          </>
        )}
      </p>

      {escala > 100 && !hidden ? (
        <p className="pc-scale" aria-hidden="true">
          Escala até {formatPercentual(escala)}
        </p>
      ) : null}

      <details className="pc-details">
        <summary>Como calculamos?</summary>
        {hidden ? (
          <p>Valores ocultos. Mostre os valores para ver salários e fontes.</p>
        ) : (
          <>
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
          </>
        )}
      </details>
    </article>
  )
}

function ProductName({ produto }) {
  return (
    <>
      <span className="pc-cat-tag">{produto.categoria}</span>
      <h4 className="pc-product">{produto.nome}</h4>
      <p className="pc-version">{produto.versao}</p>
    </>
  )
}

function CountryRow({ code, label, hidden, money, pct, width, oferta, condicao, barClass }) {
  const accessible = hidden
    ? `${label}: valores ocultos`
    : `${label}: ${money}, ${pct} do salário mínimo${oferta ? `, oferta${condicao ? ` (${condicao})` : ''}` : ''}`

  return (
    <div className="pc-row">
      <div className="pc-row-top">
        <span className="pc-country">
          <Flag code={code} />
          <strong>{label}</strong>
          {oferta && !hidden ? (
            <span className="pc-offer">Oferta{condicao ? ` · ${condicao}` : ''}</span>
          ) : null}
        </span>
        <span className="pc-nums" aria-hidden={hidden ? undefined : true}>
          {hidden ? (
            <span>Valores ocultos</span>
          ) : (
            <>
              <span>{money}</span>
              <strong className="pc-pct">{pct}</strong>
            </>
          )}
        </span>
      </div>
      <div
        className="pc-track"
        role="img"
        aria-label={accessible}
      >
        {!hidden ? (
          <div className={`pc-bar ${barClass}`} style={{ width: `${Math.min(100, Math.max(0, width))}%` }} />
        ) : null}
      </div>
    </div>
  )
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
