import { parametro } from './parametros'

/**
 * Opções de sustento — chave de formulário estável: `sustain`.
 * IDs antigos preservados quando possível (emprego, remoto, empreender).
 */
export const SUSTAIN_OPTIONS = [
  {
    id: 'emprego',
    label: 'Quero encontrar emprego e ainda não tenho proposta',
    categoriaIndicativa: 'busca',
    cartao: 'd1_busca',
  },
  {
    id: 'contrato',
    label: 'Tenho contrato ou proposta de uma empresa em Portugal',
    categoriaIndicativa: 'D1',
    cartao: 'd1',
  },
  {
    id: 'remoto',
    label: 'Vou trabalhar a distância para fora de Portugal',
    categoriaIndicativa: 'D8',
    cartao: 'd8',
  },
  {
    id: 'independente',
    label: 'Vou prestar serviços por conta própria em Portugal',
    categoriaIndicativa: 'D2',
    cartao: 'd2_servicos',
  },
  {
    id: 'empreender',
    label: 'Quero abrir ou desenvolver um negócio',
    categoriaIndicativa: 'D2',
    cartao: 'd2_empreender',
  },
  {
    id: 'estudo',
    label: 'Vou estudar ou fazer pesquisa',
    categoriaIndicativa: 'D4',
    cartao: 'd4',
  },
  {
    id: 'rendimentos',
    label: 'Vou viver de aposentadoria ou rendimentos próprios',
    categoriaIndicativa: 'D7',
    cartao: 'd7',
  },
  {
    id: 'familia',
    label: 'Vou acompanhar ou me reunir com um familiar',
    categoriaIndicativa: 'familia',
    cartao: 'familia',
  },
  {
    id: 'outro',
    label: 'Outro motivo ou ainda estou decidindo',
    categoriaIndicativa: 'explorar',
    cartao: 'decidindo',
  },
]

/** Migração idempotente de respostas antigas. */
export function migrateSustainId(value) {
  if (value === 'indeciso') return 'outro'
  return value
}

export const ESTADOS_PEDIDO = [
  'explorando',
  'preparando',
  'conferir_categoria',
  'protocolado',
  'aguardando_complemento',
  'deferido',
  'visto_em_maos',
  'indeferido',
]

export function buscaEmpregoAjuda() {
  const fim = parametro('fimProcuraAnterior')
  const procura = parametro('procuraQualificada')
  return {
    texto: `Você pode começar a procurar vagas ainda no Brasil. Desde ${fim?.label || '23/10/2025'}, os centros no Brasil deixaram de aceitar pedidos do antigo visto de procura de trabalho. A lei prevê uma modalidade qualificada, mas não confirmamos abertura de pedidos no Brasil. Vamos organizar sua busca e conferir a documentação quando uma empresa responder.`,
    acoes: [
      { id: 'montar-busca', label: 'Montar minha busca' },
      { id: 'comparar-rotas', label: 'Comparar outras rotas' },
    ],
    procuraQualificadaStatus: procura?.status || 'abertura_nao_confirmada',
    fontes: ['L', 'L57', 'V', 'H'],
    atualizadoEm: fim?.atualizadoEm || '2026-12-18',
  }
}

export function documentosComunsTexto() {
  return 'Abra a lista da sua categoria e confira a versão antes de emitir documentos. Separe formulário nacional preenchido e assinado, duas fotos 3×4 recentes, passaporte e cópia da página de identificação. Confira a validade exigida na sua lista, em geral pelo menos três meses além da estada prevista. Veja se precisa de seguro com assistência e repatriamento ou se a lista aceita CDAM/PB4 válido até o fim do visto. Confira antecedentes apostilados, meios de subsistência e as provas específicas abaixo. Verifique moradia, autorizações de menores e documentos de outros países conforme seu caso.'
}

export function canalEntregaTexto() {
  return 'No Brasil, a VFS recebe seu pedido presencialmente e o encaminha à autoridade consular portuguesa, que decide. Você pode escolher o centro mais conveniente. Confira o procedimento da sua categoria antes de se deslocar.'
}

export function prazoDecisaoTexto(paramPrazo) {
  const dias = paramPrazo?.valor ?? 60
  return `O prazo legal geral de decisão de um visto de residência é de ${dias} dias, salvo regra específica. A espera por atendimento, documentos adicionais e devolução do passaporte pode mudar sua data.`
}
