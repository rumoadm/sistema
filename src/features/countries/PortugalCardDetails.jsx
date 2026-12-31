import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useSession } from '../../app/useSession.jsx'
import { cidadePtById } from '../../data/cidades-pt'
import {
  climaCidadeKey,
  climaCidades,
  climaDados,
  formatEuroCentimos,
  formatTemp,
  MESES_PT,
  portugalCards,
  salarioAnoAtual,
  salarioPortugal,
  snapshotFusos,
} from '../../lib/portugalCards'
import { PaisPainel } from './PaisInfoCards'
import './portugal-card-details.css'

const cards = portugalCards()
const CIDADE_CLIMA_PADRAO = 'Lisboa'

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

export function CuriosidadesDetail({ item }) {
  return (
    <PaisPainel
      painel={item?.painel}
      acoes={{
        renda: (
          <div className="pt-actions">
            <Link className="btn ghost" to="/ajuda/cidade">
              Ver como escolher uma moradia
            </Link>
          </div>
        ),
      }}
    />
  )
}

export function ClimaDetail() {
  const user = useSession()
  const planCity = cidadePtById(user?.plan?.destinationCityId)
  const planKey = climaCidadeKey(planCity?.id || planCity?.nome)
  const moveMonth = monthFromMoveDate(user?.intake?.answers?.moveDate || user?.plan?.answers?.moveDate)

  const [cidadeKey, setCidadeKey] = useState(planKey || CIDADE_CLIMA_PADRAO)
  const [mesIndex, setMesIndex] = useState(() => moveMonth ?? new Date().getMonth())
  const [leiriaOk, setLeiriaOk] = useState(false)

  useEffect(() => {
    if (planKey) {
      setCidadeKey(planKey)
      setLeiriaOk(false)
    }
  }, [planKey])

  useEffect(() => {
    if (moveMonth != null) setMesIndex(moveMonth)
  }, [moveMonth])

  const ativa = cidadeKey
  const dados = ativa ? climaDados(ativa) : null
  const precisaAceite = ativa === 'Leiria' && dados?.referenciaExterna && !leiriaOk
  const mesNome = MESES_PT[mesIndex]
  const todas = climaCidades()

  function onSelectCidade(value) {
    setCidadeKey(value)
    setLeiriaOk(false)
  }

  return (
    <div className="pt-detail">
      <div className="pt-row-fields">
        <div className="pt-field">
          <label htmlFor="pt-clima-cidade">Cidade</label>
          <select
            id="pt-clima-cidade"
            value={cidadeKey}
            onChange={(e) => onSelectCidade(e.target.value)}
          >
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
            <li>
              <span>Dias de chuva</span>
              <strong>{Math.round(dados.diasChuva[mesIndex])}</strong>
            </li>
          </ul>
        </section>
      ) : null}

      <details className="pt-sources">
        <summary>
          Fontes e data
          {cards.atualizadoEm ? ` · ${formatData(cards.atualizadoEm)}` : ''}
        </summary>
        <ol>
          <li>
            <a
              href={dados?.url || cards.clima.cidades.Lisboa.url}
              target="_blank"
              rel="noopener noreferrer"
            >
              {labelFonte(dados?.url || cards.clima.cidades.Lisboa.url)}
            </a>
          </li>
        </ol>
      </details>
    </div>
  )
}

export function SalarioDetail() {
  const sal = salarioPortugal()
  const atual = salarioAnoAtual()
  const minimoLabel = formatEuroCentimos(sal.minimoMensalBrutoCentimos)

  return (
    <div className="pt-detail">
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
      value: formatEuroCentimos(sal.minimoMensalBrutoCentimos),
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
