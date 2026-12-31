import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import {
  DndContext,
  DragOverlay,
  KeyboardCode,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  closestCorners,
  pointerWithin,
  useDroppable,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import { SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { useSession } from '../../app/useSession.jsx'
import { countryOf } from '../../data/countries'
import { IconCheck, IconMore, IconPlus } from '../../components/Icons'
import { atualizarQuadro, garantirQuadro } from '../../lib/session'
import {
  COLUNA_FAZER,
  cardsDaColuna,
  colunaFeita,
  colunasOrdenadas,
  etiquetasOrdenadas,
  etiquetasUsadas,
  novoId,
  prazoDoCard,
  progressoChecklist,
  progressoDoQuadro,
  quadroDaLista,
  sugestoesLivres,
} from './board'
import './quadro.css'

function nomeDoAlvo(board, id) {
  if (!board || !id) return ''
  if (board.columns?.[id]) return board.columns[id].title
  const card = board.cards?.[id]
  if (!card) return ''
  const coluna = board.columns?.[card.columnId]?.title
  return coluna ? `${card.title}, em ${coluna}` : card.title
}

function anunciosDoQuadro(board) {
  return {
    onDragStart({ active }) {
      const card = board?.cards?.[active.id]
      return card ? `Pegou o card ${card.title}.` : 'Pegou o card.'
    },
    onDragOver({ active, over }) {
      const card = board?.cards?.[active.id]
      const alvo = nomeDoAlvo(board, over?.id)
      if (!card) return ''
      return alvo ? `${card.title} está sobre ${alvo}.` : `${card.title} saiu das colunas.`
    },
    onDragEnd({ active, over }) {
      const card = board?.cards?.[active.id]
      const alvo = nomeDoAlvo(board, over?.id)
      if (!card) return ''
      return alvo ? `${card.title} foi solto em ${alvo}.` : `${card.title} voltou para o lugar.`
    },
    onDragCancel({ active }) {
      const card = board?.cards?.[active.id]
      return card ? `O card ${card.title} voltou para o lugar.` : 'O card voltou para o lugar.'
    },
  }
}

const instrucoesDoQuadro = {
  draggable:
    'Para abrir o card, pressione Enter. Para pegar o card, pressione espaço. Enquanto arrasta, use as setas. Pressione espaço de novo para soltar, ou Esc para cancelar.',
}

function pontoDoArraste(args) {
  if (args.pointerCoordinates) return args.pointerCoordinates
  const caixa = args.collisionRect
  if (!caixa) return null
  return {
    x: caixa.left + caixa.width / 2,
    y: caixa.top + caixa.height / 2,
  }
}

function colisaoDoQuadro(args) {
  const ponto = pontoDoArraste(args)
  const peloPonteiro = ponto ? pointerWithin({ ...args, pointerCoordinates: ponto }) : []
  const lista = peloPonteiro.length ? peloPonteiro : closestCorners(args)
  return lista.filter((item) => item.id !== args.active?.id)
}

function colunaDoAlvo(board, id) {
  if (!board || !id) return ''
  if (board.columns?.[id]) return id
  return board.cards?.[id]?.columnId || ''
}

function MenuFlutuante({ ancora, aberto, children }) {
  const [pos, setPos] = useState(null)

  useLayoutEffect(() => {
    if (!aberto || !ancora) return undefined
    function posicionar() {
      const caixa = ancora.getBoundingClientRect()
      const largura = Math.min(240, window.innerWidth - 16)
      const esquerda = Math.min(Math.max(8, caixa.right - largura), window.innerWidth - largura - 8)
      const abaixo = caixa.bottom + 6
      const altura = 280
      const topo = abaixo + altura > window.innerHeight - 8 ? Math.max(8, caixa.top - altura - 6) : abaixo
      setPos({ top: topo, left: esquerda, width: largura })
    }
    posicionar()
    window.addEventListener('resize', posicionar)
    window.addEventListener('scroll', posicionar, true)
    return () => {
      window.removeEventListener('resize', posicionar)
      window.removeEventListener('scroll', posicionar, true)
    }
  }, [aberto, ancora])

  if (!aberto || !pos) return null
  return createPortal(
    <div className="quadro-menu" style={pos} role="menu">
      {children}
    </div>,
    document.body,
  )
}

export function ChecklistPage() {
  const user = useSession()
  const country = countryOf(user?.plan?.countryCode || user?.intake?.countryCode)
  const remoto = user?.plan?.board?.version === 1 ? user.plan.board : null
  const [local, setLocal] = useState(null)
  const board = local || remoto
  const [filtro, setFiltro] = useState('')
  const [colunaVisivel, setColunaVisivel] = useState('')
  const [aberto, setAberto] = useState('')
  const [erro, setErro] = useState('')
  const [desfazer, setDesfazer] = useState(null)
  const [ativo, setAtivo] = useState(null)
  const [colunaAlvo, setColunaAlvo] = useState('')
  const [sobreId, setSobreId] = useState('')
  const [menu, setMenu] = useState(null)
  const [sugestoesAbertas, setSugestoesAbertas] = useState(false)
  const [marcadas, setMarcadas] = useState([])
  const quadroRef = useRef(null)
  const migrando = useRef(false)
  const desfazerTimer = useRef(0)
  const boardRef = useRef(board)
  const origemRef = useRef(null)
  const arrastando = useRef(false)
  const ignorarClique = useRef(false)

  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 220, tolerance: 8 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
      keyboardCodes: {
        start: [KeyboardCode.Space],
        cancel: [KeyboardCode.Esc],
        end: [KeyboardCode.Space],
      },
    }),
  )

  useEffect(() => {
    document.title = 'Meu quadro · Rumo'
  }, [])

  useEffect(() => {
    boardRef.current = board
  }, [board])

  useEffect(() => {
    if (!user?.plan || user.plan.board?.version === 1 || migrando.current) return undefined
    const proximo = quadroDaLista(user.plan)
    if (!proximo) return undefined
    migrando.current = true
    garantirQuadro(proximo).then((result) => {
      migrando.current = false
      if (!result.ok) setErro(result.error || 'Não deu para montar o quadro.')
    })
    return undefined
  }, [user?.plan])

  useEffect(() => {
    if (!remoto || desfazer || arrastando.current) return
    setLocal(null)
  }, [remoto, desfazer])

  useEffect(() => () => window.clearTimeout(desfazerTimer.current), [])

  useEffect(() => {
    if (!menu) return undefined
    function fora(event) {
      if (event.target.closest('.quadro-menu') || event.target.closest('[data-menu-botao]')) return
      setMenu(null)
    }
    function tecla(event) {
      if (event.key === 'Escape') setMenu(null)
    }
    document.addEventListener('pointerdown', fora)
    document.addEventListener('keydown', tecla)
    return () => {
      document.removeEventListener('pointerdown', fora)
      document.removeEventListener('keydown', tecla)
    }
  }, [menu])

  const colunas = useMemo(() => colunasOrdenadas(board), [board])
  const etiquetas = useMemo(() => etiquetasOrdenadas(board), [board])
  const filtros = useMemo(() => etiquetasUsadas(board), [board])
  const filtrosVisiveis = useMemo(() => {
    if (!filtro || filtros.some((etiqueta) => etiqueta.id === filtro)) return filtros
    const ativa = etiquetas.find((etiqueta) => etiqueta.id === filtro)
    return ativa ? [...filtros, ativa] : filtros
  }, [etiquetas, filtro, filtros])
  const sugestoes = useMemo(() => sugestoesLivres(board), [board])
  const progresso = useMemo(() => progressoDoQuadro(board), [board])

  useEffect(() => {
    if (!colunas.length) return
    if (!colunas.some((coluna) => coluna.id === colunaVisivel)) setColunaVisivel(colunas[0].id)
  }, [colunas, colunaVisivel])

  async function gravar(campos, proximo) {
    const anterior = boardRef.current
    setLocal(proximo)
    boardRef.current = proximo
    setErro('')
    const result = await atualizarQuadro(campos)
    if (!result.ok) {
      setLocal(anterior)
      boardRef.current = anterior
      setErro(result.error || 'Não deu para guardar. O card voltou para onde estava.')
      return false
    }
    return true
  }

  function cardsVisiveis(columnId) {
    return cardsDaColuna(board, columnId, filtro)
  }

  function quadroComCard(atual, cardId, columnId, index) {
    const card = atual.cards[cardId]
    if (!card) return null
    const destino = cardsDaColuna(atual, columnId).filter((item) => item.id !== cardId)
    const posicao = Math.max(0, Math.min(index, destino.length))
    destino.splice(posicao, 0, { id: cardId, ...card, columnId })
    const cards = { ...atual.cards }
    destino.forEach((item, ordem) => {
      cards[item.id] = { ...cards[item.id], columnId, order: ordem }
    })
    if (card.columnId !== columnId) {
      cardsDaColuna(atual, card.columnId)
        .filter((item) => item.id !== cardId)
        .forEach((item, ordem) => {
          cards[item.id] = { ...cards[item.id], order: ordem }
        })
    }
    return { ...atual, cards }
  }

  function camposDoMovimento(anterior, proximo) {
    const campos = {}
    Object.entries(proximo.cards).forEach(([id, card]) => {
      const antes = anterior.cards[id]
      if (!antes) return
      if (antes.columnId !== card.columnId) campos[`cards.${id}.columnId`] = card.columnId
      if (antes.order !== card.order) campos[`cards.${id}.order`] = card.order
    })
    return campos
  }

  async function moverCard(cardId, columnId, index) {
    const atual = boardRef.current
    const proximo = quadroComCard(atual, cardId, columnId, index)
    if (!proximo) return
    const campos = camposDoMovimento(atual, proximo)
    if (!Object.keys(campos).length) return
    await gravar(campos, proximo)
  }

  async function criarCard(columnId, title, labelId = filtro || '') {
    const texto = title.trim()
    if (!texto) return
    const atual = boardRef.current
    const id = novoId('card')
    const order = cardsDaColuna(atual, columnId).length
    const card = {
      title: texto.slice(0, 120),
      description: '',
      labelId: labelId || '',
      due: '',
      columnId,
      order,
      checklist: [],
      createdAt: new Date().toISOString(),
    }
    await gravar({ [`cards.${id}`]: card }, { ...atual, cards: { ...atual.cards, [id]: card } })
  }

  async function salvarCard(cardId, patch) {
    const atual = boardRef.current
    const card = atual.cards[cardId]
    if (!card) return false
    const proximo = { ...card, ...patch }
    const campos = {}
    Object.entries(patch).forEach(([chave, valor]) => {
      campos[`cards.${cardId}.${chave}`] = valor
    })
    return gravar(campos, { ...atual, cards: { ...atual.cards, [cardId]: proximo } })
  }

  function excluirCard(cardId) {
    const atual = boardRef.current
    const card = atual.cards[cardId]
    if (!card) return
    const cards = { ...atual.cards }
    delete cards[cardId]
    const proximo = { ...atual, cards }
    setLocal(proximo)
    boardRef.current = proximo
    setAberto('')
    setMenu(null)
    setDesfazer({ id: cardId, card })
    window.clearTimeout(desfazerTimer.current)
    desfazerTimer.current = window.setTimeout(async () => {
      const result = await atualizarQuadro({ [`cards.${cardId}`]: undefined })
      if (!result.ok) {
        setLocal(null)
        setErro(result.error || 'Não deu para excluir o card.')
      }
      setDesfazer(null)
    }, 5000)
  }

  async function desfazerExclusao() {
    if (!desfazer) return
    window.clearTimeout(desfazerTimer.current)
    const { id, card } = desfazer
    setDesfazer(null)
    const atual = boardRef.current
    await gravar({ [`cards.${id}`]: card }, { ...atual, cards: { ...atual.cards, [id]: card } })
  }

  async function criarColuna() {
    const atual = boardRef.current
    const id = novoId('col')
    const order = colunas.length
    const coluna = { title: 'Nova coluna', order }
    await gravar({ [`columns.${id}`]: coluna }, { ...atual, columns: { ...atual.columns, [id]: coluna } })
    setColunaVisivel(id)
  }

  async function renomearColuna(columnId, title) {
    const texto = title.trim().slice(0, 40)
    if (!texto) return
    const atual = boardRef.current
    await gravar(
      { [`columns.${columnId}.title`]: texto },
      { ...atual, columns: { ...atual.columns, [columnId]: { ...atual.columns[columnId], title: texto } } },
    )
  }

  async function moverColuna(columnId, direcao) {
    const atual = boardRef.current
    const lista = colunasOrdenadas(atual)
    const index = lista.findIndex((coluna) => coluna.id === columnId)
    const troca = index + direcao
    if (index < 0 || troca < 0 || troca >= lista.length) return
    const a = lista[index]
    const b = lista[troca]
    await gravar(
      {
        [`columns.${a.id}.order`]: b.order,
        [`columns.${b.id}.order`]: a.order,
      },
      {
        ...atual,
        columns: {
          ...atual.columns,
          [a.id]: { ...atual.columns[a.id], order: b.order },
          [b.id]: { ...atual.columns[b.id], order: a.order },
        },
      },
    )
    setMenu(null)
  }

  async function excluirColuna(columnId, destinoId) {
    const atual = boardRef.current
    const lista = colunasOrdenadas(atual)
    if (lista.length < 2) return
    const cards = { ...atual.cards }
    const campos = { [`columns.${columnId}`]: undefined }
    const movidos = Object.entries(cards).filter(([, card]) => card.columnId === columnId)
    const destino = destinoId || lista.find((item) => item.id !== columnId)?.id
    let ordem = destino ? cardsDaColuna(atual, destino).length : 0
    movidos.forEach(([id, card]) => {
      cards[id] = { ...card, columnId: destino, order: ordem }
      campos[`cards.${id}.columnId`] = destino
      campos[`cards.${id}.order`] = ordem
      ordem += 1
    })
    const columns = { ...atual.columns }
    delete columns[columnId]
    await gravar(campos, { ...atual, columns, cards })
    setMenu(null)
  }

  async function adicionarSugestoes() {
    const atual = boardRef.current
    const colunaId = atual.columns[COLUNA_FAZER] ? COLUNA_FAZER : colunasOrdenadas(atual)[0]?.id
    if (!colunaId || !marcadas.length) return
    const cards = { ...atual.cards }
    const campos = {}
    let ordem = cardsDaColuna(atual, colunaId).length
    marcadas.forEach((titulo) => {
      const sugestao = sugestoes.find((item) => item.title === titulo)
      if (!sugestao) return
      const id = novoId('card')
      const card = {
        title: sugestao.title,
        description: '',
        labelId: atual.labels?.[sugestao.labelId] ? sugestao.labelId : '',
        due: '',
        columnId: colunaId,
        order: ordem,
        checklist: [],
        createdAt: new Date().toISOString(),
      }
      cards[id] = card
      campos[`cards.${id}`] = card
      ordem += 1
    })
    if (!Object.keys(campos).length) return
    await gravar(campos, { ...atual, cards })
    setMarcadas([])
    setSugestoesAbertas(false)
  }

  function aoArrastarInicio(event) {
    const card = boardRef.current?.cards?.[event.active.id]
    arrastando.current = true
    ignorarClique.current = true
    origemRef.current = boardRef.current
    setAtivo(card ? { id: String(event.active.id), ...card } : null)
    setColunaAlvo(card?.columnId || '')
    setSobreId(String(event.active.id))
    setMenu(null)
  }

  function aoArrastarSobre(event) {
    const overId = event.over ? String(event.over.id) : ''
    setSobreId(overId)
    setColunaAlvo(colunaDoAlvo(boardRef.current, overId))
  }

  async function aoArrastarFim(event) {
    const atual = boardRef.current
    const cardId = String(event.active.id)
    setAtivo(null)
    setColunaAlvo('')
    setSobreId('')
    arrastando.current = false
    window.setTimeout(() => {
      ignorarClique.current = false
    }, 0)
    origemRef.current = null
    if (!event.over || !atual?.cards?.[cardId]) return
    const overId = String(event.over.id)
    const colunaAlvoId = colunaDoAlvo(atual, overId)
    if (!colunaAlvoId) return
    const lista = cardsDaColuna(atual, colunaAlvoId).filter((item) => item.id !== cardId)
    const index = atual.cards[overId] ? lista.findIndex((item) => item.id === overId) : lista.length
    await moverCard(cardId, colunaAlvoId, index < 0 ? lista.length : index)
  }

  function aoArrastarCancelar() {
    arrastando.current = false
    setAtivo(null)
    setColunaAlvo('')
    setSobreId('')
    origemRef.current = null
    window.setTimeout(() => {
      ignorarClique.current = false
    }, 0)
  }

  if (!country) {
    return (
      <div className="page quadro">
        <h1>Meu quadro</h1>
        <p className="lead">Escolha um destino para começar a organizar a mudança.</p>
        <Link className="btn" to="/paises">
          Ver destinos
        </Link>
      </div>
    )
  }

  if (!board) {
    return (
      <div className="page quadro">
        <h1>Meu quadro</h1>
        <p className="lead">Abrindo seu quadro…</p>
        {erro ? <p className="form-error">{erro}</p> : null}
      </div>
    )
  }

  const cardAberto = aberto ? board.cards[aberto] : null
  const semResultado = Boolean(filtro) && colunas.every((coluna) => cardsVisiveis(coluna.id).length === 0)

  return (
    <div className="page quadro">
      <p className="eyebrow">
        Meu plano <span aria-hidden="true">/</span> {country.name}
      </p>
      <header className="quadro-head">
        <div>
          <h1>Meu quadro</h1>
          {progresso.total ? (
            <div className="quadro-progresso">
              <p>
                {progresso.feitos} de {progresso.total} concluídos
              </p>
              <div
                className="quadro-progresso-barra"
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={progresso.total}
                aria-valuenow={progresso.feitos}
                aria-label={`${progresso.feitos} de ${progresso.total} concluídos`}
              >
                <span style={{ width: `${Math.round((progresso.feitos / progresso.total) * 100)}%` }} />
              </div>
            </div>
          ) : (
            <p className="lead">Organize sua mudança do seu jeito. Arraste os cards conforme avança.</p>
          )}
        </div>
        <div className="quadro-head-acoes">
          {sugestoes.length ? (
            <button type="button" className="btn ghost" onClick={() => setSugestoesAbertas((valor) => !valor)}>
              Ver sugestões
            </button>
          ) : null}
          <button type="button" className="btn ghost" onClick={criarColuna}>
            <IconPlus />
            Nova coluna
          </button>
        </div>
      </header>

      {sugestoesAbertas && sugestoes.length ? (
        <div className="quadro-sugestoes-painel">
          {sugestoes.map((sugestao) => {
            const etiqueta = etiquetas.find((item) => item.id === sugestao.labelId)
            const marcada = marcadas.includes(sugestao.title)
            return (
              <label key={sugestao.title} className="quadro-sugestao-item">
                <input
                  type="checkbox"
                  checked={marcada}
                  onChange={() =>
                    setMarcadas((atual) =>
                      atual.includes(sugestao.title) ? atual.filter((item) => item !== sugestao.title) : [...atual, sugestao.title],
                    )
                  }
                />
                <span>{sugestao.title}</span>
                {etiqueta ? <span className={`quadro-etiqueta quadro-etiqueta-${etiqueta.color}`}>{etiqueta.title}</span> : null}
              </label>
            )
          })}
          <button type="button" className="btn" disabled={!marcadas.length} onClick={adicionarSugestoes}>
            Adicionar em A fazer
          </button>
        </div>
      ) : null}

      {filtrosVisiveis.length ? (
        <div className="quadro-filtros" role="group" aria-label="Filtrar por etiqueta">
          <button type="button" className={!filtro ? 'quadro-filtro on' : 'quadro-filtro'} onClick={() => setFiltro('')}>
            Todas
          </button>
          {filtrosVisiveis.map((etiqueta) => (
            <button
              key={etiqueta.id}
              type="button"
              className={filtro === etiqueta.id ? `quadro-filtro on quadro-etiqueta-${etiqueta.color}` : `quadro-filtro quadro-etiqueta-${etiqueta.color}`}
              aria-pressed={filtro === etiqueta.id}
              onClick={() => setFiltro((atual) => (atual === etiqueta.id ? '' : etiqueta.id))}
            >
              {etiqueta.title}
            </button>
          ))}
        </div>
      ) : null}

      {semResultado ? (
        <p className="quadro-vazio-filtro">
          Nenhum card com esta etiqueta{' '}
          <button type="button" className="quadro-link" onClick={() => setFiltro('')}>
            Limpar filtro
          </button>
        </p>
      ) : null}

      <div className="quadro-abas" role="tablist" aria-label="Colunas">
        {colunas.map((coluna) => (
          <button
            key={coluna.id}
            type="button"
            role="tab"
            aria-selected={colunaVisivel === coluna.id}
            className={colunaVisivel === coluna.id ? 'quadro-aba on' : 'quadro-aba'}
            onClick={() => {
              setColunaVisivel(coluna.id)
              quadroRef.current?.querySelector(`[data-coluna="${coluna.id}"]`)?.scrollIntoView({ inline: 'start', block: 'nearest' })
            }}
          >
            {coluna.title}
            <small>{cardsVisiveis(coluna.id).length}</small>
          </button>
        ))}
      </div>

      {erro ? <p className="form-error">{erro}</p> : null}

      <DndContext
        sensors={sensors}
        collisionDetection={colisaoDoQuadro}
        accessibility={{ announcements: anunciosDoQuadro(board), screenReaderInstructions: instrucoesDoQuadro }}
        onDragStart={aoArrastarInicio}
        onDragOver={aoArrastarSobre}
        onDragCancel={aoArrastarCancelar}
        onDragEnd={aoArrastarFim}
      >
        <div className="quadro-colunas" ref={quadroRef}>
          {colunas.map((coluna, index) => (
            <Coluna
              key={coluna.id}
              coluna={coluna}
              cards={cardsVisiveis(coluna.id)}
              total={cardsVisiveis(coluna.id).length}
              board={board}
              etiquetas={etiquetas}
              primeira={index === 0}
              ultima={index === colunas.length - 1}
              podeExcluir={colunas.length > 1}
              destino={colunaAlvo === coluna.id}
              sobreId={sobreId}
              ativoId={ativo?.id || ''}
              menuAberto={menu?.tipo === 'coluna' && menu.id === coluna.id}
              menuAncora={menu?.ancora || null}
              menuCard={menu?.tipo === 'card' ? menu.id : ''}
              ignorarClique={ignorarClique}
              onMenu={(proximo) => setMenu((atual) => (atual?.tipo === proximo.tipo && atual.id === proximo.id ? null : proximo))}
              onFecharMenu={() => setMenu(null)}
              onAbrir={setAberto}
              onCriar={criarCard}
              onExcluirCard={excluirCard}
              onMover={moverCard}
              onRenomear={renomearColuna}
              onMoverColuna={moverColuna}
              onExcluir={excluirColuna}
              colunas={colunas}
            />
          ))}
        </div>
        <DragOverlay dropAnimation={null}>
          {ativo ? (
            <article className="quadro-card quadro-card-sombra">
              <strong>{ativo.title}</strong>
            </article>
          ) : null}
        </DragOverlay>
      </DndContext>

      <p className="quadro-nota">
        As etapas oficiais ficam no <Link to="/acao">Plano de ação</Link>
      </p>

      {cardAberto ? (
        <Detalhe
          card={{ id: aberto, ...cardAberto }}
          etiquetas={etiquetas}
          colunas={colunas}
          onFechar={() => setAberto('')}
          onSalvar={salvarCard}
          onMover={moverCard}
          onExcluir={excluirCard}
        />
      ) : null}

      {desfazer ? (
        <div className="quadro-desfazer" role="status">
          <span>Card excluído</span>
          <button type="button" className="quadro-link" onClick={desfazerExclusao}>
            Desfazer
          </button>
        </div>
      ) : null}
    </div>
  )
}

function Coluna({
  coluna,
  cards,
  total,
  board,
  etiquetas,
  primeira,
  ultima,
  podeExcluir,
  destino,
  sobreId,
  ativoId,
  menuAberto,
  menuAncora,
  menuCard,
  ignorarClique,
  onMenu,
  onFecharMenu,
  onAbrir,
  onCriar,
  onExcluirCard,
  onMover,
  onRenomear,
  onMoverColuna,
  onExcluir,
  colunas,
}) {
  const { setNodeRef, isOver } = useDroppable({ id: coluna.id, data: { tipo: 'coluna' } })
  const [adicionando, setAdicionando] = useState(false)
  const [rascunho, setRascunho] = useState('')
  const [nome, setNome] = useState(coluna.title)
  const [destinoCards, setDestinoCards] = useState('')
  const [perguntarDestino, setPerguntarDestino] = useState(false)
  const campoRef = useRef(null)

  useEffect(() => {
    setNome(coluna.title)
  }, [coluna.title])

  useEffect(() => {
    if (adicionando) campoRef.current?.focus()
  }, [adicionando])

  useEffect(() => {
    if (!menuAberto) {
      setPerguntarDestino(false)
      setDestinoCards('')
    }
  }, [menuAberto])

  function enviarCard(event) {
    event.preventDefault()
    if (!rascunho.trim()) return
    onCriar(coluna.id, rascunho)
    setRascunho('')
  }

  return (
    <section
      ref={setNodeRef}
      className={destino || isOver ? 'quadro-coluna is-over' : 'quadro-coluna'}
      data-coluna={coluna.id}
      aria-label={coluna.title}
    >
      <header className="quadro-coluna-head">
        <h2>
          {coluna.title} <span>{total}</span>
        </h2>
        <button
          type="button"
          className="quadro-icone"
          data-menu-botao=""
          aria-label={`Opções de ${coluna.title}`}
          aria-expanded={menuAberto}
          aria-haspopup="menu"
          onClick={(event) => onMenu({ tipo: 'coluna', id: coluna.id, ancora: event.currentTarget })}
        >
          <IconMore />
        </button>
      </header>

      <MenuFlutuante ancora={menuAncora} aberto={menuAberto}>
        {perguntarDestino ? (
          <>
            <p className="quadro-menu-nota">Para onde vão os cards?</p>
            <label className="field">
              <span>Mover os cards para</span>
              <select value={destinoCards} onChange={(event) => setDestinoCards(event.target.value)}>
                <option value="">Escolha a coluna</option>
                {colunas
                  .filter((item) => item.id !== coluna.id)
                  .map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.title}
                    </option>
                  ))}
              </select>
            </label>
            <button type="button" className="quadro-link" disabled={!destinoCards} onClick={() => onExcluir(coluna.id, destinoCards)}>
              Excluir coluna
            </button>
          </>
        ) : (
          <>
            <label className="field">
              <span>Renomear</span>
              <input
                value={nome}
                maxLength={40}
                onChange={(event) => setNome(event.target.value)}
                onBlur={() => onRenomear(coluna.id, nome)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') {
                    event.preventDefault()
                    onRenomear(coluna.id, nome)
                  }
                }}
              />
            </label>
            {!primeira ? (
              <button type="button" className="quadro-link" onClick={() => onMoverColuna(coluna.id, -1)}>
                Mover para a esquerda
              </button>
            ) : null}
            {!ultima ? (
              <button type="button" className="quadro-link" onClick={() => onMoverColuna(coluna.id, 1)}>
                Mover para a direita
              </button>
            ) : null}
            {podeExcluir ? (
              <button
                type="button"
                className="quadro-link"
                onClick={() => {
                  if (cardsDaColuna(board, coluna.id).length) setPerguntarDestino(true)
                  else onExcluir(coluna.id, colunas.find((item) => item.id !== coluna.id)?.id)
                }}
              >
                Excluir coluna
              </button>
            ) : (
              <p className="quadro-menu-nota">O quadro precisa de pelo menos uma coluna.</p>
            )}
          </>
        )}
      </MenuFlutuante>

      <SortableContext items={cards.map((card) => card.id)} strategy={verticalListSortingStrategy}>
        <div className="quadro-cards">
          {cards.map((card) => (
            <CardQuadro
              key={card.id}
              card={card}
              vaga={Boolean(ativoId) && sobreId === card.id && ativoId !== card.id}
              board={board}
              etiquetas={etiquetas}
              colunas={colunas}
              menuAberto={menuCard === card.id}
              menuAncora={menuAncora}
              ignorarClique={ignorarClique}
              onMenu={onMenu}
              onFecharMenu={onFecharMenu}
              onAbrir={onAbrir}
              onMover={onMover}
              onExcluir={onExcluirCard}
            />
          ))}
        </div>
      </SortableContext>

      {ativoId && destino && (!cards.length || sobreId === coluna.id) ? <div className="quadro-vaga" aria-hidden="true" /> : null}
      {!cards.length ? <p className="quadro-coluna-vazia">Arraste um card para cá</p> : null}

      {adicionando ? (
        <form className="quadro-novo" onSubmit={enviarCard}>
          <label className="field">
            <span className="quadro-sr">Título do card</span>
            <input
              ref={campoRef}
              value={rascunho}
              maxLength={120}
              placeholder="Título do card"
              onChange={(event) => setRascunho(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Escape') {
                  setAdicionando(false)
                  setRascunho('')
                }
              }}
            />
          </label>
        </form>
      ) : (
        <button type="button" className="quadro-add" onClick={() => setAdicionando(true)}>
          + Adicionar card
        </button>
      )}
    </section>
  )
}

function CardQuadro({
  card,
  vaga,
  board,
  etiquetas,
  colunas,
  menuAberto,
  menuAncora,
  ignorarClique,
  onMenu,
  onFecharMenu,
  onAbrir,
  onMover,
  onExcluir,
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: card.id,
    data: { tipo: 'card', columnId: card.columnId },
  })
  const etiqueta = etiquetas.find((item) => item.id === card.labelId)
  const progresso = progressoChecklist(card)
  const feito = colunaFeita(board, card.columnId)
  const prazo = prazoDoCard(card.due, feito)
  const temMeta = Boolean(etiqueta || prazo || progresso || feito)

  return (
    <article
      ref={setNodeRef}
      className={['quadro-card', isDragging ? 'is-dragging' : '', vaga ? 'is-vaga' : '', feito ? 'is-feito' : '', temMeta ? '' : 'is-simples']
        .filter(Boolean)
        .join(' ')}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      {...attributes}
      {...listeners}
      onClick={() => {
        if (ignorarClique.current) return
        onAbrir(card.id)
      }}
      onKeyDown={(event) => {
        listeners?.onKeyDown?.(event)
        if (event.key === 'Enter') {
          event.preventDefault()
          onAbrir(card.id)
        }
      }}
    >
      <div className="quadro-card-abrir">
        <strong>{card.title}</strong>
        {temMeta ? (
          <span className="quadro-card-meta">
            {feito ? (
              <span className="quadro-feito-marca">
                <IconCheck />
              </span>
            ) : null}
            {etiqueta ? <span className={`quadro-etiqueta quadro-etiqueta-${etiqueta.color}`}>{etiqueta.title}</span> : null}
            {prazo ? <span className={`quadro-prazo is-${prazo.tipo}`}>{prazo.texto}</span> : null}
            {progresso ? (
              <span>
                {progresso.done} de {progresso.total}
              </span>
            ) : null}
          </span>
        ) : null}
      </div>
      <button
        type="button"
        className="quadro-icone"
        data-menu-botao=""
        aria-label={`Ações de ${card.title}`}
        aria-expanded={menuAberto}
        aria-haspopup="menu"
        onPointerDown={(event) => event.stopPropagation()}
        onMouseDown={(event) => event.stopPropagation()}
        onTouchStart={(event) => event.stopPropagation()}
        onKeyDown={(event) => event.stopPropagation()}
        onClick={(event) => {
          event.stopPropagation()
          onMenu({ tipo: 'card', id: card.id, ancora: event.currentTarget })
        }}
      >
        <IconMore />
      </button>
      <MenuFlutuante ancora={menuAncora} aberto={menuAberto}>
        <p className="quadro-menu-nota">Mover para</p>
        {colunas
          .filter((coluna) => coluna.id !== card.columnId)
          .map((coluna) => (
            <button
              key={coluna.id}
              type="button"
              className="quadro-link"
              onClick={() => {
                onMover(card.id, coluna.id, cardsDaColuna(board, coluna.id).length)
                onFecharMenu()
              }}
            >
              {coluna.title}
            </button>
          ))}
        <button
          type="button"
          className="quadro-link quadro-excluir"
          onClick={() => {
            onExcluir(card.id)
            onFecharMenu()
          }}
        >
          Excluir
        </button>
      </MenuFlutuante>
    </article>
  )
}

function Detalhe({ card, etiquetas, colunas, onFechar, onSalvar, onMover, onExcluir }) {
  const [titulo, setTitulo] = useState(card.title)
  const [descricao, setDescricao] = useState(card.description || '')
  const [item, setItem] = useState('')
  const [mostrarDescricao, setMostrarDescricao] = useState(Boolean(card.description))
  const [mostrarChecklist, setMostrarChecklist] = useState(Boolean(card.checklist?.length))
  const [salvo, setSalvo] = useState(false)
  const salvarTimer = useRef(0)
  const salvoTimer = useRef(0)
  const pendente = useRef({})
  const cardId = useRef(card.id)
  const salvarRef = useRef(onSalvar)

  useEffect(() => {
    cardId.current = card.id
    salvarRef.current = onSalvar
  }, [card.id, onSalvar])

  useEffect(() => {
    setTitulo(card.title)
    setDescricao(card.description || '')
    setMostrarDescricao(Boolean(card.description))
    setMostrarChecklist(Boolean(card.checklist?.length))
    pendente.current = {}
  }, [card.id])

  function marcarSalvo() {
    setSalvo(true)
    window.clearTimeout(salvoTimer.current)
    salvoTimer.current = window.setTimeout(() => setSalvo(false), 1600)
  }

  async function gravarPendente() {
    window.clearTimeout(salvarTimer.current)
    const patch = pendente.current
    pendente.current = {}
    if (!Object.keys(patch).length) return true
    const ok = await salvarRef.current(cardId.current, patch)
    if (ok) marcarSalvo()
    return ok
  }

  async function salvarCampo(patch) {
    const ok = await onSalvar(card.id, patch)
    if (ok) marcarSalvo()
    return ok
  }

  async function concluir() {
    const ok = await gravarPendente()
    if (ok !== false) onFechar()
  }

  const concluirRef = useRef(concluir)
  useEffect(() => {
    concluirRef.current = concluir
  })

  useEffect(() => {
    function tecla(event) {
      if (event.key === 'Escape') concluirRef.current()
    }
    window.addEventListener('keydown', tecla)
    return () => {
      window.removeEventListener('keydown', tecla)
      gravarPendente()
      window.clearTimeout(salvoTimer.current)
    }
  }, [])

  function agendar(patch) {
    pendente.current = { ...pendente.current, ...patch }
    window.clearTimeout(salvarTimer.current)
    salvarTimer.current = window.setTimeout(gravarPendente, 350)
  }

  return (
    <div className="quadro-fundo" onClick={concluir}>
      <div className="quadro-detalhe" role="dialog" aria-modal="true" aria-labelledby="quadro-detalhe-titulo" onClick={(event) => event.stopPropagation()}>
        <div className="quadro-detalhe-corpo">
        <div className="quadro-detalhe-topo">
          <h2 id="quadro-detalhe-titulo">Detalhes do card</h2>
          {salvo ? <p className="quadro-salvo">Salvo</p> : null}
        </div>
        <label className="field">
          <span>Título</span>
          <input
            value={titulo}
            maxLength={120}
            onChange={(event) => {
              setTitulo(event.target.value)
              if (event.target.value.trim()) agendar({ title: event.target.value.trim() })
            }}
          />
        </label>
        <div className="quadro-etiquetas-escolha" role="group" aria-label="Etiqueta">
          <button
            type="button"
            className={!card.labelId ? 'quadro-etiqueta-botao on' : 'quadro-etiqueta-botao'}
            aria-pressed={!card.labelId}
            onClick={() => salvarCampo({ labelId: '' })}
          >
            Sem etiqueta
          </button>
          {etiquetas.map((etiqueta) => (
            <button
              key={etiqueta.id}
              type="button"
              className={
                card.labelId === etiqueta.id
                  ? `quadro-etiqueta-botao on quadro-etiqueta-${etiqueta.color}`
                  : `quadro-etiqueta-botao quadro-etiqueta-${etiqueta.color}`
              }
              aria-pressed={card.labelId === etiqueta.id}
              onClick={() => salvarCampo({ labelId: etiqueta.id })}
            >
              {etiqueta.title}
            </button>
          ))}
        </div>
        <label className="field">
          <span>Prazo</span>
          <input type="date" value={card.due || ''} onChange={(event) => salvarCampo({ due: event.target.value })} />
        </label>
        <label className="field">
          <span>Coluna</span>
          <select
            value={card.columnId}
            onChange={(event) => {
              onMover(card.id, event.target.value, 999)
              marcarSalvo()
            }}
          >
            {colunas.map((coluna) => (
              <option key={coluna.id} value={coluna.id}>
                {coluna.title}
              </option>
            ))}
          </select>
        </label>
        {mostrarDescricao ? (
          <label className="field">
            <span>Descrição</span>
            <textarea
              value={descricao}
              rows={4}
              maxLength={600}
              onChange={(event) => {
                setDescricao(event.target.value)
                agendar({ description: event.target.value })
              }}
            />
          </label>
        ) : (
          <button type="button" className="quadro-link" onClick={() => setMostrarDescricao(true)}>
            + Adicionar descrição
          </button>
        )}
        {mostrarChecklist ? (
          <div className="quadro-checklist">
            <p>Checklist</p>
            {(card.checklist || []).map((linha) => (
              <label key={linha.id} className="quadro-check">
                <input
                  type="checkbox"
                  checked={Boolean(linha.done)}
                  onChange={() =>
                    salvarCampo({
                      checklist: card.checklist.map((itemAtual) =>
                        itemAtual.id === linha.id ? { ...itemAtual, done: !itemAtual.done } : itemAtual,
                      ),
                    })
                  }
                />
                <span>{linha.title}</span>
              </label>
            ))}
            <form
              onSubmit={(event) => {
                event.preventDefault()
                const texto = item.trim()
                if (!texto) return
                salvarCampo({
                  checklist: [...(card.checklist || []), { id: novoId('item'), title: texto.slice(0, 80), done: false }],
                })
                setItem('')
              }}
            >
              <input value={item} maxLength={80} placeholder="Novo item" onChange={(event) => setItem(event.target.value)} />
            </form>
          </div>
        ) : (
          <button type="button" className="quadro-link" onClick={() => setMostrarChecklist(true)}>
            + Adicionar checklist
          </button>
        )}
        </div>
        <div className="quadro-detalhe-acoes">
          <button type="button" className="quadro-excluir" onClick={() => onExcluir(card.id)}>
            Excluir
          </button>
          <button type="button" className="btn" onClick={concluir}>
            Concluir
          </button>
        </div>
      </div>
    </div>
  )
}
