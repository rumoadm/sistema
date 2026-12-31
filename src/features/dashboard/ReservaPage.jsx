import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useSession } from '../../app/useSession.jsx'
import { countryOf } from '../../data/countries'
import { IconCifrao, IconEye, IconEyeOff } from '../../components/Icons'
import { monthsUntilMove } from '../action/plan'
import { DEPOSIT_ORIGINS } from '../help/extraIncomeData'
import {
  formatMoneyInput,
  parseMoneyDigits,
  readFinanceHidden,
  revealFinanceValues,
  SHOW_VALUES_TO_EDIT,
  showMoneyBrl,
  subscribeFinanceHidden,
  writeFinanceHidden,
} from '../../lib/financePrivacy'
import { saveFinance } from '../../lib/session'
import {
  COTACAO_DATA,
  COTACAO_PADRAO,
  custosIniciais,
  dataDeChegada,
  euroDaMeta,
  familiaDeReferencia,
  formatCotacao,
  formatDataCotacao,
  formatDataCurta,
  formatEuro,
  guardarPorMes,
  hojeIso,
  itensCobertura,
  metaEmReais,
  parseCotacao,
  rendaAperta,
} from './reservaMeta'
import './dashboard.css'
import './reserva.css'

const MESES_OPCOES = [1, 3, 6]

function origemLabel(id) {
  return DEPOSIT_ORIGINS.find((item) => item.id === id)?.label || 'Outro'
}

function cotacaoDe(finance) {
  return finance?.rate > 0 ? finance.rate : COTACAO_PADRAO
}

export function ReservaPage() {
  const user = useSession()
  const country = countryOf(user?.plan?.countryCode || user?.intake?.countryCode)
  const answers = user?.intake?.answers || {}
  const finance = user?.finance || null
  const [hidden, setHidden] = useState(readFinanceHidden)
  const [montando, setMontando] = useState(false)
  const [passo, setPasso] = useState(0)
  const [rascunho, setRascunho] = useState(() => custosIniciais(answers))
  const [cotacaoTexto, setCotacaoTexto] = useState(formatCotacao(COTACAO_PADRAO))
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [savedOk, setSavedOk] = useState(false)
  const [registroAberto, setRegistroAberto] = useState(false)
  const [deposito, setDeposito] = useState('')
  const [origem, setOrigem] = useState('salario')
  const [dataDeposito, setDataDeposito] = useState(hojeIso)
  const [editando, setEditando] = useState(null)
  const [ultimo, setUltimo] = useState(null)
  const [saibaMais, setSaibaMais] = useState(false)

  const cotacao = parseCotacao(cotacaoTexto) || cotacaoDe(finance)
  const mesesPrazo = monthsUntilMove(answers)
  const metaRascunho = metaEmReais(rascunho, cotacao)
  const custosSalvos = finance?.custos || null
  const metaAtual = custosSalvos ? metaEmReais(custosSalvos, cotacao) : finance?.goal || 0
  const falta = finance ? Math.max(0, metaAtual - finance.saved) : 0
  const mensalNecessario = finance ? guardarPorMes(metaAtual, finance.saved, mesesPrazo) : 0
  const chegada = finance ? dataDeChegada(falta, finance.monthly || mensalNecessario) : null
  const pesado = finance && mesesPrazo != null ? rendaAperta(mensalNecessario || finance.monthly, answers.income) : false
  const cobertura = useMemo(
    () => (custosSalvos ? itensCobertura(custosSalvos, cotacao) : []),
    [custosSalvos, cotacao],
  )
  const progresso = metaAtual ? Math.min(100, Math.round((finance.saved / metaAtual) * 100)) : 0
  const mostrarMontagem = !finance || montando

  useEffect(() => {
    document.title = 'Reserva · Rumo'
  }, [])

  useEffect(() => subscribeFinanceHidden(setHidden), [])

  useEffect(() => {
    if (!registroAberto) return undefined
    function tecla(event) {
      if (event.key === 'Escape') setRegistroAberto(false)
    }
    window.addEventListener('keydown', tecla)
    return () => window.removeEventListener('keydown', tecla)
  }, [registroAberto])

  useEffect(() => {
    if (!finance) return
    setCotacaoTexto(formatCotacao(cotacaoDe(finance)))
  }, [finance])

  function toggleHidden() {
    const next = !hidden
    setHidden(next)
    writeFinanceHidden(next)
  }

  function showValues() {
    revealFinanceValues(setHidden)
  }

  function abrirMontagem() {
    setRascunho(finance?.custos ? { ...finance.custos } : custosIniciais(answers))
    setPasso(0)
    setMontando(true)
    setError('')
    setSavedOk(false)
  }

  function atualizarRascunho(patch) {
    setRascunho((atual) => {
      const proximo = { ...atual, ...patch }
      if (patch.aluguelEur != null && atual.caucaoEur === atual.aluguelEur * 2) {
        proximo.caucaoEur = Number(patch.aluguelEur) * 2
      }
      return proximo
    })
  }

  async function salvarMeta() {
    const taxa = parseCotacao(cotacaoTexto) || COTACAO_PADRAO
    const goal = metaEmReais(rascunho, taxa)
    if (!goal) {
      setError('Confira os custos para montar a meta.')
      return
    }
    const salvo = finance?.saved || 0
    const monthly = mesesPrazo == null ? finance?.monthly || 0 : guardarPorMes(goal, salvo, mesesPrazo)
    setBusy(true)
    setError('')
    const result = await saveFinance({
      goal,
      saved: salvo,
      monthly,
      custos: rascunho,
      rate: taxa,
      rateDate: COTACAO_DATA,
      goalSource: 'custos',
      legacySaved: finance?.legacySaved ?? salvo,
      deposits: finance?.deposits || [],
    })
    setBusy(false)
    if (!result.ok) {
      setError(result.error)
      return
    }
    setMontando(false)
    setSavedOk(true)
  }

  async function salvarCotacao() {
    if (!finance?.custos) return
    const taxa = parseCotacao(cotacaoTexto)
    if (!taxa) {
      setError('Digite a cotação do euro.')
      setCotacaoTexto(formatCotacao(cotacaoDe(finance)))
      return
    }
    const goal = metaEmReais(finance.custos, taxa)
    const monthly = mesesPrazo == null ? finance.monthly : guardarPorMes(goal, finance.saved, mesesPrazo)
    setBusy(true)
    setError('')
    const result = await saveFinance({
      goal,
      saved: finance.saved,
      monthly,
      custos: finance.custos,
      rate: taxa,
      rateDate: finance.rateDate || COTACAO_DATA,
      goalSource: 'custos',
    })
    setBusy(false)
    if (!result.ok) {
      setError(result.error)
      setCotacaoTexto(formatCotacao(cotacaoDe(finance)))
    }
  }

  async function registrar(event) {
    event.preventDefault()
    if (!finance) return
    const amount = parseMoneyDigits(deposito)
    if (!amount) {
      setError('Digite quanto você guardou.')
      return
    }
    setBusy(true)
    setError('')
    if (editando) {
      const deposits = (finance.deposits || []).map((item) =>
        item.id === editando.id ? { ...item, amount, origin: origem, date: dataDeposito, currency: 'BRL' } : item,
      )
      const anterior = editando.amount
      const byOrigin = { ...(finance.byOrigin || {}) }
      byOrigin[editando.origin] = Math.max(0, (byOrigin[editando.origin] || 0) - anterior)
      byOrigin[origem] = (byOrigin[origem] || 0) + amount
      const result = await saveFinance({
        goal: metaAtual,
        saved: Math.max(0, finance.saved - anterior + amount),
        monthly: finance.monthly,
        byOrigin,
        deposits,
      })
      setBusy(false)
      if (!result.ok) {
        setError(result.error)
        return
      }
      setEditando(null)
      setRegistroAberto(false)
      setDeposito('')
      setUltimo(null)
      return
    }
    const id = `dep_${Date.now().toString(36)}`
    const result = await saveFinance({
      goal: metaAtual,
      saved: finance.saved + amount,
      monthly: finance.monthly,
      depositOrigin: origem,
      depositAmount: amount,
      depositDate: dataDeposito,
      depositId: id,
    })
    setBusy(false)
    if (!result.ok) {
      setError(result.error)
      return
    }
    setUltimo({ id, amount, origin: origem })
    setDeposito('')
    setRegistroAberto(false)
  }

  async function desfazer() {
    if (!finance || !ultimo) return
    setBusy(true)
    setError('')
    const result = await saveFinance({
      goal: metaAtual,
      saved: Math.max(0, finance.saved - ultimo.amount),
      monthly: finance.monthly,
      undoId: ultimo.id,
      undoOrigin: ultimo.origin,
      undoAmount: ultimo.amount,
    })
    setBusy(false)
    if (!result.ok) {
      setError(result.error)
      return
    }
    setDeposito(String(ultimo.amount))
    setOrigem(ultimo.origin || 'salario')
    setUltimo(null)
    setRegistroAberto(true)
  }

  async function excluirDeposito(item) {
    if (!finance) return
    setBusy(true)
    setError('')
    const byOrigin = { ...(finance.byOrigin || {}) }
    byOrigin[item.origin] = Math.max(0, (byOrigin[item.origin] || 0) - item.amount)
    const result = await saveFinance({
      goal: metaAtual,
      saved: Math.max(0, finance.saved - item.amount),
      monthly: finance.monthly,
      byOrigin,
      deposits: (finance.deposits || []).filter((dep) => dep.id !== item.id),
    })
    setBusy(false)
    if (!result.ok) setError(result.error)
    if (ultimo?.id === item.id) setUltimo(null)
  }

  function abrirRegistro(item) {
    if (hidden) {
      showValues()
      return
    }
    setEditando(item || null)
    setDeposito(item ? String(item.amount) : '')
    setOrigem(item?.origin || 'salario')
    setDataDeposito(item?.date || hojeIso())
    setRegistroAberto(true)
    setError('')
  }

  const referencia = familiaDeReferencia(rascunho.adultos, rascunho.filhos)

  return (
    <div className="page dash reserva-page">
      <p className="eyebrow">
        {country ? (
          <>
            Meu plano <span aria-hidden="true">/</span> {country.name}
          </>
        ) : (
          'Plano financeiro'
        )}
      </p>
      <header className="reserva-head">
        <span className="dash-finance-piggy" aria-hidden="true">
          <IconCifrao />
        </span>
        <div className="reserva-head-copy">
          <h1>Reserva</h1>
          <p className="lead">Quanto você precisa guardar para se mudar com segurança.</p>
        </div>
        <button
          type="button"
          className="dash-finance-eye"
          onClick={toggleHidden}
          aria-pressed={hidden}
          aria-label={hidden ? 'Mostrar valores' : 'Ocultar valores'}
          title={hidden ? 'Mostrar valores' : 'Ocultar valores'}
        >
          {hidden ? <IconEyeOff /> : <IconEye />}
        </button>
      </header>

      {mostrarMontagem ? (
        <section className="reserva-montagem" aria-labelledby="reserva-montagem-titulo">
          {passo === 0 ? (
            <>
              <h2 id="reserva-montagem-titulo">Quem vai com você?</h2>
              <div className="reserva-passo-campos">
                <label>
                  Adultos
                  <input
                    type="number"
                    min="1"
                    max="8"
                    inputMode="numeric"
                    value={rascunho.adultos}
                    onChange={(event) => atualizarRascunho({ adultos: Math.max(1, Number(event.target.value) || 1) })}
                  />
                </label>
                <label>
                  Crianças
                  <input
                    type="number"
                    min="0"
                    max="8"
                    inputMode="numeric"
                    value={rascunho.filhos}
                    onChange={(event) => atualizarRascunho({ filhos: Math.max(0, Number(event.target.value) || 0) })}
                  />
                </label>
              </div>
              <button type="button" className="btn" onClick={() => setPasso(1)}>
                Continuar
              </button>
            </>
          ) : null}

          {passo === 1 ? (
            <>
              <h2 id="reserva-montagem-titulo">Por quantos meses quer estar coberto?</h2>
              <div className="reserva-opcoes" role="group" aria-label="Meses de cobertura">
                {MESES_OPCOES.map((meses) => (
                  <button
                    key={meses}
                    type="button"
                    className={rascunho.meses === meses ? 'reserva-opcao on' : 'reserva-opcao'}
                    aria-pressed={rascunho.meses === meses}
                    onClick={() => atualizarRascunho({ meses })}
                  >
                    {meses} {meses === 1 ? 'mês' : 'meses'}
                  </button>
                ))}
              </div>
              <div className="reserva-passo-acoes">
                <button type="button" className="reserva-link" onClick={() => setPasso(0)}>
                  Voltar
                </button>
                <button type="button" className="btn" onClick={() => setPasso(2)}>
                  Continuar
                </button>
              </div>
            </>
          ) : null}

          {passo === 2 ? (
            <>
              <h2 id="reserva-montagem-titulo">Confira os custos</h2>
              {!referencia ? <p className="reserva-aviso">Ajuste para a sua família</p> : null}
              <div className="reserva-custos">
                <label>
                  Aluguel
                  <span>
                    € por mês × {rascunho.meses}
                  </span>
                  <input
                    inputMode="numeric"
                    value={rascunho.aluguelEur || ''}
                    onChange={(event) => atualizarRascunho({ aluguelEur: Number(event.target.value.replace(/\D/g, '')) || 0 })}
                  />
                </label>
                <label>
                  Contas e mercado
                  <span>
                    € por mês × {rascunho.meses}
                  </span>
                  <input
                    inputMode="numeric"
                    value={rascunho.contasEur || ''}
                    onChange={(event) => atualizarRascunho({ contasEur: Number(event.target.value.replace(/\D/g, '')) || 0 })}
                  />
                </label>
                <label>
                  Caução
                  <span>2 aluguéis, estimativa. Varia por contrato.</span>
                  <input
                    inputMode="numeric"
                    value={rascunho.caucaoEur || ''}
                    onChange={(event) => atualizarRascunho({ caucaoEur: Number(event.target.value.replace(/\D/g, '')) || 0 })}
                  />
                </label>
                <label>
                  Vistos
                  <span>€ por pessoa</span>
                  <input
                    inputMode="numeric"
                    value={rascunho.vistoEur || ''}
                    onChange={(event) => atualizarRascunho({ vistoEur: Number(event.target.value.replace(/\D/g, '')) || 0 })}
                  />
                </label>
                <label>
                  Passagens
                  <span>em reais</span>
                  <input
                    inputMode="numeric"
                    value={rascunho.passagensBrl ? formatMoneyInput(rascunho.passagensBrl) : ''}
                    onChange={(event) => atualizarRascunho({ passagensBrl: parseMoneyDigits(event.target.value) })}
                    placeholder="R$ 0"
                  />
                </label>
                <label>
                  Outros
                  <span>opcional, em euro</span>
                  <input
                    inputMode="numeric"
                    value={rascunho.outrosEur || ''}
                    onChange={(event) => atualizarRascunho({ outrosEur: Number(event.target.value.replace(/\D/g, '')) || 0 })}
                  />
                </label>
              </div>
              <div className="reserva-passo-acoes">
                <button type="button" className="reserva-link" onClick={() => setPasso(1)}>
                  Voltar
                </button>
                <button type="button" className="btn" onClick={() => setPasso(3)}>
                  Continuar
                </button>
              </div>
            </>
          ) : null}

          {passo === 3 ? (
            <>
              <h2 id="reserva-montagem-titulo">Sua meta: {showMoneyBrl(metaRascunho, hidden)}</h2>
              <p className="reserva-euro">cerca de {hidden ? '€ ••••' : formatEuro(euroDaMeta(metaRascunho, cotacao))}</p>
              <Cotacao
                valor={cotacaoTexto}
                onChange={setCotacaoTexto}
                hidden={hidden}
              />
              {error ? <p className="dash-finance-error">{error}</p> : null}
              <div className="reserva-passo-acoes">
                <button type="button" className="reserva-link" onClick={() => setPasso(2)}>
                  Voltar
                </button>
                {hidden ? (
                  <button type="button" className="btn" onClick={showValues}>
                    {SHOW_VALUES_TO_EDIT}
                  </button>
                ) : (
                  <button type="button" className="btn" disabled={busy} onClick={salvarMeta}>
                    Usar esta meta
                  </button>
                )}
              </div>
            </>
          ) : null}
        </section>
      ) : (
        <>
          <section className="reserva-destaque" aria-label="Progresso da reserva">
            <p className="reserva-ja-tem">
              Você já tem {showMoneyBrl(finance.saved, hidden)} de {showMoneyBrl(metaAtual, hidden)}
            </p>
            <div className="dash-finance-progress" style={{ '--finance-progress': `${progresso}%` }}>
              <span />
            </div>
            <p className="reserva-euro">
              cerca de {hidden ? '€ ••••' : formatEuro(euroDaMeta(finance.saved, cotacao))} de{' '}
              {hidden ? '€ ••••' : formatEuro(euroDaMeta(metaAtual, cotacao))}
            </p>
          </section>

          <p className="reserva-frase">
            {falta === 0
              ? 'A meta já está coberta.'
              : chegada
                ? `Guardando ${showMoneyBrl(finance.monthly || mensalNecessario, hidden)} por mês, você chega em ${chegada.texto}.`
                : 'Informe a data da mudança para calcular quando a meta fecha.'}
          </p>

          {pesado ? (
            <div className="reserva-saidas">
              <p>O valor por mês pode ficar alto para o prazo.</p>
              <Link to={country ? `/paises/${country.code}?editar=1` : '/plano'}>Mudar o prazo</Link>
              <button type="button" className="reserva-link" onClick={abrirMontagem}>
                Reduzir custos
              </button>
              <Link to="/ajuda/renda">Juntar mais</Link>
            </div>
          ) : null}

          {hidden ? (
            <button type="button" className="btn ghost" onClick={showValues}>
              {SHOW_VALUES_TO_EDIT}
            </button>
          ) : (
            <button type="button" className="btn" onClick={() => abrirRegistro(null)}>
              Registrar valor guardado
            </button>
          )}

          {ultimo ? (
            <p className="reserva-undo">
              Guardou {showMoneyBrl(ultimo.amount, hidden)}.{' '}
              <button type="button" disabled={busy} onClick={desfazer}>
                Desfazer
              </button>
            </p>
          ) : null}

          {finance.goalSource !== 'custos' || !custosSalvos ? (
            <button type="button" className="reserva-link" onClick={abrirMontagem}>
              Recalcular com os custos reais
            </button>
          ) : null}

          {cobertura.length ? (
            <section className="reserva-cobertura" aria-labelledby="reserva-cobertura-titulo">
              <h2 id="reserva-cobertura-titulo">O que sua reserva cobre</h2>
              <ul>
                {cobertura.map((item) => {
                  const coberto = finance.saved >= item.ate
                  return (
                    <li key={item.id} className={coberto ? 'is-coberto' : ''}>
                      <span aria-hidden="true">{coberto ? '✓' : ''}</span>
                      <span>{item.label}</span>
                      <strong>{showMoneyBrl(item.brl, hidden)}</strong>
                    </li>
                  )
                })}
              </ul>
            </section>
          ) : null}

          <section className="reserva-historico" aria-labelledby="reserva-historico-titulo">
            <h2 id="reserva-historico-titulo">Histórico</h2>
            {hidden ? (
              <p className="reserva-muted">Valores ocultos.</p>
            ) : (
              <ul>
                {finance.legacySaved > 0 ? (
                  <li>
                    <span>Saldo anterior</span>
                    <strong>{showMoneyBrl(finance.legacySaved, hidden)}</strong>
                  </li>
                ) : null}
                {(finance.deposits || []).map((item) => (
                  <li key={item.id}>
                    <span>
                      {formatDataCurta(item.date) || 'Sem data'} · {origemLabel(item.origin)}
                    </span>
                    <strong>{showMoneyBrl(item.amount, hidden)}</strong>
                    <button type="button" className="reserva-link" onClick={() => abrirRegistro(item)}>
                      Editar
                    </button>
                    <button type="button" className="reserva-link" disabled={busy} onClick={() => excluirDeposito(item)}>
                      Excluir
                    </button>
                  </li>
                ))}
                {!finance.legacySaved && !(finance.deposits || []).length ? <li>Nenhum valor registrado ainda.</li> : null}
              </ul>
            )}
          </section>

          {custosSalvos ? (
            <Cotacao valor={cotacaoTexto} onChange={setCotacaoTexto} onBlur={salvarCotacao} hidden={hidden} />
          ) : null}

          {savedOk ? <p className="reserva-ok">Meta salva. As tarefas da etapa Reserva foram atualizadas.</p> : null}
          {error ? <p className="dash-finance-error">{error}</p> : null}

          {custosSalvos ? (
            <button type="button" className="reserva-link" onClick={abrirMontagem}>
              Ajustar meta
            </button>
          ) : null}
        </>
      )}

      <details className="reserva-saiba" open={saibaMais} onToggle={(event) => setSaibaMais(event.currentTarget.open)}>
        <summary>Saiba mais</summary>
        <p>
          O consulado pode pedir comprovação de renda. O que apresentar depende do motivo da viagem.{' '}
          <Link to="/acao?etapa=visto">Entender minhas opções de visto</Link>
        </p>
      </details>

      <p className="reserva-back">
        <Link className="btn ghost" to="/plano">
          Voltar ao plano
        </Link>
      </p>

      {registroAberto ? (
        <div className="reserva-fundo" onClick={() => setRegistroAberto(false)}>
          <form
            className="reserva-dialogo"
            role="dialog"
            aria-modal="true"
            aria-labelledby="reserva-registro-titulo"
            onClick={(event) => event.stopPropagation()}
            onSubmit={registrar}
          >
            <h2 id="reserva-registro-titulo">{editando ? 'Editar valor guardado' : 'Registrar valor guardado'}</h2>
            <label>
              Valor
              <input
                inputMode="numeric"
                value={deposito ? formatMoneyInput(deposito) : ''}
                onChange={(event) => setDeposito(String(parseMoneyDigits(event.target.value) || ''))}
                placeholder="R$ 0"
              />
            </label>
            <label>
              Origem
              <select value={origem} onChange={(event) => setOrigem(event.target.value)}>
                {DEPOSIT_ORIGINS.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.label}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Data
              <input type="date" value={dataDeposito} onChange={(event) => setDataDeposito(event.target.value)} />
            </label>
            {!editando && finance?.monthly ? (
              <button type="button" className="reserva-link" onClick={() => setDeposito(String(finance.monthly))}>
                Usar meta do mês
              </button>
            ) : null}
            {error ? <p className="dash-finance-error">{error}</p> : null}
            <div className="reserva-passo-acoes">
              <button type="button" className="reserva-link" onClick={() => setRegistroAberto(false)}>
                Cancelar
              </button>
              <button type="submit" className="btn" disabled={busy || !parseMoneyDigits(deposito)}>
                {editando ? 'Salvar' : 'Guardar'}
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </div>
  )
}

function Cotacao({ valor, onChange, onBlur, hidden }) {
  return (
    <label className="reserva-cotacao">
      <span>1 euro = R$</span>
      <input
        inputMode="decimal"
        value={hidden ? '••••' : valor}
        disabled={hidden}
        onChange={(event) => onChange(event.target.value)}
        onBlur={onBlur}
        aria-label="Cotação do euro em reais"
      />
      <small>
        Cotação de {formatDataCotacao(COTACAO_DATA)}. O câmbio muda. Confira antes de comprar.
      </small>
    </label>
  )
}
