import { useEffect, useMemo, useState } from 'react'
import { Flag } from '../../components/Flag'
import { useSession } from '../../app/useSession.jsx'
import { cidadePtById } from '../../data/cidades-pt'
import {
  readFinanceHidden,
  subscribeFinanceHidden,
  writeFinanceHidden,
} from '../../lib/financePrivacy'
import { formatEuroCentimos } from '../../lib/portugalCards'
import {
  anosCelta,
  bragaCoroasCompativeis,
  celtaPorAno,
  faceLazer,
  faceSeguranca,
  faceSaude,
  faceTransporte,
  formatCentimosEuro,
  fraseVariacao,
  tarifaCidade,
  tarifaCidadeKey,
  telHref,
  totalBilhetes,
  transporteAnoAtual,
  vidaPortugal,
} from '../../lib/vidaPortugal'
import './portugal-card-details.css'

const dados = vidaPortugal()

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

function HideMoneyButton({ hidden, toggle }) {
  return (
    <button
      type="button"
      className="btn ghost"
      onClick={toggle}
      aria-pressed={hidden}
      aria-label={hidden ? 'Mostrar valores' : 'Ocultar valores'}
    >
      {hidden ? 'Mostrar valores' : 'Ocultar valores'}
    </button>
  )
}

export function SegurancaDetail({ onOpenTransporte }) {
  const user = useSession()
  const answers = user?.intake?.answers || user?.plan?.answers || {}
  const comFilhos = answers.party === 'filhos' || answers.party === 'ambos'
  const comPet = answers.pet === 'sim' && (answers.petTake === 'sim' || answers.petTake === 'ainda')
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
        <h4>Antes de fechar um aluguel</h4>
        <p>
          Veja o caminho de volta à noite: ônibus, parada e iluminação. Desconfie de depósito
          imediato para “segurar a vaga”.
        </p>
        {comFilhos ? <p className="pt-muted">Faça também o trajeto da escola.</p> : null}
        {comPet ? <p className="pt-muted">Confira o passeio noturno com o pet.</p> : null}
        {onOpenTransporte ? (
          <div className="pt-actions">
            <button type="button" className="btn ghost" onClick={onOpenTransporte}>
              Ver transporte
            </button>
          </div>
        ) : null}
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

export function SaudeDetail() {
  const user = useSession()
  const answers = user?.intake?.answers || user?.plan?.answers || {}
  const cdam = answers.cdam
  const { emergencia, sns24 } = dados.contatosPT
  const telEmergencia = telHref(emergencia)
  const telSns = telHref(sns24)

  const cdamLabel =
    cdam === 'tenho'
      ? 'Conferir meu certificado'
      : cdam === 'nao'
        ? 'Ver como pedir no Brasil'
        : 'Entender o CDAM'

  return (
    <div className="pt-detail">
      <section className="pt-block">
        <h4>Para quem ligo?</h4>
        <p>
          Risco de vida: <strong className="pt-phone">{emergencia}</strong> (grátis).
        </p>
        <p>
          Orientação 24h: Serviço Nacional de Saúde 24 no{' '}
          <strong className="pt-phone">{sns24}</strong>.
        </p>
        <div className="pt-actions">
          {telEmergencia ? (
            <a className="btn" href={telEmergencia}>
              Ligar emergência
            </a>
          ) : null}
          {telSns ? (
            <a className="btn ghost" href={telSns}>
              Ligar SNS 24
            </a>
          ) : null}
        </div>
      </section>

      <section className="pt-block">
        <h4>Utente e CDAM</h4>
        <p>
          O número de utente identifica você na rede pública — sozinho, não garante cobertura. O
          CDAM (PB4) ajuda no atendimento público; não torna tudo gratuito.
        </p>
        <div className="pt-actions">
          <a
            className="btn ghost"
            href={dados.saude.fontes[2]}
            target="_blank"
            rel="noopener noreferrer"
          >
            {cdamLabel}
          </a>
          <a
            className="btn ghost"
            href={dados.saude.fontes[1]}
            target="_blank"
            rel="noopener noreferrer"
          >
            Cuidados ao chegar
          </a>
        </div>
      </section>

      <Fontes links={dados.saude.fontes} atualizadoEm={dados.atualizadoEm} />
    </div>
  )
}

export function TransporteDetail() {
  const user = useSession()
  const planCity = cidadePtById(user?.plan?.destinationCityId)
  const planKey = tarifaCidadeKey(planCity?.id || planCity?.nome)
  const { hidden, toggle } = useFinanceHide()
  const anoOk = transporteAnoAtual()

  const [consultaKey, setConsultaKey] = useState(planKey || '')
  const [dias, setDias] = useState('20')
  const [porDia, setPorDia] = useState('2')
  const [bilheteKey, setBilheteKey] = useState('')
  const [passeKey, setPasseKey] = useState('')
  const [mesmoCaminho, setMesmoCaminho] = useState(false)

  useEffect(() => {
    if (planKey) setConsultaKey(planKey)
  }, [planKey])

  const ativa = consultaKey
  const tarifa = ativa ? tarifaCidade(ativa) : null
  const bilhetes = tarifa ? Object.entries(tarifa.bilhetes) : []
  const passes = tarifa ? Object.entries(tarifa.mensais) : []

  useEffect(() => {
    if (!tarifa) return
    const bKeys = Object.keys(tarifa.bilhetes)
    const pKeys = Object.keys(tarifa.mensais)
    setBilheteKey((cur) => (bKeys.includes(cur) ? cur : bKeys[0] || ''))
    setPasseKey((cur) => (pKeys.includes(cur) ? cur : pKeys[0] || ''))
    setMesmoCaminho(false)
  }, [ativa, tarifa])

  const diasN = Number(dias)
  const porDiaN = Number(porDia)
  const bilheteCent = tarifa?.bilhetes?.[bilheteKey]
  const passeCent = tarifa?.mensais?.[passeKey]
  const totalAvulso =
    Number.isFinite(diasN) && Number.isFinite(porDiaN)
      ? totalBilhetes(diasN, porDiaN, bilheteCent)
      : null
  const bragaOk = ativa !== 'Braga' || bragaCoroasCompativeis(bilheteKey, passeKey)

  return (
    <div className="pt-detail">
      <div className="pt-actions">
        <HideMoneyButton hidden={hidden} toggle={toggle} />
      </div>

      {!anoOk ? (
        <p className="pt-banner">
          Tarifas de {dados.transporte.ano} (histórico). Calculadora suspensa até nova revisão.
        </p>
      ) : null}

      <section className="pt-block">
        <h4>Tarifas por cidade</h4>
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
            <option value="">Escolha</option>
            {Object.keys(dados.transporte.cidades).map((nome) => (
              <option key={nome} value={nome}>
                {nome}
              </option>
            ))}
          </select>
        </div>

        {planCity && !planKey && !ativa ? (
          <p className="pt-callout">
            Ainda não temos a tarifa de {planCity.nome}. Veja exemplos de outras cidades.
          </p>
        ) : null}

        {tarifa ? (
          <>
            <p className="pt-muted">
              {tarifa.operador} · {dados.transporte.ano}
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
            <ul className="pt-stats">
              {bilhetes.map(([nome, cent]) => (
                <li key={nome}>
                  <span>Bilhete · {nome}</span>
                  <strong>{formatCentimosEuro(cent, { hidden })}</strong>
                </li>
              ))}
              {passes.map(([nome, cent]) => (
                <li key={nome}>
                  <span>Passe · {nome}</span>
                  <strong>{formatCentimosEuro(cent, { hidden })}</strong>
                </li>
              ))}
            </ul>
            <div className="pt-actions">
              <a className="btn ghost" href={tarifa.url} target="_blank" rel="noopener noreferrer">
                Ver tarifas
              </a>
            </div>
            {planCity && !planKey ? (
              <p className="pt-muted">Exemplo em {ativa} — não é a tarifa de {planCity.nome}.</p>
            ) : null}
          </>
        ) : null}
      </section>

      {tarifa && anoOk ? (
        <section className="pt-block">
          <h4>Bilhete ou passe?</h4>
          <div className="pt-row-fields">
            <div className="pt-field">
              <label htmlFor="tr-dias">Dias por mês</label>
              <input
                id="tr-dias"
                inputMode="numeric"
                value={dias}
                disabled={hidden}
                onChange={(e) => setDias(e.target.value)}
              />
            </div>
            <div className="pt-field">
              <label htmlFor="tr-por-dia">Bilhetes por dia</label>
              <input
                id="tr-por-dia"
                inputMode="numeric"
                value={porDia}
                disabled={hidden}
                onChange={(e) => setPorDia(e.target.value)}
              />
            </div>
          </div>
          <div className="pt-row-fields">
            <div className="pt-field">
              <label htmlFor="tr-bilhete">Bilhete</label>
              <select
                id="tr-bilhete"
                value={bilheteKey}
                onChange={(e) => setBilheteKey(e.target.value)}
              >
                {bilhetes.map(([nome]) => (
                  <option key={nome} value={nome}>
                    {nome}
                  </option>
                ))}
              </select>
            </div>
            <div className="pt-field">
              <label htmlFor="tr-mensal">Passe</label>
              <select
                id="tr-mensal"
                value={passeKey}
                onChange={(e) => setPasseKey(e.target.value)}
              >
                {passes.map(([nome]) => (
                  <option key={nome} value={nome}>
                    {nome}
                  </option>
                ))}
              </select>
            </div>
          </div>
          {!bragaOk ? (
            <p className="pt-callout">Em Braga, use o mesmo número de coroas nos dois.</p>
          ) : null}
          <label className="pt-cat">
            <input
              type="checkbox"
              checked={mesmoCaminho}
              onChange={(e) => setMesmoCaminho(e.target.checked)}
            />
            <span>Os dois cobrem o mesmo caminho</span>
          </label>
          {hidden ? (
            <p className="pt-result">Valores ocultos</p>
          ) : (
            <p className="pt-result">
              Bilhetes: {totalAvulso != null ? formatCentimosEuro(totalAvulso) : '—'}
              {passeCent != null ? ` · Passe: ${formatCentimosEuro(passeCent)}` : ''}
              {mesmoCaminho && bragaOk && totalAvulso != null && passeCent != null
                ? totalAvulso === passeCent
                  ? ' · Empate'
                  : totalAvulso > passeCent
                    ? ` · Passe economiza ${formatCentimosEuro(totalAvulso - passeCent)}`
                    : ` · Bilhetes economizam ${formatCentimosEuro(passeCent - totalAvulso)}`
                : ''}
            </p>
          )}
        </section>
      ) : null}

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

const LAZER_ITENS = [
  {
    id: 'lisboa',
    regioes: ['Lisboa', 'Setúbal'],
    title: 'Lisboa',
    body: () => (
      <>
        Praia em Carcavelos — confira o horário de volta.{' '}
        <a href={dados.lazer.carcavelos} target="_blank" rel="noopener noreferrer">
          Abrir
        </a>
      </>
    ),
  },
  {
    id: 'sintra',
    regioes: ['Lisboa'],
    title: 'Sintra',
    body: (hidden, { pena }) => (
      <>
        Palácio da Pena: {formatEuroCentimos(pena.adulto, { hidden })} (adulto {pena.idades[0]}–
        {pena.idades[1]} anos).{' '}
        <a href={pena.url} target="_blank" rel="noopener noreferrer">
          Confirmar preço
        </a>
      </>
    ),
  },
  {
    id: 'braga',
    regioes: ['Braga'],
    title: 'Braga',
    body: () => (
      <>
        Bom Jesus do Monte — confira acesso se escadas forem um problema.{' '}
        <a href={dados.lazer.bomJesus} target="_blank" rel="noopener noreferrer">
          Abrir
        </a>
      </>
    ),
  },
  {
    id: 'serra',
    regioes: ['Viseu', 'Guarda', 'Castelo Branco'],
    title: 'Serra da Estrela',
    body: () => (
      <>
        Pode nevar, mas depende do dia. Veja previsão e estradas.{' '}
        <a href={dados.lazer.serra} target="_blank" rel="noopener noreferrer">
          Abrir
        </a>
      </>
    ),
  },
  {
    id: 'porto',
    regioes: ['Porto', 'Aveiro', 'Braga'],
    title: 'Porto → Vigo',
    body: null,
  },
]

export function LazerDetail() {
  const user = useSession()
  const answers = user?.intake?.answers || user?.plan?.answers || {}
  const planCity = cidadePtById(user?.plan?.destinationCityId)
  const { hidden, toggle } = useFinanceHide()
  const anoCorrente = new Date().getFullYear()
  const [anoPasseio, setAnoPasseio] = useState(anoCorrente)
  const celta = celtaPorAno(anoPasseio)
  const anosOpcao = useMemo(() => {
    const set = new Set([anoCorrente, ...anosCelta(), anoCorrente + 2])
    return [...set].sort((a, b) => a - b)
  }, [anoCorrente])
  const comFilhos = answers.party === 'filhos' || answers.party === 'ambos'
  const comPet = answers.pet === 'sim' && answers.petTake === 'sim'

  const ordenados = useMemo(() => {
    const nome = planCity?.nome || ''
    return [...LAZER_ITENS].sort((a, b) => {
      const aPri = a.regioes.some((r) => nome.includes(r) || r === nome) ? 0 : 1
      const bPri = b.regioes.some((r) => nome.includes(r) || r === nome) ? 0 : 1
      return aPri - bPri
    })
  }, [planCity])

  return (
    <div className="pt-detail">
      <div className="pt-actions">
        <HideMoneyButton hidden={hidden} toggle={toggle} />
      </div>

      <section className="pt-block">
        <h4>Ideias de fim de semana</h4>
        <div className="pt-field">
          <label htmlFor="lz-ano">Ano da tarifa do Celta</label>
          <select
            id="lz-ano"
            value={anoPasseio}
            onChange={(e) => setAnoPasseio(Number(e.target.value))}
          >
            {anosOpcao.map((ano) => (
              <option key={ano} value={ano}>
                {anosCelta().includes(ano) ? ano : `${ano} · consultar`}
              </option>
            ))}
          </select>
        </div>
        {anoPasseio > anoCorrente && celta ? (
          <p className="pt-banner">Tarifa publicada para {anoPasseio}</p>
        ) : null}

        {ordenados.map((item) => (
          <div key={item.id} className="pt-lazer-item">
            <h4>{item.title}</h4>
            {item.id === 'porto' ? (
              <CeltaBlock
                ano={anoPasseio}
                celta={celta}
                hidden={hidden}
                comFilhos={comFilhos}
                comPet={comPet}
              />
            ) : (
              <p>{item.body(hidden, { pena: dados.lazer.pena })}</p>
            )}
          </div>
        ))}
      </section>

      <Fontes
        links={[
          dados.lazer.carcavelos,
          dados.lazer.pena.url,
          dados.lazer.bomJesus,
          dados.lazer.serra,
          ...(celta ? [celta.url] : dados.lazer.celta.map((c) => c.url)),
        ]}
        atualizadoEm={dados.atualizadoEm}
      />
    </div>
  )
}

function CeltaBlock({ ano, celta, hidden, comFilhos, comPet }) {
  if (!celta) {
    return (
      <p>
        Trem Celta (Porto–Vigo). Sem preço automático para {ano}.{' '}
        <a
          href={dados.lazer.celta[dados.lazer.celta.length - 1]?.url}
          target="_blank"
          rel="noopener noreferrer"
        >
          Consultar
        </a>
      </p>
    )
  }

  return (
    <>
      <p>
        Trem Celta: {formatCentimosEuro(celta.ida, { hidden })} ida ·{' '}
        {formatCentimosEuro(celta.idaVolta, { hidden })} ida e volta ({celta.ano}). Fora comida e
        hospedagem.
      </p>
      {(comFilhos || comPet) && (
        <p className="pt-muted">Com família ou pet, confira as regras no operador.</p>
      )}
      <div className="pt-actions">
        <a className="btn ghost" href={celta.url} target="_blank" rel="noopener noreferrer">
          Consultar o Celta
        </a>
      </div>
    </>
  )
}

export function faceVidaCard(itemId, { cityId } = {}) {
  if (itemId === 'seguranca') return faceSeguranca()
  if (itemId === 'saude') return faceSaude()
  if (itemId === 'transporte') return faceTransporte(cityId)
  if (itemId === 'lazer') return faceLazer()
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
