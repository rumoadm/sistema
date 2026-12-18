/**
 * Curadoria de vídeos opcionais por tarefa — 18/12/2026.
 * status: ativo | candidato | indisponivel | proprio-pendente
 * Ver o vídeo nunca conclui a tarefa. Player só após toque.
 */

export const TASK_VIDEOS = {
  certidaoSegundaVia: {
    id: 'certidaoSegundaVia',
    tarefa: 'certidao',
    condicao: 'nao-encontrei',
    titulo: 'Pedidos de certidão no site oficial RegistroCivil.org.br',
    canal: 'ON RCPN',
    url: 'https://www.youtube.com/watch?v=KMrTK_tPSx0',
    embed: 'KMrTK_tPSx0',
    publicadoEm: '2025-08-12',
    fonte: 'YouTube · ON RCPN',
    atualizadoEm: '2026-12-18',
    revisaoIntegral: false,
    proximaRevisao: '2026-12-25',
    status: 'candidato',
    texto:
      'Veja como pedir outra cópia pelo site do Registro Civil. Antes de pagar, confira qual tipo foi pedido.',
    servico: {
      label: 'Abrir Registro Civil',
      url: 'https://www.registrocivil.org.br/',
    },
    alternativaTexto:
      'Se o vídeo não abrir, use o site do Registro Civil e confira o tipo de certidão pedido antes de pagar.',
  },
  passaporte2026: {
    id: 'passaporte2026',
    tarefa: 'passaporte',
    condicao: 'sempre',
    titulo: 'Como tirar ou renovar passaporte em 2026',
    canal: 'Viaja Brito',
    url: 'https://www.youtube.com/watch?v=GXMuj6SBwPo',
    embed: 'GXMuj6SBwPo',
    publicadoEm: null,
    fonte: 'YouTube · Viaja Brito',
    atualizadoEm: '2026-12-18',
    revisaoIntegral: false,
    proximaRevisao: '2026-12-25',
    status: 'ativo',
    texto: 'Veja como começar o pedido, pagar a taxa e marcar o atendimento.',
    servico: {
      label: 'Abrir o serviço da Polícia Federal',
      url: 'https://www.gov.br/pt-br/servicos/obter-passaporte-comum-para-brasileiro',
    },
    alternativaTexto:
      'Valores e prazos vêm do serviço oficial. Se o vídeo falhar, abra o gov.br e siga a lista escrita.',
    obs: 'Player já existia na tela; abertura externa a reconfirmar.',
  },
  antecedentesEmitirValidar: {
    id: 'antecedentesEmitirValidar',
    tarefa: 'antecedentes',
    condicao: 'sempre',
    titulo: 'Emitir e validar pela internet',
    tituloPublico: 'Como emitir e conferir sua certidão no site da Polícia Federal',
    canal: 'Tech world BR',
    url: 'https://www.youtube.com/watch?v=xrrxg1D30Fs',
    embed: 'xrrxg1D30Fs',
    publicadoEm: '2026-02-22',
    fonte: 'YouTube · Tech world BR',
    atualizadoEm: '2026-12-18',
    revisaoIntegral: false,
    proximaRevisao: '2026-12-25',
    status: 'candidato',
    texto:
      'Primeiro você gera a certidão. Depois confere, no próprio site da Polícia Federal, se ela é verdadeira.',
    servico: {
      label: 'Emitir ou validar na Polícia Federal',
      url: 'https://www.gov.br/pf/pt-br/assuntos/antecedentes-criminais',
    },
    alternativaTexto:
      'Use o site da Polícia Federal para emitir e conferir a certidão. Assistir a um vídeo não conclui a tarefa.',
  },
  apostilaHaia: {
    id: 'apostilaHaia',
    tarefa: 'apostila',
    condicao: 'quando-exigida',
    titulo: 'Apostila de Haia na prática',
    canal: 'Geovana Maia',
    url: 'https://www.youtube.com/watch?v=OdIu_uXm4MI',
    embed: 'OdIu_uXm4MI',
    publicadoEm: '2026-01-04',
    fonte: 'YouTube · Geovana Maia',
    atualizadoEm: '2026-12-18',
    revisaoIntegral: false,
    proximaRevisao: '2026-12-25',
    status: 'candidato',
    texto:
      'Entenda por que podem pedir uma confirmação da origem do documento e o que perguntar ao cartório.',
    servico: {
      label: 'Procurar cartório autorizado',
      url: 'https://www.cnj.jus.br/poder-judiciario/relacoes-internacionais/apostila-da-haia/cartorios-autorizados/',
    },
    alternativaTexto:
      'O vídeo pode citar contatos comerciais. Prefira o cartório autorizado na lista do CNJ. Vídeo próprio do Rumo ainda pendente.',
    compartilhadoEm: ['antecedentes', 'diploma', 'certidao'],
  },
  vagasIefp: {
    id: 'vagasIefp',
    tarefa: 'rota',
    condicao: 'emprego',
    titulo: 'Vagas em Portugal pelo IEFP Online',
    canal: 'Sou Ingrid Araújo',
    url: 'https://www.youtube.com/watch?v=Y1s_3jeg3bE',
    embed: 'Y1s_3jeg3bE',
    publicadoEm: '2026-06-29',
    fonte: 'YouTube · Sou Ingrid Araújo',
    atualizadoEm: '2026-12-18',
    revisaoIntegral: false,
    proximaRevisao: '2026-12-25',
    status: 'candidato',
    texto:
      'Aprenda a procurar anúncios de empresas interessadas em receber candidaturas de quem ainda mora fora de Portugal. IEFP é o serviço público português de emprego.',
    servico: {
      label: 'Procurar vagas internacionais',
      url: 'https://iefponline.iefp.pt/IEFP/ofertas/emprego/recrutamento-internacional/estados-terceiros.jsp',
    },
    alternativaTexto: 'O vídeo ajuda a navegar o site. A decisão sobre visto cabe às autoridades.',
  },
  vistoFormularioVfs: {
    id: 'vistoFormularioVfs',
    tarefa: 'consulado',
    condicao: 'preencher-formulario',
    titulo: 'Tutorial indicado pela VFS para preencher o formulário',
    canal: 'VFS Global (indicação oficial)',
    url: 'https://www.youtube.com/watch?v=bviKTh5crSY',
    embed: 'bviKTh5crSY',
    publicadoEm: null,
    fonte: 'VFS Brasil — long stay visa instructions',
    atualizadoEm: '2026-12-18',
    revisaoIntegral: false,
    proximaRevisao: '2026-12-25',
    status: 'candidato',
    texto: 'Abra o formulário e acompanhe o vídeo. Pause a cada campo que precisar conferir.',
    servico: {
      label: 'Abrir instruções da VFS Brasil',
      url: 'https://www.vfsglobal.com/portugal/brazil/longstay-visa.html',
    },
    alternativaTexto:
      'O YouTube não abriu diretamente na consulta. Use a página oficial da VFS. Não é tutorial de aprovação ou agendamento.',
  },
  rumoCertidaoApostila: {
    id: 'rumoCertidaoApostila',
    tarefa: 'certidao',
    condicao: 'proprio',
    titulo: 'Certidão, segunda via e apostila (Rumo)',
    canal: 'Rumo',
    url: '',
    embed: '',
    publicadoEm: null,
    fonte: 'Produção própria planejada',
    atualizadoEm: '2026-12-18',
    revisaoIntegral: false,
    proximaRevisao: null,
    status: 'proprio-pendente',
    texto:
      'Se eu pedir sua certidão de nascimento, o que você vai procurar? Veja o nome no alto da folha. Perdeu o papel? Segunda via é outra cópia oficial. Apostila confirma a origem para uso em outro país.',
    servico: null,
    alternativaTexto: 'Enquanto o vídeo próprio não existir, use a comparação escrita e o exemplo na ajuda.',
  },
  rumoPetPrazo: {
    id: 'rumoPetPrazo',
    tarefa: 'pet-prazo',
    condicao: 'proprio',
    titulo: 'Como conferir se o pet ainda pode viajar na data escolhida (Rumo)',
    canal: 'Rumo',
    url: '',
    embed: '',
    publicadoEm: null,
    fonte: 'Produção própria planejada',
    atualizadoEm: '2026-12-18',
    revisaoIntegral: false,
    proximaRevisao: null,
    status: 'proprio-pendente',
    texto:
      'A data do exame que importa é o dia em que o veterinário tirou o sangue. O resultado pode ter saído depois. Use a calculadora do plano do pet.',
    servico: null,
    alternativaTexto: 'Use a linha do tempo na seção Viagem com o pet.',
  },
  rumoPetPeso: {
    id: 'rumoPetPeso',
    tarefa: 'pet-aviao',
    condicao: 'proprio',
    titulo: 'O que pesar antes de reservar o voo (Rumo)',
    canal: 'Rumo',
    url: '',
    embed: '',
    publicadoEm: null,
    fonte: 'Produção própria planejada',
    atualizadoEm: '2026-12-18',
    revisaoIntegral: false,
    proximaRevisao: null,
    status: 'proprio-pendente',
    texto:
      'Quando a companhia pede o peso do conjunto, a caixa entra na conta. Anote os dois pesos e meça a caixa por fora.',
    servico: null,
    alternativaTexto: 'Use os campos de peso na ficha do pet.',
  },
}

export function taskVideoById(id) {
  return TASK_VIDEOS[id] || null
}

/**
 * Vídeos da tarefa principal (não inclui compartilhados — esses vão na FAQ).
 * status proprio-pendente sem URL fica de fora.
 */
export function videosForTask(taskId, { condicao, sustain } = {}) {
  return Object.values(TASK_VIDEOS).filter((video) => {
    if (video.tarefa !== taskId) return false
    if (video.status === 'proprio-pendente' && !video.url) return false
    if (video.status === 'indisponivel') return false
    if (video.status === 'candidato') return false
    if (video.condicao === 'nao-encontrei' && condicao !== 'nao-encontrei') return false
    if (video.condicao === 'emprego' && sustain !== 'emprego') return false
    if (video.condicao === 'preencher-formulario' && condicao !== 'preencher-formulario') return false
    if (video.condicao === 'proprio') return false
    if (video.condicao === 'quando-exigida') return false
    return true
  })
}

export function videoCatalogReport() {
  const rows = Object.values(TASK_VIDEOS)
  return {
    ativos: rows.filter((v) => v.status === 'ativo'),
    candidatos: rows.filter((v) => v.status === 'candidato'),
    proprioPendente: rows.filter((v) => v.status === 'proprio-pendente'),
    indisponiveis: rows.filter((v) => v.status === 'indisponivel'),
  }
}
