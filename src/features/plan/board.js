export const COLUNA_FAZER = 'col_fazer'
export const COLUNA_FAZENDO = 'col_fazendo'
export const COLUNA_FEITO = 'col_feito'

export const ETIQUETAS_INICIAIS = [
  { id: 'eti_documentos', title: 'Documentos', color: 'documentos' },
  { id: 'eti_moradia', title: 'Moradia', color: 'moradia' },
  { id: 'eti_trabalho', title: 'Trabalho', color: 'trabalho' },
  { id: 'eti_familia', title: 'Família', color: 'familia' },
  { id: 'eti_dinheiro', title: 'Dinheiro', color: 'dinheiro' },
  { id: 'eti_viagem', title: 'Viagem', color: 'viagem' },
]

export const SUGESTOES = [
  { title: 'Conferir a validade do passaporte', labelId: 'eti_documentos' },
  { title: 'Pesquisar bairros', labelId: 'eti_moradia' },
  { title: 'Avisar a família', labelId: 'eti_familia' },
]

const CORES = ['documentos', 'moradia', 'trabalho', 'familia', 'dinheiro', 'viagem']

export function novoId(prefix) {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`
}

function texto(value) {
  return String(value || '').trim()
}

function corDaEtiqueta(title, index) {
  const nome = texto(title).toLowerCase()
  const conhecida = ETIQUETAS_INICIAIS.find((item) => item.title.toLowerCase() === nome)
  return conhecida?.color || CORES[index % CORES.length]
}

export function quadroVazio() {
  return {
    version: 1,
    columns: {
      [COLUNA_FAZER]: { title: 'A fazer', order: 0 },
      [COLUNA_FAZENDO]: { title: 'Fazendo', order: 1 },
      [COLUNA_FEITO]: { title: 'Feito', order: 2 },
    },
    cards: {},
    labels: Object.fromEntries(ETIQUETAS_INICIAIS.map((item) => [item.id, { title: item.title, color: item.color }])),
  }
}

export function quadroDaLista(plan = {}) {
  if (plan.board?.version === 1 && plan.board.columns && plan.board.cards) return null
  const board = quadroVazio()
  const categorias = Array.isArray(plan.customCategories) ? plan.customCategories : []
  categorias.forEach((categoria, index) => {
    const id = texto(categoria.id) || novoId('eti')
    board.labels[id] = {
      title: texto(categoria.title) || 'Etiqueta',
      color: corDaEtiqueta(categoria.title, index),
    }
  })
  const itens = Array.isArray(plan.customChecks) ? plan.customChecks : []
  const ordem = { [COLUNA_FAZER]: 0, [COLUNA_FEITO]: 0 }
  itens.forEach((item) => {
    const id = texto(item.id) || novoId('card')
    if (board.cards[id]) return
    const coluna = item.done ? COLUNA_FEITO : COLUNA_FAZER
    const labelId = board.labels[item.stageId] ? item.stageId : ''
    board.cards[id] = {
      title: texto(item.title) || 'Sem título',
      description: '',
      labelId,
      due: '',
      columnId: coluna,
      order: ordem[coluna],
      checklist: [],
      createdAt: item.createdAt || new Date().toISOString(),
    }
    ordem[coluna] += 1
  })
  return board
}

export function colunasOrdenadas(board) {
  return Object.entries(board?.columns || {})
    .map(([id, coluna]) => ({ id, title: coluna.title, order: Number(coluna.order) || 0 }))
    .sort((a, b) => a.order - b.order || a.title.localeCompare(b.title, 'pt'))
}

export function cardsDaColuna(board, columnId, labelId = '') {
  return Object.entries(board?.cards || {})
    .filter(([, card]) => card.columnId === columnId && (!labelId || card.labelId === labelId))
    .map(([id, card]) => ({ id, ...card }))
    .sort((a, b) => (a.order || 0) - (b.order || 0) || a.title.localeCompare(b.title, 'pt'))
}

export function etiquetasOrdenadas(board) {
  return Object.entries(board?.labels || {})
    .map(([id, label]) => ({ id, title: label.title, color: label.color || 'documentos' }))
    .sort((a, b) => a.title.localeCompare(b.title, 'pt'))
}

export function etiquetasUsadas(board) {
  const usadas = new Set(
    Object.values(board?.cards || {})
      .map((card) => card.labelId)
      .filter(Boolean),
  )
  return etiquetasOrdenadas(board).filter((etiqueta) => usadas.has(etiqueta.id))
}

export function sugestoesLivres(board) {
  const titulos = new Set(
    Object.values(board?.cards || {}).map((card) => texto(card.title).toLocaleLowerCase('pt-BR')),
  )
  return SUGESTOES.filter((item) => !titulos.has(item.title.toLocaleLowerCase('pt-BR')))
}

export function progressoDoQuadro(board) {
  const cards = Object.values(board?.cards || {})
  return {
    feitos: cards.filter((card) => colunaFeita(board, card.columnId)).length,
    total: cards.length,
  }
}

export function progressoChecklist(card) {
  const itens = Array.isArray(card?.checklist) ? card.checklist : []
  if (!itens.length) return null
  return { done: itens.filter((item) => item.done).length, total: itens.length }
}

function hojeLocal() {
  const hoje = new Date()
  return `${hoje.getFullYear()}-${String(hoje.getMonth() + 1).padStart(2, '0')}-${String(hoje.getDate()).padStart(2, '0')}`
}

function diasAte(due) {
  const hoje = new Date()
  const base = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate())
  const alvo = new Date(`${due}T00:00:00`)
  return Math.round((alvo - base) / 86400000)
}

export function prazoVencido(due, feito) {
  if (!due || feito) return false
  return due < hojeLocal()
}

export function formatarPrazo(due) {
  if (!due) return ''
  const [ano, mes, dia] = due.split('-')
  if (!ano || !mes || !dia) return due
  return `${dia}/${mes}`
}

export function prazoDoCard(due, feito) {
  if (!due) return null
  const data = formatarPrazo(due)
  if (feito) return { tipo: 'feito', texto: data }
  const dias = diasAte(due)
  if (dias < 0) return { tipo: 'atrasado', texto: 'Atrasado' }
  if (dias === 0) return { tipo: 'proximo', texto: 'Hoje' }
  if (dias === 1) return { tipo: 'proximo', texto: 'Em 1 dia' }
  if (dias <= 7) return { tipo: 'proximo', texto: `Em ${dias} dias` }
  return { tipo: 'ok', texto: data }
}

export function colunaFeita(board, columnId) {
  if (columnId === COLUNA_FEITO) return true
  return texto(board?.columns?.[columnId]?.title).toLowerCase() === 'feito'
}
