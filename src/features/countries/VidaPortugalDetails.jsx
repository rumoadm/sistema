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
    <div className="pt-sources">
      <p>
        Fontes e data da consulta
        {atualizadoEm ? ` · ${formatData(atualizadoEm)}` : ''}
      </p>
      <ol>
        {links.map((url) => (
          <li key={url}>
            <a href={url} target="_blank" rel="noopener noreferrer">
              {labelHost(url)}
            </a>
          </li>
        ))}
      </ol>
    </div>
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
      <section className="pt-block" aria-labelledby="seg-ranking">
        <h4 id="seg-ranking">Portugal e o Brasil no Índice Global da Paz</h4>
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
        <p className="pt-muted">Edição de {indicePaz.ano}. Quanto menor o número, mais alta a posição no ranking.</p>
      </section>

      <section className="pt-block" aria-labelledby="seg-tranquilo">
        <h4 id="seg-tranquilo">É tranquilo morar em Portugal?</h4>
        <p>
          Na edição de {indicePaz.ano}, Portugal ficou em {indicePaz.PT}º lugar e o Brasil em{' '}
          {indicePaz.BR}º. O índice compara países levando em conta a segurança das pessoas, os
          conflitos e a presença militar. Ele não diz se uma rua é segura para voltar a pé à noite.
        </p>
      </section>

      <section className="pt-block" aria-labelledby="seg-mudou">
        <h4 id="seg-mudou">O que mudou em Portugal?</h4>
        <p>
          Em {registros.ano}, em comparação com {registros.comparadoCom}, o total de crimes
          registrados em Portugal {geral}. Já os registros de crimes violentos e graves {violenta}.
          Os dois números podem andar em direções diferentes porque o segundo grupo é só uma parte
          do total.
        </p>
      </section>

      <section className="pt-block" aria-labelledby="seg-aluguel">
        <h4 id="seg-aluguel">Antes de fechar um aluguel</h4>
        <p>
          Imagine que seu turno termina tarde. Ainda passa ônibus? A parada fica longe do prédio?
          Como é a iluminação no caminho? Se puder, visite o local de dia e no horário em que
          costuma voltar para casa.
        </p>
        {comFilhos ? (
          <p>Faça também o caminho até a escola no horário de entrada e saída.</p>
        ) : null}
        {comPet ? <p>Confira o caminho que você faria para passear com seu pet à noite.</p> : null}
        <p>
          Se alguém exigir um depósito imediato para “segurar a vaga”, pare e confira o imóvel, a
          identidade de quem oferece e se essa pessoa pode alugá-lo. Guarde os anúncios e as
          conversas.
        </p>
        {onOpenTransporte ? (
          <div className="pt-actions">
            <button type="button" className="btn ghost" onClick={onOpenTransporte}>
              Ver transporte
            </button>
          </div>
        ) : null}
      </section>

      <section className="pt-block" aria-labelledby="seg-112">
        <h4 id="seg-112">Se houver perigo imediato em Portugal</h4>
        <p>
          Ligue {emergencia}. A ligação é gratuita. Você pode chamar a polícia, os bombeiros ou uma
          ambulância. Comece dizendo onde está e o que aconteceu.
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

  return (
    <div className="pt-detail">
      <section className="pt-block" aria-labelledby="sau-ligar">
        <h4 id="sau-ligar">Estou em Portugal e passei mal. Para quem ligo?</h4>
        <p>
          Situação grave ou risco de vida? Ligue{' '}
          <strong className="pt-phone">{emergencia}</strong> agora. A ligação é gratuita.
        </p>
        <p>
          Se não for grave e você precisar de orientação, ligue para o Serviço Nacional de Saúde 24
          no <strong className="pt-phone">{sns24}</strong>. Um profissional vai ouvir o que está
          acontecendo e indicar o próximo passo. A orientação de saúde funciona dia e noite. A
          chamada custa o equivalente a uma ligação para telefone fixo.
        </p>
        <div className="pt-actions">
          {telEmergencia ? (
            <a className="btn" href={telEmergencia}>
              Ligar para emergência em Portugal
            </a>
          ) : null}
          {telSns ? (
            <a className="btn ghost" href={telSns}>
              Ligar para o SNS 24 em Portugal
            </a>
          ) : null}
        </div>
      </section>

      <section className="pt-block" aria-labelledby="sau-utente">
        <h4 id="sau-utente">O que é o número de utente?</h4>
        <p>
          Serviço Nacional de Saúde é a rede pública portuguesa. “Utente” é a pessoa que usa o
          serviço. O número de utente identifica você nessa rede. Ter o número, por si só, não
          garante que o serviço pague suas despesas.
        </p>
        <p>
          Se você vai morar em Portugal, pergunte no centro de saúde, uma unidade de atendimento
          local, se seu cadastro está completo. Em geral, para a cobertura pelo Serviço Nacional de
          Saúde, são associados ao cadastro sua identificação, o número fiscal português (número de
          identificação fiscal), o endereço completo em Portugal e a autorização de residência
          válida. Existem exceções. Confirme qual regra vale para você.
        </p>
      </section>

      <section className="pt-block" aria-labelledby="sau-cdam">
        <h4 id="sau-cdam">E o documento que posso pedir no Brasil?</h4>
        <p>
          O Certificado de Direito à Assistência Médica (CDAM), também chamado de PB4 para Portugal,
          permite atendimento na rede pública nas mesmas condições dos cidadãos locais. Isso não
          significa que tudo seja gratuito.
        </p>
        <div className="pt-actions">
          {cdam === 'tenho' ? (
            <a
              className="btn ghost"
              href={dados.saude.fontes[2]}
              target="_blank"
              rel="noopener noreferrer"
            >
              Conferir meu certificado
            </a>
          ) : null}
          {cdam === 'nao' ? (
            <a
              className="btn ghost"
              href={dados.saude.fontes[2]}
              target="_blank"
              rel="noopener noreferrer"
            >
              Ver como pedir no Brasil
            </a>
          ) : null}
          {!cdam || cdam === 'nao-sei' ? (
            <a
              className="btn ghost"
              href={dados.saude.fontes[2]}
              target="_blank"
              rel="noopener noreferrer"
            >
              Entender o CDAM
            </a>
          ) : null}
        </div>
        {cdam === 'tenho' ? (
          <p className="pt-muted">Confira nome e validade no próprio documento.</p>
        ) : null}
      </section>

      <section className="pt-block" aria-labelledby="sau-pagar">
        <h4 id="sau-pagar">Quanto vou pagar?</h4>
        <p>
          Na rede particular, antes de marcar, pergunte “Quanto custa a consulta sem seguro? Os
          exames são cobrados à parte?”. Se tiver seguro, pergunte quanto fica por sua conta.
        </p>
        <p>
          Na farmácia, “comparticipação” quer dizer que uma parte do preço do remédio pode ser paga
          pelo sistema de saúde. Pergunte quanto ainda cabe a você pagar. Se usa um remédio todos
          os dias, leve o nome do princípio ativo, a substância que faz o medicamento funcionar, e
          converse com um profissional sobre a continuidade do tratamento.
        </p>
        <div className="pt-actions">
          <a
            className="btn"
            href={dados.saude.fontes[1]}
            target="_blank"
            rel="noopener noreferrer"
          >
            Ver cuidados de saúde para quem chega a Portugal
          </a>
        </div>
      </section>

      <Fontes links={dados.saude.fontes} atualizadoEm={dados.atualizadoEm} />
    </div>
  )
}

export function TransporteDetail() {
  const user = useSession()
  const answers = user?.intake?.answers || user?.plan?.answers || {}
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
  const [carroRaw, setCarroRaw] = useState('')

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
  const bragaOk =
    ativa !== 'Braga' || bragaCoroasCompativeis(bilheteKey, passeKey)

  const dicaCaminho =
    answers.sustain === 'remoto'
      ? 'Para trabalho remoto, teste também o caminho até o mercado e o centro de saúde.'
      : answers.sustain === 'estudo'
        ? 'Para estudante, use a escola ou a faculdade como destino no mapa.'
        : answers.sustain === 'emprego' && answers.jobKnown !== 'sim'
          ? 'Teste o caminho até uma região onde você encontrou vagas.'
          : null

  return (
    <div className="pt-detail">
      <div className="pt-actions">
        <HideMoneyButton hidden={hidden} toggle={toggle} />
      </div>

      {!anoOk ? (
        <p className="pt-banner">
          Tarifas urbanas de {dados.transporte.ano} — dado histórico. Calculadora atual suspensa até
          nova revisão.
        </p>
      ) : null}

      <section className="pt-block" aria-labelledby="tr-trabalho">
        <h4 id="tr-trabalho">Como eu chegaria ao trabalho?</h4>
        <p>
          Em Portugal, autocarro é ônibus e comboio é trem. O bilhete avulso serve para uma viagem
          nas condições daquela tarifa. O passe mensal permite repetir o trajeto durante o período
          do passe, nas linhas e áreas incluídas.
        </p>
        <p>
          Procure a rua do imóvel e o endereço do trabalho ou da escola no mapa. Confira o tempo a
          pé até a parada, quantas vezes precisa trocar de transporte e o último horário de volta.
          Repita a busca para o fim de semana.
        </p>
        {dicaCaminho ? <p className="pt-callout">{dicaCaminho}</p> : null}
      </section>

      <section className="pt-block" aria-labelledby="tr-opcao">
        <h4 id="tr-opcao">Qual opção serve para mim?</h4>
        <div className="pt-field">
          <label htmlFor="tr-cidade">Cidade para consultar</label>
          <select
            id="tr-cidade"
            value={consultaKey}
            onChange={(e) => setConsultaKey(e.target.value)}
          >
            <option value="">Escolha uma cidade</option>
            {Object.keys(dados.transporte.cidades).map((nome) => (
              <option key={nome} value={nome}>
                {nome}
              </option>
            ))}
          </select>
        </div>

        {planCity && !planKey && !ativa ? (
          <p className="pt-callout">
            Ainda não temos a tarifa de {planCity.nome} conferida. Veja exemplos de outras cidades.
            Nunca usamos outra tarifa como se fosse local.
          </p>
        ) : null}

        {ativa && !tarifa ? (
          <p className="pt-callout">
            Ainda não temos a tarifa de {ativa} conferida. Veja exemplos de outras cidades.
          </p>
        ) : null}

        {tarifa ? (
          <>
            <p className="pt-muted">
              Operador {tarifa.operador} · tarifas de {dados.transporte.ano}
            </p>
            {ativa === 'Lisboa' ? (
              <p>
                O bilhete Carris/Metro é uma opção avulsa. O passe municipal cobre a área do
                município nas linhas incluídas. Se você vai cruzar a divisa para outra cidade,
                confira se precisa do metropolitano.
              </p>
            ) : null}
            {ativa === 'Porto' ? (
              <p>
                O preço do Andante depende de quantas zonas o trajeto atravessa. Z2 é uma categoria
                de bilhete. Confira a origem e o destino antes de comprar. O passe municipal e o
                metropolitano cobrem áreas diferentes.{' '}
                {tarifa.zonas ? (
                  <a href={tarifa.zonas} target="_blank" rel="noopener noreferrer">
                    Descobrir minha zona
                  </a>
                ) : null}
              </p>
            ) : null}
            {ativa === 'Braga' ? (
              <p>
                Aqui a rede chama suas áreas de coroas. Confira se a viagem usa uma ou duas. Comprar
                o bilhete digital antes e pagar ao entrar no ônibus têm preços diferentes.
              </p>
            ) : null}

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
                Ver tarifas do operador
              </a>
            </div>
          </>
        ) : (
          !planKey && !ativa ? (
            <p className="pt-muted">Escolha uma cidade com tarifa conferida para ver preços.</p>
          ) : null
        )}

        {planCity && !planKey && ativa && tarifa ? (
          <p className="pt-muted">
            Consulta de exemplo em {ativa}. Não é a tarifa de {planCity.nome}.
          </p>
        ) : null}
      </section>

      <section className="pt-block" aria-labelledby="tr-passe">
        <h4 id="tr-passe">Vale a pena comprar o passe?</h4>
        {!anoOk || !tarifa ? (
          <p className="pt-muted">
            {!tarifa
              ? 'Escolha uma cidade com tarifa para comparar.'
              : 'Calculadora indisponível para tarifas históricas.'}
          </p>
        ) : (
          <>
            <div className="pt-row-fields">
              <div className="pt-field">
                <label htmlFor="tr-dias">Quantos dias você faz esse caminho por mês?</label>
                <input
                  id="tr-dias"
                  inputMode="numeric"
                  value={dias}
                  disabled={hidden}
                  onChange={(e) => setDias(e.target.value)}
                  aria-label={hidden ? 'Dias ocultos' : undefined}
                />
              </div>
              <div className="pt-field">
                <label htmlFor="tr-por-dia">
                  Quantos bilhetes você paga por dia, contando ida e volta?
                </label>
                <input
                  id="tr-por-dia"
                  inputMode="numeric"
                  value={porDia}
                  disabled={hidden}
                  onChange={(e) => setPorDia(e.target.value)}
                  aria-label={hidden ? 'Bilhetes por dia ocultos' : undefined}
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
                <select id="tr-mensal" value={passeKey} onChange={(e) => setPasseKey(e.target.value)}>
                  {passes.map(([nome]) => (
                    <option key={nome} value={nome}>
                      {nome}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {!bragaOk ? (
              <p className="pt-callout">
                Em Braga, escolha bilhete e passe com o mesmo número de coroas.
              </p>
            ) : null}

            <label className="pt-cat">
              <input
                type="checkbox"
                checked={mesmoCaminho}
                onChange={(e) => setMesmoCaminho(e.target.checked)}
              />
              <span>Você já confirmou que os dois cobrem o mesmo caminho?</span>
            </label>

            {hidden ? (
              <p className="pt-result">Valores ocultos</p>
            ) : (
              <>
                {totalAvulso != null && bilheteCent != null ? (
                  <p className="pt-result">
                    Total em bilhetes: {formatCentimosEuro(totalAvulso)}
                    {passeCent != null ? (
                      <>
                        <br />
                        Passe mensal: {formatCentimosEuro(passeCent)}
                      </>
                    ) : null}
                  </p>
                ) : null}
                {mesmoCaminho && bragaOk && totalAvulso != null && passeCent != null ? (
                  <p className="pt-result">
                    {totalAvulso === passeCent
                      ? 'Empate entre bilhetes e passe nas tarifas escolhidas.'
                      : totalAvulso > passeCent
                        ? `O passe sai ${formatCentimosEuro(totalAvulso - passeCent)} mais barato nesta comparação.`
                        : `Os bilhetes saem ${formatCentimosEuro(passeCent - totalAvulso)} mais baratos nesta comparação.`}
                  </p>
                ) : null}
              </>
            )}
            <p className="pt-muted">
              Esta comparação considera apenas as tarifas escolhidas. Cartão, descontos e outros
              trajetos podem mudar a conta.
            </p>
          </>
        )}
      </section>

      <section className="pt-block" aria-labelledby="tr-carro">
        <h4 id="tr-carro">E se eu precisar de carro?</h4>
        <p>
          Para comparar, some a parcela ou aluguel do carro, combustível, seguro, estacionamento,
          pedágios, impostos e uma reserva para manutenção. Se dividir o carro, conte apenas a sua
          parte.
        </p>
        <div className="pt-field">
          <label htmlFor="tr-carro-total">Total mensal estimado (opcional, em euros)</label>
          <input
            id="tr-carro-total"
            inputMode="decimal"
            placeholder={hidden ? '••••' : '0,00'}
            value={hidden ? '' : carroRaw}
            disabled={hidden}
            onChange={(e) => setCarroRaw(e.target.value)}
            aria-label={hidden ? 'Total mensal do carro oculto' : undefined}
          />
        </div>
        {!hidden && carroRaw.trim() ? (
          <p className="pt-muted">Valor informado por você — não é uma estimativa nacional.</p>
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

const LAZER_ITENS = [
  {
    id: 'lisboa',
    regioes: ['Lisboa', 'Setúbal'],
    title: 'Lisboa e arredores',
    body: () => (
      <>
        Um dia de praia em Carcavelos. Quer caminhar à beira-mar? Veja como chegar e confira o
        horário de volta antes de sair.{' '}
        <a href={dados.lazer.carcavelos} target="_blank" rel="noopener noreferrer">
          Praia de Carcavelos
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
        Um passeio entre árvores e um palácio colorido. A visita essencial ao Parque e Palácio
        Nacional da Pena custa {formatEuroCentimos(pena.adulto, { hidden })} por adulto de{' '}
        {pena.idades[0]} a {pena.idades[1]} anos na consulta de {formatData(dados.atualizadoEm)}.
        Confira o horário de entrada. Reserve à parte o dinheiro do deslocamento.{' '}
        <a href={pena.url} target="_blank" rel="noopener noreferrer">
          Confirmar preço da Pena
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
        Conheça a escadaria do Bom Jesus do Monte. Pelo caminho, repare nas fontes e nas esculturas.
        Se escadas forem uma dificuldade, confira as alternativas de acesso antes da visita.{' '}
        <a href={dados.lazer.bomJesus} target="_blank" rel="noopener noreferrer">
          Bom Jesus do Monte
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
        Tem vontade de ver neve? Pode nevar na serra, mas isso depende das condições do dia. Antes
        de sair, confira a previsão e se as estradas estão abertas.{' '}
        <a href={dados.lazer.serra} target="_blank" rel="noopener noreferrer">
          Serra da Estrela
        </a>
      </>
    ),
  },
  {
    id: 'porto',
    regioes: ['Porto', 'Aveiro', 'Braga'],
    title: 'Porto',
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

      <section className="pt-block" aria-labelledby="lz-livre">
        <h4 id="lz-livre">O que você gostaria de fazer no seu dia livre?</h4>
        <p className="pt-muted">
          Opções curtas. A região do seu perfil aparece primeiro; as demais continuam disponíveis.
        </p>

        <div className="pt-field">
          <label htmlFor="lz-ano">Ano do passeio</label>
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
        Já pensou em ir de trem à Espanha? O trem Celta liga a estação de Campanhã, no Porto, a
        Vigo, na Espanha. Para {ano}, consulte a tabela oficial — não há preço automático neste
        arquivo.{' '}
        <a
          href={dados.lazer.celta[dados.lazer.celta.length - 1]?.url}
          target="_blank"
          rel="noopener noreferrer"
        >
          Consultar o trem Celta
        </a>
      </p>
    )
  }

  return (
    <>
      <p>
        Já pensou em ir de trem à Espanha? O trem Celta liga a estação de Campanhã, no Porto, a
        Vigo, na Espanha. Na tabela de {celta.ano}, a passagem inteira custa{' '}
        {formatCentimosEuro(celta.ida, { hidden })} só de ida ou{' '}
        {formatCentimosEuro(celta.idaVolta, { hidden })} para ir e voltar. É o preço do trem por
        pessoa. Comida, hospedagem e transporte até a estação ficam de fora. Confira os horários,
        os documentos para cruzar a fronteira e as condições para voltar antes de comprar.
      </p>
      {(comFilhos || comPet) && (
        <p className="pt-muted">
          Com {comFilhos && comPet ? 'filhos ou pet' : comFilhos ? 'filhos' : 'pet'}, verifique as
          condições específicas no operador. Não pressupomos gratuidade, acesso com pet ou
          autorização para cruzar a fronteira.
        </p>
      )}
      <div className="pt-actions">
        <a className="btn" href={celta.url} target="_blank" rel="noopener noreferrer">
          Consultar o trem Celta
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
