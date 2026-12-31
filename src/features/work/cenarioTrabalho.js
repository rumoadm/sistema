/**
 * Regra única: resposta salva → cenário de /trabalho.
 * Usa os identificadores do formulário (`sustain` e `jobKnown`), não o texto.
 * O número da pergunta muda com as respostas anteriores; a chave não.
 */

export const CENARIO_IDS = [
  'emprego-sem-area',
  'emprego-com-area',
  'com-proposta',
  'remoto',
  'independente',
  'negocio',
  'estudo',
  'rendimentos',
  'familia',
  'indeciso',
]

export const CENARIO_ROTULO = {
  'emprego-sem-area': 'Procura emprego, sem área',
  'emprego-com-area': 'Procura emprego, com área',
  'com-proposta': 'Contrato ou proposta',
  remoto: 'Trabalho a distância',
  independente: 'Serviços por conta própria',
  negocio: 'Abrir ou desenvolver um negócio',
  estudo: 'Estudo ou pesquisa',
  rendimentos: 'Aposentadoria ou rendimentos',
  familia: 'Acompanhar ou reunir familiar',
  indeciso: 'Ainda decidindo',
}

const SUSTAIN_PARA_CENARIO = {
  contrato: 'com-proposta',
  remoto: 'remoto',
  independente: 'independente',
  empreender: 'negocio',
  estudo: 'estudo',
  rendimentos: 'rendimentos',
  familia: 'familia',
  outro: 'indeciso',
  indeciso: 'indeciso',
}

function sustainId(value) {
  if (value === 'indeciso') return 'outro'
  return value || ''
}

/** Cenário a partir das respostas salvas. Sem sustain, cai em indeciso. */
export function cenarioDeTrabalho(answers = {}) {
  const sustain = sustainId(answers?.sustain)
  if (!sustain) {
    if (answers?.goal === 'estudo') return 'estudo'
    return 'indeciso'
  }
  if (sustain === 'emprego') {
    if (answers.jobKnown === 'sim') return 'emprego-com-area'
    if (answers.jobKnown === 'nao') return 'emprego-sem-area'
    return String(answers.job || '').trim() ? 'emprego-com-area' : 'emprego-sem-area'
  }
  return SUSTAIN_PARA_CENARIO[sustain] || 'indeciso'
}

/** Respostas que gravam o cenário, sem criar pergunta nova. */
export function respostasDoCenario(cenarioId) {
  if (cenarioId === 'emprego-sem-area') return { sustain: 'emprego', jobKnown: 'nao' }
  if (cenarioId === 'emprego-com-area') return { sustain: 'emprego', jobKnown: 'sim' }
  if (cenarioId === 'com-proposta') return { sustain: 'contrato' }
  if (cenarioId === 'remoto') return { sustain: 'remoto' }
  if (cenarioId === 'independente') return { sustain: 'independente' }
  if (cenarioId === 'negocio') return { sustain: 'empreender' }
  if (cenarioId === 'estudo') return { sustain: 'estudo' }
  if (cenarioId === 'rendimentos') return { sustain: 'rendimentos' }
  if (cenarioId === 'familia') return { sustain: 'familia' }
  return { sustain: 'outro' }
}

export function aplicarCenario(answers = {}, cenarioId) {
  const patch = respostasDoCenario(cenarioId)
  const next = { ...answers, sustain: patch.sustain }
  if (patch.sustain === 'emprego') next.jobKnown = patch.jobKnown
  else delete next.jobKnown
  return next
}

export function rotuloDoCenario(cenarioId) {
  return CENARIO_ROTULO[cenarioId] || CENARIO_ROTULO.indeciso
}

export function cenarioDeEmprego(cenarioId) {
  return cenarioId === 'emprego-sem-area' || cenarioId === 'emprego-com-area'
}

/** Cards do cenário indeciso. Ver o caminho não muda o plano. */
export const CAMINHOS_INDECISO = [
  { id: 'emprego-sem-area', rotulo: 'Quero um emprego' },
  { id: 'com-proposta', rotulo: 'Tenho uma proposta' },
  { id: 'remoto', rotulo: 'Trabalho a distância' },
  { id: 'independente', rotulo: 'Trabalho por conta própria' },
  { id: 'negocio', rotulo: 'Quero abrir um negócio' },
]
