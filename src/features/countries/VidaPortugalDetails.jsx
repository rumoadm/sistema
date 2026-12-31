import { useMemo, useState } from 'react'
import { Flag } from '../../components/Flag'
import { useSession } from '../../app/useSession.jsx'
import { cidadePtById } from '../../data/cidades-pt'
import {
  faceSeguranca,
  faceSaude,
  faceTransporte,
  formatCentimosEuro,
  fraseVariacao,
  MEDIA_TARIFA,
  tarifaCidadeKey,
  tarifaConsulta,
  transporteAnoAtual,
  vidaPortugal,
} from '../../lib/vidaPortugal'
import { PaisPainel } from './PaisInfoCards'
import './portugal-card-details.css'

const dados = vidaPortugal()

function Fontes({ links, atualizadoEm }) {
  return (
    <details className="pt-sources">
      <summary>
        Fontes e data
        {atualizadoEm ? ` · ${formatData(atualizadoEm)}` : ''}
      </summary>
      <ol>
        {links.map((url) => (
          <li key={url}>
            <a href={url} target="_blank" rel="noopener noreferrer">
              {labelHost(url)}
            </a>
          </li>
        ))}
      </ol>
    </details>
  )
}

export function SegurancaDetail() {
  const { indicePaz, registros, fontes } = dados.seguranca
  const { emergencia } = dados.contatosPT
  const geral = fraseVariacao(registros.geralPct)
  const violenta = fraseVariacao(registros.violentaGravePct, { plural: true })

  return (
    <div className="pt-detail">
      <section className="pt-block">
        <h4>Portugal e o Brasil no ranking de paz</h4>
        <div className="pt-rank-pair" role="group" aria-label="Posições no índice">
          <div className="pt-rank-side">
            <Flag code="PT" />
            <strong>{indicePaz.PT}º</strong>
            <span>Portugal</span>
          </div>
          <div className="pt-rank-side">
            <Flag code="BR" />
            <strong>{indicePaz.BR}º</strong>
            <span>Brasil</span>
          </div>
        </div>
        <p className="pt-muted">
          Índice Global da Paz · {indicePaz.ano}. Quanto menor o número, melhor a posição. Não diz
          se uma rua é segura à noite.
        </p>
        <p className="pt-muted">
          Em {registros.ano}, o total de crimes {geral}; os violentos e graves {violenta}.
        </p>
      </section>

      <section className="pt-block">
        <h4>Emergência</h4>
        <p>
          Ligue <strong className="pt-phone">{emergencia}</strong> — polícia, bombeiros ou
          ambulância. Comece pelo endereço e o que aconteceu.
        </p>
      </section>

      <Fontes links={fontes} atualizadoEm={dados.atualizadoEm} />
    </div>
  )
}

export function SaudeDetail({ item }) {
  return <PaisPainel painel={item?.painel} />
}

export function TransporteDetail() {
  const user = useSession()
  const planCity = cidadePtById(user?.plan?.destinationCityId)
  const planKey = tarifaCidadeKey(planCity?.id || planCity?.nome)
  const anoOk = transporteAnoAtual()

  const [consultaKey, setConsultaKey] = useState(MEDIA_TARIFA)

  const ativa = consultaKey
  const tarifa = useMemo(() => (ativa ? tarifaConsulta(ativa) : null), [ativa])
  const media = ativa === MEDIA_TARIFA
  const bilhetes = tarifa ? Object.entries(tarifa.bilhetes) : []
  const passes = tarifa ? Object.entries(tarifa.mensais) : []

  return (
    <div className="pt-detail">
      {!anoOk ? (
        <p className="pt-banner">
          Tarifas de {dados.transporte.ano} (histórico). Comparação atual suspensa até nova revisão.
        </p>
      ) : null}

      <section className="pt-block">
        <h4>Transporte público</h4>
        <p className="pt-muted">
          Autocarro = ônibus · comboio = trem. Confira no mapa o tempo até a parada e o último
          horário de volta.
        </p>
        <div className="pt-field">
          <label htmlFor="tr-cidade">Cidade</label>
          <select
            id="tr-cidade"
            value={consultaKey}
            onChange={(e) => setConsultaKey(e.target.value)}
          >
            <option value={MEDIA_TARIFA}>Média das cidades</option>
            {Object.keys(dados.transporte.cidades).map((nome) => (
              <option key={nome} value={nome}>
                {nome}
              </option>
            ))}
          </select>
        </div>

        {planCity && !planKey ? (
          <p className="pt-callout">
            Ainda não temos a tarifa de {planCity.nome}. A média usa as cidades com tarifa
            conferida.
          </p>
        ) : null}

        {tarifa ? (
          <>
            <p className="pt-muted">
              {media
                ? `Média de ${tarifa.cidades.join(', ')} · ${dados.transporte.ano}`
                : `${tarifa.operador} · ${dados.transporte.ano}`}
              {ativa === 'Porto' && tarifa.zonas ? (
                <>
                  {' '}
                  ·{' '}
                  <a href={tarifa.zonas} target="_blank" rel="noopener noreferrer">
                    zonas Andante
                  </a>
                </>
              ) : null}
            </p>
            {media ? (
              <p className="pt-muted">
                O bilhete médio usa o bilhete simples de cada cidade. O passe local é o municipal
                ou de 1 coroa. O passe mais amplo é o metropolitano ou de 2 coroas.
              </p>
            ) : null}
            <ul className="pt-stats">
              {bilhetes.map(([nome, cent]) => (
                <li key={nome}>
                  <span>Bilhete · {nome}</span>
                  <strong>{formatCentimosEuro(cent)}</strong>
                </li>
              ))}
              {passes.map(([nome, cent]) => (
                <li key={nome}>
                  <span>Passe · {nome}</span>
                  <strong>{formatCentimosEuro(cent)}</strong>
                </li>
              ))}
            </ul>
            {tarifa.url ? (
              <div className="pt-actions">
                <a className="btn ghost" href={tarifa.url} target="_blank" rel="noopener noreferrer">
                  Ver tarifas
                </a>
              </div>
            ) : null}
            {planCity && !planKey && !media ? (
              <p className="pt-muted">Exemplo em {ativa} — não é a tarifa de {planCity.nome}.</p>
            ) : null}
          </>
        ) : null}
      </section>

      <Fontes
        links={
          tarifa?.url
            ? [tarifa.url, ...(tarifa.zonas ? [tarifa.zonas] : [])]
            : Object.values(dados.transporte.cidades).map((c) => c.url)
        }
        atualizadoEm={dados.atualizadoEm}
      />
    </div>
  )
}

export function faceVidaCard(itemId, { cityId } = {}) {
  if (itemId === 'seguranca') return faceSeguranca()
  if (itemId === 'saude') return faceSaude()
  if (itemId === 'transporte') return faceTransporte(cityId)
  return null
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
