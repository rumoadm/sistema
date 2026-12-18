import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useSession } from '../../app/useSession.jsx'
import { cidadePtById } from '../../data/cidades-pt'
import {
  readFinanceHidden,
  subscribeFinanceHidden,
  writeFinanceHidden,
} from '../../lib/financePrivacy'
import {
  climaCidadeKey,
  climaCidades,
  climaDados,
  dicaClimaMes,
  formatEuroCentimos,
  formatPercentualPt,
  formatTemp,
  MESES_PT,
  parseEuroInput,
  percentualGasto,
  portugalCards,
  salarioAnoAtual,
  salarioPortugal,
  snapshotFusos,
  textoChuva,
} from '../../lib/portugalCards'
import './portugal-card-details.css'

const cards = portugalCards()
const EXEMPLOS_CLIMA = ['Braga', 'Porto', 'Lisboa']

function useClock(ms = 20_000) {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const tick = () => setNow(new Date())
    const id = setInterval(tick, ms)
    function onVis() {
      if (document.visibilityState === 'visible') tick()
    }
    document.addEventListener('visibilitychange', onVis)
    return () => {
      clearInterval(id)
      document.removeEventListener('visibilitychange', onVis)
    }
  }, [ms])
  return now
}

function useFinanceHide() {
  const [hidden, setHidden] = useState(readFinanceHidden)
  useEffect(() => subscribeFinanceHidden(setHidden), [])
  function toggle() {
    const next = !hidden
    setHidden(next)
    writeFinanceHidden(next)
  }
  return { hidden, toggle }
}

function FontesBlock({ links, atualizadoEm }) {
  return (
    <div className="pt-sources">
      <p>
        Fontes e data da consulta
        {atualizadoEm ? ` · ${formatData(atualizadoEm)}` : ''}
      </p>
      <ol>
        {links.map((url) => (
          <li key={url}>
            <a href={url} target="_blank" rel="noopener noreferrer">
              {labelFonte(url)}
            </a>
          </li>
        ))}
      </ol>
    </div>
  )
}

export function CuriosidadesDetail() {
  const user = useSession()
  const now = useClock()
  const city = cidadePtById(user?.plan?.destinationCityId)
  const cidadeNome = city?.nome || 'Lisboa'
  const cidadeExemplo = !city
  const snap = snapshotFusos(now)
  const convertido =
    snap.convertidoRelativo != null
      ? `${snap.horaConvertida} (${snap.convertidoRelativo})`
      : snap.horaConvertida

  return (
    <div className="pt-detail">
      <section className="pt-block" aria-labelledby="pt-hora-title">
        <h4 id="pt-hora-title">Que horas são aí?</h4>
        <p>
          Agora são {snap.horaBR} em Brasília e {snap.horaPT} em {cidadeNome}
          {cidadeExemplo ? ' (exemplo)' : ''}. Se você ligar para o Brasil às {snap.horaExemplo} de{' '}
          {cidadeNome} hoje, em Brasília serão {convertido}.
        </p>
        <p className="pt-muted">
          Portugal muda o relógio durante o ano. Por isso, a diferença também muda. Confira o
          horário antes de combinar uma entrevista ou uma chamada com a família.
        </p>
      </section>

      <section className="pt-block" aria-labelledby="pt-cafe-title">
        <h4 id="pt-cafe-title">Seu primeiro café em Portugal</h4>
        <p>
          Se a hospedagem diz “pequeno-almoço incluído”, pode comemorar. É o café da manhã. Na
          padaria, uma “bica” é um café expresso. Quer café com leite servido num copo? Peça um
          “galão”.
        </p>
      </section>

      <section className="pt-block" aria-labelledby="pt-renda-title">
        <h4 id="pt-renda-title">Uma palavra que muda de sentido</h4>
        <p>
          Viu “renda mensal” num anúncio de apartamento? É o aluguel que você paga todo mês.
          “Arrendar” é alugar. Para perguntar quanto custa, diga “Qual é o valor da renda? A água e
          a luz estão incluídas?”
        </p>
        <div className="pt-actions">
          <Link className="btn ghost" to="/ajuda/cidade">
            Ver como escolher uma moradia
          </Link>
        </div>
      </section>

      <FontesBlock links={snap.fontes} atualizadoEm={cards.atualizadoEm} />
    </div>
  )
}

export function ClimaDetail() {
  const user = useSession()
  const planCity = cidadePtById(user?.plan?.destinationCityId)
  const planKey = climaCidadeKey(planCity?.id || planCity?.nome)
  const moveMonth = monthFromMoveDate(user?.intake?.answers?.moveDate || user?.plan?.answers?.moveDate)

  const [exemploKey, setExemploKey] = useState(null)
  const [cidadeKey, setCidadeKey] = useState(planKey || '')
  const [mesIndex, setMesIndex] = useState(() => moveMonth ?? new Date().getMonth())
  const [leiriaOk, setLeiriaOk] = useState(false)

  useEffect(() => {
    if (planKey) {
      setCidadeKey(planKey)
      setExemploKey(null)
    }
  }, [planKey])

  useEffect(() => {
    if (moveMonth != null) setMesIndex(moveMonth)
  }, [moveMonth])

  const ativa = cidadeKey || exemploKey
  const dados = ativa ? climaDados(ativa) : null
  const precisaAceite = ativa === 'Leiria' && dados?.referenciaExterna && !leiriaOk
  const mesNome = MESES_PT[mesIndex]
  const todas = climaCidades()

  function escolherExemplo(nome) {
    setExemploKey(nome)
    setCidadeKey(nome)
    setLeiriaOk(false)
  }

  function onSelectCidade(value) {
    setCidadeKey(value)
    setExemploKey(null)
    setLeiriaOk(false)
  }

  return (
    <div className="pt-detail">
      {!planKey ? (
        <div className="pt-block">
          <h4>Compare por cidade</h4>
          <p className="pt-muted">
            Sem cidade no plano, use um exemplo. Mudar o exemplo não altera a escolha do plano.
          </p>
          <div className="pt-chip-row" role="group" aria-label="Cidades de exemplo">
            {EXEMPLOS_CLIMA.map((nome) => (
              <button
                key={nome}
                type="button"
                className="pt-chip"
                aria-pressed={ativa === nome}
                onClick={() => escolherExemplo(nome)}
              >
                {nome}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      <div className="pt-row-fields">
        <div className="pt-field">
          <label htmlFor="pt-clima-cidade">Cidade</label>
          <select
            id="pt-clima-cidade"
            value={cidadeKey}
            onChange={(e) => onSelectCidade(e.target.value)}
          >
            <option value="">Escolha uma cidade</option>
            {todas.map((nome) => (
              <option key={nome} value={nome}>
                {nome === 'Leiria' ? 'Leiria · consultar região' : nome}
              </option>
            ))}
          </select>
        </div>
        <div className="pt-field">
          <label htmlFor="pt-clima-mes">Mês</label>
          <select
            id="pt-clima-mes"
            value={mesIndex}
            onChange={(e) => setMesIndex(Number(e.target.value))}
          >
            {MESES_PT.map((nome, i) => (
              <option key={nome} value={i}>
                {nome}
              </option>
            ))}
          </select>
        </div>
      </div>

      {precisaAceite ? (
        <div className="pt-block">
          <p>
            Leiria · consultar região. Não há ficha local validada neste pacote. A referência
            disponível é São Pedro de Moel, no litoral.
          </p>
          <div className="pt-actions">
            <button type="button" className="btn" onClick={() => setLeiriaOk(true)}>
              Ver São Pedro de Moel
            </button>
          </div>
        </div>
      ) : null}

      {dados && !precisaAceite ? (
        <section className="pt-block" aria-labelledby="pt-clima-mes-title">
          <h4 id="pt-clima-mes-title">
            Como costuma ser {mesNome} em{' '}
            {ativa === 'Leiria' ? 'São Pedro de Moel' : ativa}?
          </h4>
          {ativa === 'Leiria' ? (
            <p className="pt-callout">
              São Pedro de Moel, referência do litoral. O clima no centro de Leiria pode ser
              diferente.
            </p>
          ) : null}
          <ul className="pt-stats">
            <li>
              <span>Média geral</span>
              <strong>{formatTemp(dados.media[mesIndex])} °C</strong>
            </li>
            <li>
              <span>Média das mínimas</span>
              <strong>{formatTemp(dados.minimaMedia[mesIndex])} °C</strong>
            </li>
            <li>
              <span>Média das máximas</span>
              <strong>{formatTemp(dados.maximaMedia[mesIndex])} °C</strong>
            </li>
          </ul>
          <p className="pt-muted">
            Pegamos a menor temperatura de cada dia e calculamos a média. Fizemos o mesmo com a
            maior. Em um dia específico, pode fazer mais frio ou mais calor.
          </p>
          <p>{textoChuva(mesNome, dados.diasChuva[mesIndex])}</p>
          <p className="pt-muted">
            São médias históricas de {cards.clima.periodo}, medidas na estação de {dados.estacao}.
            Contamos como dia de chuva aquele com pelo menos {cards.clima.limiarChuvaMm} mm de
            precipitação. Para fazer a mala, confira a previsão perto da viagem.
          </p>
          <p>{dicaClimaMes(dados, mesIndex)}</p>
          <div className="pt-actions">
            <button
              type="button"
              className="btn ghost"
              onClick={() => setMesIndex((m) => (m + 1) % 12)}
            >
              Comparar com outro mês
            </button>
            <a className="btn ghost" href={dados.url} target="_blank" rel="noopener noreferrer">
              Ver dados do IPMA
            </a>
          </div>
        </section>
      ) : null}

      {!ativa ? (
        <p className="pt-muted">Escolha uma cidade para ver as médias do mês.</p>
      ) : null}

      <FontesBlock
        links={dados?.url ? [dados.url] : [cards.clima.cidades.Lisboa.url]}
        atualizadoEm={cards.atualizadoEm}
      />
    </div>
  )
}

export function SalarioDetail({ onOpenCompra }) {
  const sal = salarioPortugal()
  const { hidden, toggle } = useFinanceHide()
  const atual = salarioAnoAtual()
  const [gastoRaw, setGastoRaw] = useState('')
  const [liquidoRaw, setLiquidoRaw] = useState('')
  const [usouExemplo, setUsouExemplo] = useState(false)

  const gasto = parseEuroInput(gastoRaw)
  const liquido = parseEuroInput(liquidoRaw)
  const pctBruto = percentualGasto(gasto, sal.minimoMensalBrutoCentimos)
  const pctLiquido = percentualGasto(gasto, liquido)

  const minimoLabel = formatEuroCentimos(sal.minimoMensalBrutoCentimos, { hidden })

  return (
    <div className="pt-detail">
      <div className="pt-actions">
        <button
          type="button"
          className="btn ghost"
          onClick={toggle}
          aria-pressed={hidden}
          aria-label={hidden ? 'Mostrar valores' : 'Ocultar valores'}
        >
          {hidden ? 'Mostrar valores' : 'Ocultar valores'}
        </button>
      </div>

      {!atual ? (
        <p className="pt-banner">
          Dado histórico de {sal.ano}. Comparações atuais suspensas até nova validação.
        </p>
      ) : null}

      <section className="pt-block" aria-labelledby="pt-sal-bruto">
        <h4 id="pt-sal-bruto">Esse dinheiro todo cai na conta?</h4>
        <p>
          O salário bruto é o valor antes dos descontos. O líquido é o que você recebe depois
          deles. Se uma vaga oferece {minimoLabel} brutos por mês, use o valor líquido para
          planejar o aluguel e as compras.
        </p>
        <p className="pt-muted">
          Este é o mínimo mensal de referência para trabalho em tempo integral em {sal.regiao} em{' '}
          {sal.ano}. Madeira e Açores têm regras próprias. Sua proposta pode ser diferente. Esse
          valor não informa quanto ganha alguém da sua profissão.
        </p>
      </section>

      <section className="pt-block" aria-labelledby="pt-sal-peso">
        <h4 id="pt-sal-peso">Quanto uma despesa pesa no salário?</h4>
        <p className="pt-muted">
          Digite um gasto mensal em euros, como o aluguel de um quarto.
        </p>
        <div className="pt-field">
          <label htmlFor="pt-gasto">Gasto mensal em euros</label>
          <input
            id="pt-gasto"
            inputMode="decimal"
            autoComplete="off"
            placeholder={hidden ? '••••' : '0,00'}
            value={hidden ? '' : gastoRaw}
            disabled={hidden || !atual}
            onChange={(e) => {
              setUsouExemplo(false)
              setGastoRaw(e.target.value)
            }}
            aria-label={hidden ? 'Gasto mensal oculto' : 'Gasto mensal em euros'}
          />
        </div>
        <div className="pt-actions">
          <button
            type="button"
            className="btn ghost"
            disabled={hidden || !atual}
            onClick={() => {
              const euros = (sal.exemploDespesaCentimos / 100).toLocaleString('pt-BR', {
                minimumFractionDigits: 0,
                maximumFractionDigits: 2,
              })
              setGastoRaw(euros)
              setUsouExemplo(true)
            }}
          >
            Usar exemplo fictício
          </button>
        </div>
        {usouExemplo && !hidden ? (
          <p className="pt-callout">
            Exemplo inventado para explicar a conta. Não é uma cotação de aluguel.
          </p>
        ) : null}

        {atual && gasto != null && pctBruto != null && !hidden ? (
          <p className="pt-result">
            {formatEuroCentimos(gasto)} representa {formatPercentualPt(pctBruto)} do salário mínimo
            bruto. Depois dos descontos, esse mesmo gasto pode ocupar uma parte maior do dinheiro
            que você recebe.
          </p>
        ) : null}
        {hidden && gastoRaw ? <p className="pt-result">Valores ocultos</p> : null}

        <p className="pt-muted">Quer comparar com a sua proposta?</p>
        <div className="pt-field">
          <label htmlFor="pt-liquido">Salário líquido mensal em euros</label>
          <input
            id="pt-liquido"
            inputMode="decimal"
            autoComplete="off"
            placeholder={hidden ? '••••' : '0,00'}
            value={hidden ? '' : liquidoRaw}
            disabled={hidden || !atual}
            onChange={(e) => setLiquidoRaw(e.target.value)}
            aria-label={hidden ? 'Salário líquido oculto' : 'Salário líquido mensal em euros'}
          />
        </div>

        {atual && !hidden && gasto != null && liquido != null && liquido > 0 && pctLiquido != null ? (
          <p className="pt-result">
            {gasto > liquido
              ? 'Esse gasto sozinho passa do seu salário líquido.'
              : `Com o seu salário líquido, o gasto representa ${formatPercentualPt(pctLiquido)}.`}
          </p>
        ) : null}

        <p className="pt-muted">
          Este cálculo não comprova recursos para visto. Nada aqui é gravado na Reserva.
        </p>

        {onOpenCompra ? (
          <div className="pt-actions">
            <button type="button" className="btn" onClick={onOpenCompra}>
              Comparar produtos com o Brasil
            </button>
          </div>
        ) : null}
      </section>

      <FontesBlock links={[sal.fonte]} atualizadoEm={cards.atualizadoEm} />
    </div>
  )
}

/** Resumo dinâmico do card fechado. */
export function facePortugalCard(itemId, { cityId, moveDate, now = new Date() } = {}) {
  if (itemId === 'chegada') {
    const city = cidadePtById(cityId)
    const cidade = city?.nome || 'Lisboa'
    const snap = snapshotFusos(now)
    return {
      value: snap.rotuloDiff,
      label: `${cidade} em relação a Brasília agora`,
    }
  }
  if (itemId === 'clima') {
    const city = cidadePtById(cityId)
    const key = climaCidadeKey(city?.id || city?.nome)
    const mes = monthFromMoveDate(moveDate) ?? now.getMonth()
    if (!key) {
      return { value: 'Clima por cidade', label: 'Compare os meses da viagem' }
    }
    if (key === 'Leiria') {
      return { value: 'Clima por cidade', label: 'Leiria · consultar região' }
    }
    const dados = climaDados(key)
    if (!dados) return { value: 'Clima por cidade', label: 'Compare os meses da viagem' }
    return {
      value: `${formatTemp(dados.media[mes])} °C`,
      label: `Média em ${key} em ${MESES_PT[mes]}`,
    }
  }
  if (itemId === 'renda') {
    const sal = salarioPortugal()
    return {
      value: `${formatEuroCentimos(sal.minimoMensalBrutoCentimos)} por mês`,
      label: `Mínimo antes dos descontos em ${sal.regiao} · ${sal.ano}`,
    }
  }
  return null
}

function monthFromMoveDate(moveDate) {
  if (!moveDate) return null
  const d = new Date(`${moveDate}T12:00:00`)
  if (!Number.isFinite(d.getTime())) return null
  return d.getMonth()
}

function formatData(iso) {
  const [y, m, d] = String(iso).slice(0, 10).split('-')
  if (!y || !m || !d) return iso
  return `${d}/${m}/${y}`
}

function labelFonte(url) {
  try {
    const host = new URL(url).hostname.replace(/^www\./, '')
    return host
  } catch {
    return url
  }
}
