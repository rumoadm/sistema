import { useEffect, useId, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { SUSTAIN_OPTIONS } from '../../data/portugal'
import { conteudoDoCenario } from '../../data/trabalho'
import { IconAlert, IconCheck, IconChevron, IconExternal } from '../../components/Icons'
import {
  CAMINHOS_INDECISO,
  CENARIO_IDS,
  cenarioDeTrabalho,
  cenarioDeEmprego,
  rotuloDoCenario,
} from './cenarioTrabalho'
import {
  caminhoCurto,
  mensagemDaVaga,
  montarRoteiro,
  vagasDosSetores,
} from './passosTrabalho'
import { PedidoIa } from './PedidoIa'
import './work.css'

const JOB_KNOWN = [
  { id: 'sim', label: 'Sim' },
  { id: 'nao', label: 'Não sei' },
]

const ICONE_SETOR = {
  'Limpeza e apoio': 'M4 20h16M7 20V9l5-4 5 4v11M10 13h4',
  'Hotéis e restaurantes': 'M5 11h14v8H5zM8 11V7h8v4M9 15h.01M15 15h.01',
  'Agricultura e pesca': 'M12 20V9M12 9c-3-4-7-4-7-1 3 0 5 1 7 4 2-3 4-4 7-4 0-3-4-3-7 1z',
  Construção: 'M4 20h16M6 20V10l6-5 6 5v10M10 20v-5h4v5',
  Comércio: 'M5 9h14l-1 11H6L5 9zM9 9V7a3 3 0 0 1 6 0v2',
  Indústria: 'M4 20V10l5 3V10l5 3V8l6 3v9H4z',
}

function texto(value) {
  return String(value || '').trim()
}

function feitosSeguidos(feitos, total, setores, temSetores) {
  const marcados = new Set(feitos)
  if (temSetores && !setores.length) return []
  const saida = []
  for (let i = 0; i < total; i += 1) {
    if (!marcados.has(i)) break
    saida.push(i)
  }
  return saida
}

function progressoDe(answers, cenario, total) {
  const temSetores = cenario === 'emprego-sem-area'
  const salvo = answers?.trabalhoPassos
  if (!salvo || salvo.cenario !== cenario) {
    return { aberto: total ? 0 : -1, feitos: [], setores: [], checks: {} }
  }
  const setores = Array.isArray(salvo.setores) ? salvo.setores.slice(0, 2) : []
  const brutos = Array.isArray(salvo.feitos)
    ? salvo.feitos.filter((item) => Number.isInteger(item) && item >= 0 && item < total)
    : []
  const feitos = feitosSeguidos(brutos, total, setores, temSetores)
  const primeiroPendente = feitos.length < total ? feitos.length : -1
  let aberto = Number.isInteger(salvo.aberto) ? salvo.aberto : primeiroPendente
  if (aberto >= total) aberto = primeiroPendente
  if (primeiroPendente >= 0 && (aberto < 0 || aberto > primeiroPendente)) aberto = primeiroPendente
  if (!total) aberto = -1
  const checks = salvo.checks && typeof salvo.checks === 'object' ? salvo.checks : {}
  return { aberto, feitos, setores, checks }
}

function gruposDeVagas(vagas) {
  const grupos = []
  vagas.forEach((item) => {
    const ultimo = grupos[grupos.length - 1]
    if (!ultimo || ultimo.setor !== item.setor) grupos.push({ setor: item.setor, itens: [item] })
    else ultimo.itens.push(item)
  })
  return grupos
}

function IconeSetor({ nome }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d={ICONE_SETOR[nome] || ICONE_SETOR.Comércio} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function LinkTexto({ href, children }) {
  if (!texto(href)) return null
  return (
    <a className="work-link" href={href} target="_blank" rel="noopener noreferrer">
      {children}
      <span className="work-sr"> (abre em nova aba)</span>
    </a>
  )
}

function Copiar({ valor, rotulo, className, disabled }) {
  const [copiado, setCopiado] = useState(false)

  async function copiar() {
    if (disabled || !texto(valor)) return
    try {
      await navigator.clipboard.writeText(valor)
      setCopiado(true)
      window.setTimeout(() => setCopiado(false), 1600)
    } catch {
      setCopiado(false)
    }
  }

  return (
    <button type="button" className={className || 'work-link'} onClick={copiar} disabled={disabled}>
      {copiado ? 'Copiado' : rotulo}
    </button>
  )
}

function Fatos({ itens }) {
  if (!itens?.length) return null
  return (
    <ul className="work-fatos">
      {itens.map((item) => (
        <li key={item.rotulo}>
          <span>{item.rotulo}</span>
          <strong>{item.valor}</strong>
          {item.apoio ? <small>{item.apoio}</small> : null}
        </li>
      ))}
    </ul>
  )
}

function VistoBloco({ visto, custos }) {
  if (!visto && !custos?.length) return null
  return (
    <div className="work-visto-passo">
      {visto ? (
        <>
          <p className="work-visto-nome">{visto.nome}</p>
          {visto.exigencias ? <p>{visto.exigencias}</p> : null}
          {visto.detalhe && visto.detalhe !== visto.exigencias ? <p>{visto.detalhe}</p> : null}
          <LinkTexto href={visto.link}>Abrir página do visto</LinkTexto>
        </>
      ) : null}
      <Fatos itens={custos} />
    </div>
  )
}

function Alertas({ itens }) {
  if (!itens?.length) return null
  return (
    <ul className="work-atencao">
      {itens.map((item) => (
        <li key={item}>
          <IconAlert />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  )
}

function ItensAjuda({ itens }) {
  if (!itens?.length) return null
  return (
    <ul className="work-itens-ajuda">
      {itens.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  )
}

function Sites({ sites, destaque }) {
  if (!sites?.length) return null
  const [primeiro, ...resto] = sites
  const lista = destaque ? resto : sites
  return (
    <div className="work-sites">
      {destaque && primeiro ? (
        <div className="work-iefp">
          <strong>{primeiro.nome}</strong>
          {primeiro.paraQue ? <p>{primeiro.paraQue}</p> : null}
          <a className="btn ghost" href={primeiro.url} target="_blank" rel="noopener noreferrer">
            Abrir IEFP
            <IconExternal />
            <span className="work-sr"> (abre em nova aba)</span>
          </a>
        </div>
      ) : null}
      {lista.length ? (
        <ul className="work-onde">
          {lista.map((item) => (
            <li key={item.url || item.nome}>
              <div>
                <strong>{item.nome}</strong>
                {item.paraQue ? <p>{item.paraQue}</p> : null}
              </div>
              <LinkTexto href={item.url}>Abrir</LinkTexto>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  )
}

function perfilDoNegocio(answers = {}) {
  const salvo = answers.negocio && typeof answers.negocio === 'object' ? answers.negocio : {}
  return {
    negocio: texto(salvo.negocio || answers.venture),
    publico: texto(salvo.publico),
    cidade: texto(salvo.cidade),
    investimento: texto(salvo.investimento),
  }
}

function perfilCompleto(perfil, campos = []) {
  return campos.filter((campo) => campo.obrigatorio).every((campo) => texto(perfil[campo.id]))
}

function Recolhido({ titulo, children }) {
  return (
    <details className="work-recolhido">
      <summary>
        <span>{titulo}</span>
        <IconChevron />
      </summary>
      {children}
    </details>
  )
}

export function WorkCenarioPage({ answers = {}, country, onSave, onProgress, onPerfil, onTarefas }) {
  const salvo = cenarioDeTrabalho(answers)
  const [preview, setPreview] = useState('')
  const [painel, setPainel] = useState('')
  const [rascunho, setRascunho] = useState({ sustain: '', jobKnown: '' })
  const [erro, setErro] = useState('')
  const [ocupado, setOcupado] = useState(false)
  const tituloId = useId()
  const painelRef = useRef(null)
  const passoAbertoRef = useRef(null)
  const cenario = preview || salvo
  const conteudo = conteudoDoCenario(country?.code, cenario) || {}
  const roteiro = montarRoteiro(cenario, conteudo)
  const passos = roteiro.passos || []
  const inicial = progressoDe(preview ? {} : answers, cenario, passos.length)
  const [aberto, setAberto] = useState(inicial.aberto)
  const [feitos, setFeitos] = useState(inicial.feitos)
  const [setores, setSetores] = useState(inicial.setores)
  const [vagaOpcao, setVagaOpcao] = useState('')
  const [vagaOutra, setVagaOutra] = useState('')
  const [checks, setChecks] = useState(inicial.checks || {})
  const [perfil, setPerfil] = useState(() => perfilDoNegocio(answers))
  const [editandoPerfil, setEditandoPerfil] = useState(() => !perfilCompleto(perfilDoNegocio(answers), conteudo.perfil?.campos))
  const [tarefasEstado, setTarefasEstado] = useState('')
  const chave = `${cenario}:${preview ? 'preview' : 'salvo'}`
  const [chaveVista, setChaveVista] = useState(chave)

  if (chaveVista !== chave) {
    const proximo = progressoDe(preview ? {} : answers, cenario, passos.length)
    setChaveVista(chave)
    setAberto(passos.length ? proximo.aberto : -1)
    setFeitos(proximo.feitos)
    setSetores(proximo.setores)
    setChecks(proximo.checks || {})
    setVagaOpcao('')
    setVagaOutra('')
    setErro('')
    setTarefasEstado('')
  }

  useEffect(() => {
    document.title = 'Trabalho · Rumo'
  }, [])

  useEffect(() => {
    if (!painel) return undefined
    const anterior = document.activeElement
    const no = painelRef.current
    const foco = no?.querySelector('button, [href], summary, input')
    foco?.focus()
    function tecla(event) {
      if (event.key === 'Escape') setPainel('')
    }
    window.addEventListener('keydown', tecla)
    return () => {
      window.removeEventListener('keydown', tecla)
      if (anterior instanceof HTMLElement) anterior.focus()
    }
  }, [painel])

  useEffect(() => {
    if (aberto < 0) return undefined
    const no = passoAbertoRef.current
    no?.focus({ preventScroll: true })
    no?.closest('.work-passo')?.scrollIntoView({ block: 'nearest' })
    return undefined
  }, [aberto, chave])

  useEffect(() => {
    if (preview || !onProgress) return undefined
    const salvoPassos = answers?.trabalhoPassos
    if (!salvoPassos || salvoPassos.cenario !== cenario) return undefined
    const limpo = progressoDe(answers, cenario, passos.length)
    const igual =
      salvoPassos.aberto === limpo.aberto &&
      JSON.stringify(salvoPassos.feitos || []) === JSON.stringify(limpo.feitos) &&
      JSON.stringify(salvoPassos.setores || []) === JSON.stringify(limpo.setores)
    if (igual) return undefined
    onProgress({
      cenario,
      aberto: limpo.aberto,
      feitos: limpo.feitos,
      setores: limpo.setores,
      checks: limpo.checks,
    })
    return undefined
  }, [answers, cenario, onProgress, passos.length, preview])

  function abrirMudar() {
    setErro('')
    setRascunho({
      sustain: answers.sustain === 'indeciso' ? 'outro' : answers.sustain || '',
      jobKnown: answers.jobKnown || '',
    })
    setPainel('mudar')
  }

  async function gravar(nextAnswers) {
    if (!onSave) return
    setOcupado(true)
    setErro('')
    const result = await onSave(nextAnswers)
    setOcupado(false)
    if (result && result.ok === false) {
      setErro(result.error || 'Não deu para guardar a resposta.')
      return
    }
    setPreview('')
    setPainel('')
  }

  function salvarMudanca() {
    if (!rascunho.sustain) return
    if (rascunho.sustain === 'emprego' && rascunho.jobKnown !== 'sim' && rascunho.jobKnown !== 'nao') return
    const next = { ...answers, sustain: rascunho.sustain }
    if (rascunho.sustain === 'emprego') next.jobKnown = rascunho.jobKnown
    else delete next.jobKnown
    if (rascunho.sustain === 'estudo' && answers.goal === 'estudo') next.goal = 'estudo'
    else if (answers.goal === 'estudo' && rascunho.sustain !== 'estudo') next.goal = 'morar'
    gravar(next)
  }

  async function guardarProgresso(proximo) {
    if (preview || !onProgress) return
    const result = await onProgress({
      cenario,
      aberto: proximo.aberto,
      feitos: proximo.feitos,
      setores: proximo.setores,
      checks: proximo.checks || checks,
    })
    if (result && result.ok === false) setErro(result.error || 'Não deu para guardar o progresso.')
  }

  function abrirPasso(index) {
    setAberto(index)
    guardarProgresso({ aberto: index, feitos, setores, checks })
  }

  async function salvarPerfil(proximo) {
    const limpo = {
      negocio: texto(proximo.negocio),
      publico: texto(proximo.publico),
      cidade: texto(proximo.cidade),
      investimento: texto(proximo.investimento),
    }
    setPerfil(limpo)
    if (preview || !onPerfil) return { ok: true }
    const result = await onPerfil(limpo)
    if (result && result.ok === false) setErro(result.error || 'Não deu para guardar o negócio.')
    return result || { ok: true }
  }

  async function confirmarPerfil(event) {
    event.preventDefault()
    if (!perfilCompleto(perfil, conteudo.perfil?.campos)) return
    const result = await salvarPerfil(perfil)
    if (!result || result.ok !== false) setEditandoPerfil(false)
  }

  function alternarComoFazer(passoIndex, itemIndex) {
    const chavePasso = String(passoIndex)
    const atuais = Array.isArray(checks[chavePasso]) ? checks[chavePasso] : []
    const proximos = atuais.includes(itemIndex) ? atuais.filter((item) => item !== itemIndex) : [...atuais, itemIndex]
    const proximosChecks = { ...checks, [chavePasso]: proximos }
    setChecks(proximosChecks)
    guardarProgresso({ aberto, feitos, setores, checks: proximosChecks })
  }

  async function adicionarTarefas() {
    if (!onTarefas) return
    setTarefasEstado('ocupado')
    const result = await onTarefas(conteudo.tarefas || [])
    if (result && result.ok === false) {
      setTarefasEstado('')
      setErro(result.error || 'Não deu para adicionar as tarefas.')
      return
    }
    setTarefasEstado(result?.adicionadas ? 'feito' : 'ja')
  }

  function alternarSetor(nome) {
    let proximoSetores = setores
    if (setores.includes(nome)) proximoSetores = setores.filter((item) => item !== nome)
    else if (setores.length < 2) proximoSetores = [...setores, nome]
    if (proximoSetores === setores) return

    const temSetores = cenario === 'emprego-sem-area'
    const feitosLimpos = feitosSeguidos(
      feitos.filter((item) => item !== 1 && item !== 3),
      passos.length,
      proximoSetores,
      temSetores,
    )
    let proximoAberto = aberto
    if (!proximoSetores.length) proximoAberto = 0
    else if (feitosLimpos.length < passos.length && (aberto < 0 || aberto >= feitosLimpos.length + 1)) {
      proximoAberto = Math.max(feitosLimpos.length, 0)
    }
    if (aberto === 1 || aberto === 3) proximoAberto = aberto

    setSetores(proximoSetores)
    setFeitos(feitosLimpos)
    setAberto(proximoAberto)
    setVagaOpcao('')
    setVagaOutra('')
    guardarProgresso({ aberto: proximoAberto, feitos: feitosLimpos, setores: proximoSetores, checks })
  }

  function concluir() {
    if (aberto < 0) return
    if (passos[aberto]?.tipo === 'setores' && setores.length < 1) return
    if (passos[aberto]?.tipo === 'mensagem' && !vagaMensagem) return
    const anterioresOk = aberto === 0 || feitos.includes(aberto - 1)
    if (!anterioresOk) return
    const proximosFeitos = feitosSeguidos(
      feitos.includes(aberto) ? feitos : [...feitos, aberto],
      passos.length,
      setores,
      cenario === 'emprego-sem-area',
    )
    const seguinte = aberto + 1 < passos.length ? aberto + 1 : -1
    setFeitos(proximosFeitos)
    setAberto(seguinte)
    guardarProgresso({ aberto: seguinte, feitos: proximosFeitos, setores, checks })
  }

  function refazerPassos() {
    setFeitos([])
    setAberto(0)
    setVagaOpcao('')
    setVagaOutra('')
    guardarProgresso({ aberto: 0, feitos: [], setores, checks })
  }

  function resumoDoPasso(passo) {
    if (passo.tipo === 'setores') return setores.join(' e ')
    if (passo.tipo === 'vagas') return vagas.map((item) => item.nome).join(', ')
    if (passo.resumo) return passo.resumo
    return 'Feito'
  }

  const total = passos.length
  const atual = aberto >= 0 ? aberto + 1 : total
  const percentual = total ? Math.round((feitos.length / total) * 100) : 0
  const vagas = vagasDosSetores(conteudo.setores, setores)
  const vagaMensagem = texto(vagaOutra) || (cenario === 'emprego-com-area' ? '' : vagaOpcao)
  const mensagem = mensagemDaVaga(vagaMensagem)
  const fontes = Array.isArray(conteudo.fontes) ? conteudo.fontes : []
  const bomSaber = roteiro.bomSaber || {}
  const temBomSaber =
    bomSaber.fatos?.length || bomSaber.alertas?.length || bomSaber.sites?.length || bomSaber.notas?.length || bomSaber.visto || fontes.length || conteudo.fonteNota
  const tudoPronto = total > 0 && feitos.length === total && aberto < 0
  const grupos = gruposDeVagas(vagas)
  const agrupar = setores.length === 2

  return (
    <div className="page work work-cenario" data-cenario={cenario}>
      <p className="eyebrow">
        Meu plano <span aria-hidden="true">/</span> {country.name}
      </p>

      <header className="work-cenario-head">
        <div>
          <h1>{texto(conteudo.titulo) || rotuloDoCenario(cenario)}</h1>
          {texto(conteudo.resumo) ? <p className="lead">{conteudo.resumo}</p> : null}
        </div>
        <p className="work-caminho">
          Seu caminho: {caminhoCurto(cenario)}
          <span aria-hidden="true"> · </span>
          <button type="button" className="work-link" onClick={abrirMudar}>
            Mudar
          </button>
          {preview ? (
            <button type="button" className="work-link" onClick={() => setPreview('')}>
              Voltar ao meu caminho
            </button>
          ) : null}
        </p>
      </header>

      {salvo === 'indeciso' && !preview ? (
        <section className="work-bloco" aria-label="Caminhos">
          <div className="work-grade">
            {CAMINHOS_INDECISO.map((item) => (
              <button
                key={item.id}
                type="button"
                className="work-card work-card-acao"
                onClick={() => setPreview(item.id)}
              >
                <strong>{item.rotulo}</strong>
              </button>
            ))}
          </div>
        </section>
      ) : null}

      {cenario === 'negocio' && conteudo.perfil ? (
        <section className="work-negocio" aria-labelledby={`${tituloId}-negocio`}>
          {editandoPerfil || !perfilCompleto(perfil, conteudo.perfil.campos) ? (
            <form className="work-negocio-form" onSubmit={confirmarPerfil}>
              <h2 id={`${tituloId}-negocio`}>{conteudo.perfil.titulo}</h2>
              {conteudo.perfil.campos.map((campo) => (
                <label key={campo.id} className="work-campo">
                  <span>{campo.rotulo}</span>
                  <input
                    value={perfil[campo.id] || ''}
                    placeholder={campo.exemplo}
                    onChange={(event) => setPerfil((atual) => ({ ...atual, [campo.id]: event.target.value }))}
                  />
                </label>
              ))}
              <button type="submit" className="btn" disabled={!perfilCompleto(perfil, conteudo.perfil.campos)}>
                {conteudo.perfil.salvar}
              </button>
            </form>
          ) : (
            <p className="work-negocio-linha" id={`${tituloId}-negocio`}>
              {perfil.negocio} em {perfil.cidade}
              <span aria-hidden="true"> · </span>
              <button type="button" className="work-link" onClick={() => setEditandoPerfil(true)}>
                {conteudo.perfil.editar}
              </button>
            </p>
          )}
        </section>
      ) : null}

      {total ? (
        <div className="work-progresso">
          <p>{cenario === 'negocio' ? `${feitos.length} de ${total} concluídos` : `Passo ${atual} de ${total}`}</p>
          <div
            className="work-progresso-barra"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={total}
            aria-valuenow={feitos.length}
            aria-label={`${feitos.length} de ${total} passos concluídos`}
          >
            <span style={{ width: `${percentual}%` }} />
          </div>
        </div>
      ) : null}

      {roteiro.avisoAntes && total ? <p className="work-aviso-viagem">{roteiro.avisoAntes}</p> : null}

      {total ? (
        <ol className="work-passos-lista">
          {passos.map((passo, index) => {
            const estaAberto = index === aberto
            const feito = feitos.includes(index)
            const podeContinuar =
              (passo.tipo !== 'setores' || setores.length > 0) &&
              (passo.tipo !== 'mensagem' || Boolean(vagaMensagem)) &&
              (index === 0 || feitos.includes(index - 1))
            return (
              <li key={passo.id} className={estaAberto ? 'work-passo aberto' : feito ? 'work-passo feito' : 'work-passo'}>
                <div className="work-passo-topo">
                  <button
                    type="button"
                    className="work-passo-abrir"
                    aria-expanded={estaAberto}
                    onClick={() => abrirPasso(index)}
                  >
                    <span className="work-num" aria-hidden="true">
                      {feito && !estaAberto ? <IconCheck /> : index + 1}
                    </span>
                    <span>
                      <strong>{passo.titulo}</strong>
                      {feito && !estaAberto && resumoDoPasso(passo) ? (
                        <small>{resumoDoPasso(passo)}</small>
                      ) : null}
                    </span>
                  </button>
                  {feito && !estaAberto ? (
                    <button type="button" className="work-link" onClick={() => abrirPasso(index)}>
                      Alterar
                    </button>
                  ) : null}
                </div>

                {estaAberto ? (
                  <div className="work-passo-corpo">
                    <h2 className="work-sr" tabIndex={-1} ref={passoAbertoRef}>
                      {passo.titulo}
                    </h2>
                    {passo.apoio ? <p className="work-passo-apoio">{passo.apoio}</p> : null}
                    {passo.detalhe && passo.detalhe !== passo.apoio ? <p className="work-passo-apoio">{passo.detalhe}</p> : null}
                    {passo.comoFazer?.length ? (
                      <div className="work-como">
                        <p className="work-como-titulo">Como fazer</p>
                        <ul className="work-como-lista">
                          {passo.comoFazer.map((item, itemIndex) => {
                            const marcado = (checks[String(index)] || []).includes(itemIndex)
                            return (
                              <li key={item}>
                                <label className={marcado ? 'work-como-item on' : 'work-como-item'}>
                                  <input
                                    type="checkbox"
                                    checked={marcado}
                                    onChange={() => alternarComoFazer(index, itemIndex)}
                                  />
                                  <span>{item}</span>
                                </label>
                              </li>
                            )
                          })}
                        </ul>
                      </div>
                    ) : (
                      <ItensAjuda itens={passo.itens} />
                    )}
                    {passo.pedidos?.length ? (
                      <PedidoIa
                        pedidos={passo.pedidos}
                        perfil={perfil}
                        campos={conteudo.perfil?.campos || []}
                        textos={conteudo.ia || {}}
                        onSalvarPerfil={salvarPerfil}
                      />
                    ) : null}

                    {passo.tipo === 'setores' ? (
                      <div className="work-setores" role="group" aria-label="Setores">
                        {passo.setores.map((setor) => {
                          const marcado = setores.includes(setor.nome)
                          return (
                            <button
                              key={setor.nome}
                              type="button"
                              className={marcado ? 'work-setor on' : 'work-setor'}
                              aria-pressed={marcado}
                              onClick={() => alternarSetor(setor.nome)}
                            >
                              <IconeSetor nome={setor.nome} />
                              <strong>{setor.nome}</strong>
                              {setor.percentual ? <small>{setor.percentual} dos trabalhadores estrangeiros</small> : null}
                            </button>
                          )
                        })}
                      </div>
                    ) : null}

                    {passo.tipo === 'vagas' ? (
                      vagas.length ? (
                        <div className="work-vagas-grupos">
                          {grupos.map((grupo) => (
                            <section key={grupo.setor} className="work-vagas-grupo">
                              {agrupar ? <h3>{grupo.setor}</h3> : null}
                              <ul className="work-vagas">
                                {grupo.itens.map((item) => (
                                  <li key={`${item.setor}-${item.nome}`}>
                                    <span className="work-vaga-nome">
                                      <strong>{item.nome}</strong>
                                      {item.brasil ? <small>{item.brasil}, no Brasil</small> : null}
                                    </span>
                                    <Copiar valor={item.nome} rotulo="Copiar" />
                                  </li>
                                ))}
                              </ul>
                            </section>
                          ))}
                        </div>
                      ) : (
                        <p className="work-passo-apoio">Volte ao passo anterior e escolha um setor.</p>
                      )
                    ) : null}

                    {passo.tipo === 'sites' || passo.tipo === 'sites-apoio' ? (
                      <Sites sites={passo.sites} destaque={passo.tipo === 'sites'} />
                    ) : null}

                    {passo.tipo === 'mensagem' ? (
                      <div className="work-mensagem">
                        <div className="work-vaga-escolha">
                          <p className="work-pergunta" id={`${tituloId}-vaga`}>
                            Para qual vaga?
                          </p>
                          {cenario !== 'emprego-com-area' && vagas.length ? (
                            <div className="work-opcoes" role="group" aria-labelledby={`${tituloId}-vaga`}>
                              {vagas.map((item) => {
                                const marcada = !texto(vagaOutra) && vagaOpcao === item.nome
                                return (
                                  <button
                                    key={`${item.setor}-${item.nome}`}
                                    type="button"
                                    className={marcada ? 'work-opcao on' : 'work-opcao'}
                                    aria-pressed={marcada}
                                    onClick={() => {
                                      setVagaOpcao(item.nome)
                                      setVagaOutra('')
                                    }}
                                  >
                                    {item.nome}
                                  </button>
                                )
                              })}
                            </div>
                          ) : null}
                          <label className="work-campo">
                            <span className={cenario === 'emprego-com-area' ? 'work-sr' : undefined}>
                              {cenario === 'emprego-com-area' ? 'Para qual vaga?' : 'Outra vaga'}
                            </span>
                            <input
                              value={vagaOutra}
                              onChange={(event) => setVagaOutra(event.target.value)}
                              autoComplete="off"
                              aria-labelledby={cenario === 'emprego-com-area' ? `${tituloId}-vaga` : undefined}
                            />
                          </label>
                        </div>
                        {mensagem ? <p>{mensagem}</p> : null}
                        <Copiar
                          valor={mensagem}
                          rotulo="Copiar mensagem"
                          className="btn ghost work-copiar-msg"
                          disabled={!vagaMensagem}
                        />
                      </div>
                    ) : null}

                    <Fatos itens={passo.fatos} />
                    <VistoBloco visto={passo.visto} custos={passo.custos} />
                    {passo.prontoQuando ? (
                      <p className="work-pronto-quando">
                        <strong>Está pronto quando...</strong> {passo.prontoQuando}
                      </p>
                    ) : null}
                    {passo.link ? <LinkTexto href={passo.link}>{passo.linkRotulo || 'Abrir'}</LinkTexto> : null}
                    <Alertas itens={passo.alertas} />

                    {erro ? <p className="form-error">{erro}</p> : null}
                    <button type="button" className="btn work-passo-acao" disabled={!podeContinuar} onClick={concluir}>
                      {passo.acao}
                    </button>
                  </div>
                ) : null}
              </li>
            )
          })}
        </ol>
      ) : null}

      {tudoPronto ? (
        <section className="work-pronto" aria-labelledby={`${tituloId}-pronto`}>
          {cenario === 'negocio' && conteudo.fim ? (
            <>
              <h2 id={`${tituloId}-pronto`}>{conteudo.fim.titulo}</h2>
              <button type="button" className="btn" disabled={tarefasEstado === 'ocupado'} onClick={adicionarTarefas}>
                {tarefasEstado === 'feito'
                  ? conteudo.fim.feito
                  : tarefasEstado === 'ja'
                    ? conteudo.fim.jaEstavam
                    : conteudo.fim.acao}
              </button>
            </>
          ) : (
            <>
              <h2 id={`${tituloId}-pronto`}>Tudo pronto. E agora?</h2>
              {cenarioDeEmprego(cenario) ? <p>Acompanhe as empresas que você contatou</p> : null}
              {cenarioDeEmprego(cenario) ? (
                <Link className="btn" to="/checklist">
                  Abrir meu quadro
                </Link>
              ) : (
                <Link className="btn" to="/acao">
                  Ver meu plano de ação
                </Link>
              )}
            </>
          )}
          <button type="button" className="work-link" onClick={refazerPassos}>
            Refazer os passos
          </button>
        </section>
      ) : null}

      {roteiro.depois ? (
        <section className="work-depois-passos">
          <Recolhido titulo={roteiro.depois.titulo}>
            <div className="work-recolhido-corpo">
              <VistoBloco visto={roteiro.depois.visto} custos={roteiro.depois.custos} />
            </div>
          </Recolhido>
        </section>
      ) : null}

      {temBomSaber ? (
        <Recolhido titulo="Bom saber">
          <div className="work-recolhido-corpo">
            <VistoBloco visto={bomSaber.visto} custos={[]} />
            <Fatos itens={bomSaber.fatos} />
            <Alertas itens={bomSaber.alertas} />
            {bomSaber.notas?.map((nota) => (
              <p key={nota} className="work-passo-apoio">
                {nota}
              </p>
            ))}
            <Sites sites={bomSaber.sites} />
            {conteudo.fonteNota ? <p className="work-nota">{conteudo.fonteNota}</p> : null}
            {fontes.length ? (
              <ol className="work-fontes">
                {fontes.map((fonte) => (
                  <li key={fonte.url || fonte.nome}>
                    {fonte.url ? <LinkTexto href={fonte.url}>{fonte.nome || fonte.url}</LinkTexto> : <span>{fonte.nome}</span>}
                  </li>
                ))}
              </ol>
            ) : null}
            {conteudo.fonteData ? <p className="work-nota">Consulta em {conteudo.fonteData}</p> : null}
          </div>
        </Recolhido>
      ) : null}

      <p className="work-outros">
        <button
          type="button"
          className="work-recolhido-botao"
          aria-expanded={painel === 'caminhos'}
          onClick={() => setPainel(painel === 'caminhos' ? '' : 'caminhos')}
        >
          <span>Ver outros caminhos</span>
          <IconChevron />
        </button>
      </p>

      {painel ? (
        <div className="work-painel-fundo" onClick={() => setPainel('')}>
          <div
            className="work-painel"
            role="dialog"
            aria-modal="true"
            aria-labelledby={`${tituloId}-painel`}
            ref={painelRef}
            onClick={(event) => event.stopPropagation()}
          >
            <h2 id={`${tituloId}-painel`}>
              {painel === 'mudar' ? 'Como você pretende se sustentar em Portugal?' : 'Outros caminhos'}
            </h2>
            {painel === 'mudar' ? (
              <>
                <div className="work-opcoes" role="group" aria-label="Como você pretende se sustentar em Portugal?">
                  {SUSTAIN_OPTIONS.map((option) => (
                    <button
                      key={option.id}
                      type="button"
                      className={rascunho.sustain === option.id ? 'work-opcao on' : 'work-opcao'}
                      aria-pressed={rascunho.sustain === option.id}
                      onClick={() =>
                        setRascunho({ sustain: option.id, jobKnown: option.id === 'emprego' ? rascunho.jobKnown : '' })
                      }
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
                {rascunho.sustain === 'emprego' ? (
                  <div className="work-opcoes" role="group" aria-label="Já sabe em qual área pretende procurar emprego?">
                    <p className="work-pergunta">Já sabe em qual área pretende procurar emprego?</p>
                    {JOB_KNOWN.map((option) => (
                      <button
                        key={option.id}
                        type="button"
                        className={rascunho.jobKnown === option.id ? 'work-opcao on' : 'work-opcao'}
                        aria-pressed={rascunho.jobKnown === option.id}
                        onClick={() => setRascunho((atual) => ({ ...atual, jobKnown: option.id }))}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                ) : null}
                {erro ? <p className="form-error">{erro}</p> : null}
                <div className="work-painel-acoes">
                  <button type="button" className="btn ghost" onClick={() => setPainel('')}>
                    Cancelar
                  </button>
                  <button
                    type="button"
                    className="btn"
                    disabled={
                      ocupado ||
                      !rascunho.sustain ||
                      (rascunho.sustain === 'emprego' && rascunho.jobKnown !== 'sim' && rascunho.jobKnown !== 'nao')
                    }
                    onClick={salvarMudanca}
                  >
                    Salvar
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="work-grade">
                  {CENARIO_IDS.map((id) => (
                    <button
                      key={id}
                      type="button"
                      className={id === cenario ? 'work-card work-card-acao on' : 'work-card work-card-acao'}
                      onClick={() => {
                        setPreview(id === salvo ? '' : id)
                        setPainel('')
                      }}
                    >
                      <strong>{rotuloDoCenario(id)}</strong>
                    </button>
                  ))}
                </div>
                <div className="work-painel-acoes">
                  <button type="button" className="btn ghost" onClick={() => setPainel('')}>
                    Fechar
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      ) : null}
    </div>
  )
}
