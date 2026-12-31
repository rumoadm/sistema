const MENSAGEM =
  'Olá! Moro no Brasil e tenho interesse na vaga de [vaga]. Vocês contratam quem ainda está no Brasil? O pedido do visto de trabalho começa pela empresa, na Embaixada de Portugal em Brasília.'

const CAMINHO_CURTO = {
  'emprego-sem-area': 'procurar emprego',
  'emprego-com-area': 'procurar emprego na sua área',
  'com-proposta': 'contrato ou proposta',
  remoto: 'trabalho a distância',
  independente: 'conta própria',
  negocio: 'abrir um negócio',
  estudo: 'estudo',
  rendimentos: 'rendimentos',
  familia: 'família',
  indeciso: 'ainda decidindo',
}

const ITENS_AJUDA = {
  'Adapte o currículo': [
    'Use 1 a 2 páginas',
    'Troque os termos pelos de Portugal',
    'Diga que mora no Brasil e quando pode mudar',
  ],
  'Valide a ideia': ['Converse com possíveis clientes', 'Compare 3 concorrentes e preços', 'Veja se precisa de licença'],
  'Faça o plano de negócios': ['O que vai vender e para quem', 'Quanto custa começar', 'Quanto espera faturar'],
}

const AVISO_VIAGEM = 'Não viaje para procurar emprego: esse visto ainda não pode ser pedido.'

function texto(value) {
  return String(value || '').trim()
}

function lista(value) {
  return Array.isArray(value) ? value : []
}

function capitalizar(nome) {
  const valor = texto(nome)
  if (!valor) return ''
  return valor.charAt(0).toLocaleUpperCase('pt-BR') + valor.slice(1)
}

function fato(item) {
  if (!item) return null
  return {
    rotulo: texto(item.nome),
    valor: texto(item.valor) || texto(item.nome),
    apoio: texto(item.apoio),
    detalhe: texto(item.detalhe),
  }
}

function custosDe(conteudo, nomes) {
  const custos = lista(conteudo?.custos)
  if (!nomes) return custos.map(fato).filter(Boolean)
  return custos.filter((item) => nomes.includes(item.nome)).map(fato).filter(Boolean)
}

function custosFora(conteudo, nomes) {
  return lista(conteudo?.custos)
    .filter((item) => !nomes.includes(item.nome))
    .map(fato)
    .filter(Boolean)
}

const CUSTOS_VISTO = ['Taxa do visto', 'Decisão']

function alertaDeViagem(item) {
  return texto(item).includes('Não viaje') || texto(item).includes('procurar emprego ainda não pode')
}

function passoBase(passo, index, total) {
  return {
    id: `${index}-${passo.titulo}`,
    titulo: passo.titulo,
    apoio: texto(passo.texto),
    detalhe: texto(passo.detalhe),
    link: texto(passo.link),
    linkRotulo: texto(passo.linkRotulo) || (texto(passo.link) ? 'Abrir' : ''),
    acao: index === total - 1 ? 'Concluir' : 'Já fiz',
    tipo: 'conteudo',
    fatos: [],
    alertas: [],
    sites: [],
    visto: null,
    custos: [],
    itens: ITENS_AJUDA[passo.titulo] || [],
    comoFazer: lista(passo.comoFazer).map(texto).filter(Boolean),
    prontoQuando: texto(passo.prontoQuando),
    pedidos: lista(passo.pedidos)
      .map((pedido) => ({ titulo: texto(pedido.titulo), texto: texto(pedido.texto) }))
      .filter((pedido) => pedido.titulo && pedido.texto),
    resumo: 'Feito',
  }
}

function comVisto(passo, conteudo, custos) {
  return {
    ...passo,
    visto: conteudo?.visto || null,
    custos: custos || custosDe(conteudo, CUSTOS_VISTO),
  }
}

export function caminhoCurto(cenario) {
  return CAMINHO_CURTO[cenario] || CAMINHO_CURTO.indeciso
}

export function lerVaga(bruto) {
  if (bruto && typeof bruto === 'object') {
    return {
      nome: capitalizar(bruto.nome || bruto.vaga),
      brasil: texto(bruto.brasil),
    }
  }
  const valor = texto(bruto)
  const match = valor.match(/^(.*?)\s*\((.+)\)\s*$/)
  if (match) {
    return { nome: capitalizar(match[1]), brasil: texto(match[2]) }
  }
  return { nome: capitalizar(valor), brasil: '' }
}

export function nomeDaVaga(vaga) {
  return lerVaga(vaga).nome
}

export function mensagemDaVaga(vaga) {
  const nome = nomeDaVaga(vaga)
  if (!nome) return ''
  return MENSAGEM.replace('[vaga]', nome)
}

export function vagasDosSetores(setores, escolhidos) {
  const nomes = new Set(escolhidos || [])
  return lista(setores)
    .filter((setor) => nomes.has(setor.nome))
    .flatMap((setor) => {
      const itens = Array.isArray(setor.vagas)
        ? setor.vagas
        : texto(setor.vagas)
            .split(',')
            .map((vaga) => vaga.trim())
            .filter(Boolean)
      return itens
        .map((vaga) => {
          const lida = lerVaga(vaga)
          if (!lida.nome) return null
          return { ...lida, vaga: lida.nome, setor: setor.nome }
        })
        .filter(Boolean)
    })
}

export function avisoDeViagem() {
  return AVISO_VIAGEM
}

export function montarRoteiro(cenario, conteudo = {}) {
  const passosBase = lista(conteudo.passos)
  const atencao = lista(conteudo.atencao)
  const sites = lista(conteudo.ondeProcurar)

  if (cenario === 'emprego-sem-area') {
    return {
      passos: [
        {
          id: 'setores',
          titulo: 'Escolha até 2 setores',
          apoio: 'Prefira onde você já tem alguma experiência.',
          tipo: 'setores',
          acao: 'Continuar',
          setores: lista(conteudo.setores),
          fatos: [],
          alertas: [],
          sites: [],
          custos: [],
          itens: [],
          resumo: '',
        },
        {
          id: 'vagas',
          titulo: 'Copie o nome das vagas',
          apoio: 'Em Portugal, elas têm outros nomes. Use estes na busca.',
          tipo: 'vagas',
          acao: 'Já copiei',
          fatos: [],
          alertas: [],
          sites: [],
          custos: [],
          itens: [],
          resumo: '',
        },
        {
          id: 'sites',
          titulo: 'Procure nestes sites',
          apoio: '',
          tipo: 'sites',
          acao: 'Já encontrei vagas',
          sites,
          fatos: [],
          alertas: [],
          custos: [],
          itens: [],
          resumo: 'Vagas encontradas',
        },
        {
          id: 'mensagem',
          titulo: 'Envie esta mensagem para a empresa',
          apoio: '',
          tipo: 'mensagem',
          acao: 'Concluir',
          fatos: [],
          alertas: atencao.filter((item) => item.includes('Nunca pague')),
          sites: [],
          custos: [],
          itens: [],
          resumo: 'Mensagem pronta',
        },
      ],
      avisoAntes: AVISO_VIAGEM,
      depois: {
        titulo: 'Recebeu uma proposta? Veja o visto',
        visto: conteudo.visto || null,
        custos: custosDe(conteudo, CUSTOS_VISTO),
      },
      bomSaber: {
        fatos: custosFora(conteudo, CUSTOS_VISTO),
        alertas: atencao.filter((item) => !item.includes('Nunca pague') && !alertaDeViagem(item)),
        sites: [],
        notas: [],
      },
    }
  }

  if (cenario === 'emprego-com-area') {
    const iniciais = passosBase.filter((passo) => passo.titulo !== 'Pergunte sobre o visto')
    const passos = iniciais.map((passo, index) => ({
      ...passoBase(passo, index, iniciais.length + 2),
      acao: 'Já fiz',
    }))
    passos.push({
      id: 'sites',
      titulo: 'Procure nestes sites',
      apoio: '',
      tipo: 'sites',
      acao: 'Já encontrei vagas',
      sites,
      fatos: [],
      alertas: [],
      custos: [],
      itens: [],
      resumo: 'Vagas encontradas',
    })
    passos.push({
      id: 'mensagem',
      titulo: 'Envie esta mensagem para a empresa',
      apoio: '',
      tipo: 'mensagem',
      acao: 'Concluir',
      fatos: [],
      alertas: atencao.filter((item) => item.includes('Nunca pague')),
      sites: [],
      custos: [],
      itens: [],
      resumo: 'Mensagem pronta',
    })
    return {
      passos,
      avisoAntes: AVISO_VIAGEM,
      depois: {
        titulo: 'Recebeu uma proposta? Veja o visto',
        visto: conteudo.visto || null,
        custos: custosDe(conteudo, CUSTOS_VISTO),
      },
      bomSaber: {
        fatos: [],
        alertas: atencao.filter((item) => !item.includes('Nunca pague') && !alertaDeViagem(item)),
        sites: [],
        notas: passosBase
          .filter((passo) => passo.titulo === 'Pergunte sobre o visto')
          .map((passo) => passo.texto)
          .filter(Boolean),
      },
    }
  }

  const passos = passosBase.map((passo, index) => passoBase(passo, index, passosBase.length))

  if (cenario === 'com-proposta') {
    if (passos[0]) {
      passos[0].fatos = custosDe(conteudo, ['Salário mínimo em 2027'])
      passos[0].alertas = atencao.filter((item) => item.includes('Não peça demissão') || item.includes('Nunca pague'))
    }
    const pedido = passos.find((passo) => passo.titulo.includes('Embaixada')) || passos[1]
    if (pedido) Object.assign(pedido, comVisto(pedido, conteudo, custosDe(conteudo, CUSTOS_VISTO)))
    if (passos[1]) passos[1].alertas = [...(passos[1].alertas || []), ...atencao.filter((item) => item.includes('não garante'))]
    return fechar(passos, conteudo, {
      fatos: custosFora(conteudo, ['Salário mínimo em 2027', ...CUSTOS_VISTO]),
      alertas: atencao.filter(
        (item) => !item.includes('Não peça demissão') && !item.includes('não garante') && !item.includes('Nunca pague'),
      ),
    })
  }

  if (cenario === 'remoto') {
    if (passos[0]) {
      passos[0].fatos = custosDe(conteudo, ['Renda mínima em 2027'])
      passos[0].alertas = atencao.filter((item) => item.includes('não serve'))
    }
    if (passos[2]) Object.assign(passos[2], comVisto(passos[2], conteudo, custosDe(conteudo, CUSTOS_VISTO)))
    if (passos[3]) passos[3].alertas = atencao.filter((item) => item.includes('Segurança Social'))
    return fechar(passos, conteudo, {
      fatos: custosFora(conteudo, ['Renda mínima em 2027', ...CUSTOS_VISTO]),
      alertas: [],
    })
  }

  if (cenario === 'independente') {
    const pedido = passos.find((passo) => passo.titulo === 'Peça o visto')
    if (pedido) Object.assign(pedido, comVisto(pedido, conteudo, custosDe(conteudo, CUSTOS_VISTO)))
    const abrir = passos.find((passo) => passo.titulo.includes('Finanças'))
    if (abrir) {
      abrir.fatos = custosFora(conteudo, CUSTOS_VISTO)
      abrir.alertas = atencao
    }
    return fechar(passos, conteudo, { fatos: [], alertas: [] })
  }

  if (cenario === 'negocio') {
    passos.forEach((passo, index) => {
      const base = passosBase[index] || {}
      passo.acao = 'Já fiz'
      passo.itens = []
      if (base.custosNomes) passo.fatos = custosDe(conteudo, base.custosNomes)
      if (base.aviso) passo.alertas = [texto(base.aviso)]
      if (base.mostrarVisto) {
        Object.assign(passo, comVisto(passo, conteudo, custosDe(conteudo, CUSTOS_VISTO)))
        passo.alertas = [...(passo.alertas || []), ...atencao]
      }
    })
    return fechar(passos, conteudo, { fatos: [], alertas: [] })
  }

  if (cenario === 'estudo') {
    if (passos[0]) Object.assign(passos[0], comVisto(passos[0], conteudo, custosDe(conteudo, CUSTOS_VISTO)))
    if (passos[2]) {
      passos[2].sites = sites
      passos[2].tipo = sites.length ? 'sites-apoio' : 'conteudo'
      passos[2].alertas = atencao
    }
    return fechar(passos, conteudo, { fatos: [], alertas: [] })
  }

  if (cenario === 'rendimentos') {
    if (passos[0]) {
      passos[0].fatos = custosFora(conteudo, CUSTOS_VISTO)
      passos[0].alertas = atencao
    }
    if (passos[1]) Object.assign(passos[1], comVisto(passos[1], conteudo, custosDe(conteudo, CUSTOS_VISTO)))
    return fechar(passos, conteudo, { fatos: [], alertas: [] })
  }

  if (cenario === 'familia') {
    if (passos[0]) Object.assign(passos[0], comVisto(passos[0], conteudo, custosDe(conteudo, CUSTOS_VISTO)))
    if (passos[1]) passos[1].alertas = atencao
    return fechar(passos, conteudo, { fatos: [], alertas: [] })
  }

  return fechar(passos, conteudo, {
    fatos: lista(conteudo.custos).map(fato).filter(Boolean),
    alertas: atencao,
    sites,
  })
}

function fechar(passos, conteudo, bomSaber) {
  return {
    passos,
    avisoAntes: '',
    depois: null,
    bomSaber: {
      fatos: bomSaber.fatos || [],
      alertas: bomSaber.alertas || [],
      sites: bomSaber.sites || [],
      notas: [],
      visto: conteudo?.visto && !passos.some((passo) => passo.visto) ? conteudo.visto : null,
    },
  }
}
