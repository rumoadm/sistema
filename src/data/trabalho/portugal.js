/** Valores de 2027. Atualize só aqui. */
export const VALORES_2027 = {
  ano: 2027,
  salarioMinimo: '€970',
  remotoRendaMinima: '€3.880',
  rendimentosTitular: '€970',
  rendimentosAdulto: '€485',
  rendimentosFilho: '€291',
}

const REVISADO = 'revisado'
const PENDENTE = 'pendente de confirmação oficial'
const DATA = '31/12/2026'
const LINK_VISTOS = 'https://vistos.mne.gov.pt/pt/vistos-nacionais/documentacao-instrutoria/residencia'
const LINK_D1 =
  'https://brasilia.embaixadaportugal.mne.gov.pt/pt/a-embaixada/noticias/vistos-de-trabalho-informa%C3%A7%C3%A3o'
const LINK_IEFP =
  'https://iefponline.iefp.pt/IEFP/ofertas/emprego/recrutamento-internacional/estados-terceiros.jsp'
const LINK_PROFISSAO =
  'https://www.dgert.gov.pt/lista-das-profissoes-regulamentadas-e-autoridades-competentes'
const LINK_DIPLOMA =
  'https://www2.gov.pt/servicos/pedir-o-reconhecimento-de-graus-academicos-e-diplomas-de-ensino-superior-estrangeiros'
const LINK_LICENCAS = 'https://www.gov.pt/guias/licencas-permissoes-e-autorizacoes-para-negocios'
const LINK_INICIAR_NEGOCIO = 'https://www.gov.pt/guias/iniciar-o-negocio'
const LINK_D2 = 'https://www.vfsglobal.com/portugal/Brazil/pdf/D2.pdf'

const NOTA_FONTES =
  'Informação geral, não é aconselhamento jurídico. As regras mudam: confirme antes de pedir o visto.'

const FONTES = [
  {
    nome: 'Embaixada de Portugal em Brasília',
    url: LINK_D1,
    dataConsulta: DATA,
  },
  {
    nome: 'Portal de Vistos do MNE',
    url: LINK_VISTOS,
    dataConsulta: DATA,
  },
  {
    nome: 'IEFP',
    url: LINK_IEFP,
    dataConsulta: DATA,
  },
  {
    nome: 'DGERT',
    url: LINK_PROFISSAO,
    dataConsulta: DATA,
  },
  {
    nome: 'gov.pt',
    url: LINK_DIPLOMA,
    dataConsulta: DATA,
  },
  { nome: 'DGES', dataConsulta: DATA },
  { nome: 'Banco de Portugal', dataConsulta: DATA },
]

const CUSTOS_VISTO = [
  {
    nome: 'Taxa do visto',
    valor: '€110',
    apoio: 'Não volta se for recusado',
    status: REVISADO,
  },
  {
    nome: 'Decisão',
    valor: 'até 60 dias',
    apoio: 'Sem contar a espera pelo agendamento',
    status: REVISADO,
  },
]

const ONDE_TODOS = [
  {
    nome: 'IEFP',
    paraQue: 'Vagas para não residentes. Aceita quem ainda mora fora.',
    url: LINK_IEFP,
    status: REVISADO,
  },
  {
    nome: 'Net-Empregos',
    paraQue: 'Vagas de todas as áreas',
    url: 'https://www.net-empregos.com',
    status: PENDENTE,
  },
  {
    nome: 'LinkedIn',
    paraQue: 'Vagas qualificadas',
    url: 'https://www.linkedin.com/jobs',
    status: PENDENTE,
  },
  {
    nome: 'Indeed Portugal',
    paraQue: 'Busca geral',
    url: 'https://pt.indeed.com',
    status: PENDENTE,
  },
  {
    nome: 'Sapo Emprego',
    paraQue: 'Busca geral',
    url: 'https://emprego.sapo.pt',
    status: PENDENTE,
  },
]

const ONDE_ESTUDO = [ONDE_TODOS[1], ONDE_TODOS[3], ONDE_TODOS[2]]

const VISTO_D1 = {
  nome: 'Visto de trabalho (D1)',
  exigencias: 'Contrato ou promessa.',
  detalhe:
    'Contrato de trabalho: como a carteira assinada. Também vale promessa de contrato ou interesse formal da empresa. No Brasil, a empresa inicia o pedido na Embaixada.',
  link: LINK_D1,
  status: REVISADO,
}

const PERGUNTA = {
  titulo: 'Pergunte sobre o visto',
  texto: 'Vocês contratam quem está no Brasil e iniciam o pedido na Embaixada?',
  status: PENDENTE,
}

const PROFISSAO = {
  titulo: 'Veja se sua profissão exige registro',
  texto: 'Algumas pedem diploma reconhecido ou registro na ordem.',
  link: LINK_PROFISSAO,
  status: PENDENTE,
}

const ATENCAO_EMPREGO = [
  'O visto para ir procurar emprego ainda não pode ser pedido. Consiga a proposta antes de viajar.',
  'Nunca pague por uma vaga nem para receber um contrato.',
]

const SETORES = [
  { nome: 'Limpeza e apoio', percentual: '20%', vagas: 'Auxiliar de limpeza, Vigilante, Jardineiro' },
  {
    nome: 'Hotéis e restaurantes',
    percentual: '18%',
    vagas: 'Empregado de mesa (garçom), Ajudante de cozinha, Rececionista',
  },
  { nome: 'Agricultura e pesca', percentual: '15%', vagas: 'Trabalhador agrícola, Operador de estufa' },
  { nome: 'Construção', percentual: '14%', vagas: 'Servente, Pedreiro, Pintor' },
  { nome: 'Comércio', percentual: '10%', vagas: 'Operador de loja, Operador de caixa, Repositor' },
  { nome: 'Indústria', percentual: '7%', vagas: 'Operador de produção, Operador de armazém' },
]

function cenario(dados) {
  return {
    titulo: dados.titulo || '',
    resumo: dados.resumo || '',
    passos: dados.passos || [],
    visto: dados.visto || null,
    ondeProcurar: dados.ondeProcurar || [],
    custos: dados.custos || [],
    atencao: dados.atencao || [],
    setores: dados.setores,
    perfil: dados.perfil || null,
    ia: dados.ia || null,
    fim: dados.fim || null,
    tarefas: dados.tarefas || [],
    fontes: dados.fontes || FONTES,
    fonteNota: NOTA_FONTES,
    fonteData: DATA,
    status: {
      titulo: PENDENTE,
      resumo: PENDENTE,
      passos: PENDENTE,
      visto: dados.visto?.status || PENDENTE,
      ondeProcurar: dados.ondeProcurar?.length ? PENDENTE : PENDENTE,
      custos: dados.custos?.length && dados.custos.every((item) => item.status === REVISADO) ? REVISADO : PENDENTE,
      atencao: PENDENTE,
      fontes: PENDENTE,
      ...(dados.setores ? { setores: REVISADO } : {}),
    },
  }
}

/** Conteúdo de /trabalho para Portugal. */
export const trabalhoPortugal = {
  pais: 'PT',
  valores2027: VALORES_2027,
  cenarios: {
    'emprego-sem-area': cenario({
      titulo: 'Descubra onde há trabalho para você',
      resumo: 'Comece pelos setores que mais contratam imigrantes.',
      passos: [
        {
          titulo: 'Escolha 2 setores',
          texto: 'Prefira onde você já tem alguma experiência.',
          status: PENDENTE,
        },
        {
          titulo: 'Busque com o nome certo',
          texto: 'Use os nomes das vagas em Portugal.',
          status: PENDENTE,
        },
        {
          titulo: 'Comece pelo IEFP',
          texto: 'Serviço público de emprego. Aceita quem mora fora.',
          status: PENDENTE,
        },
        PERGUNTA,
      ],
      visto: VISTO_D1,
      setores: SETORES,
      ondeProcurar: ONDE_TODOS,
      custos: CUSTOS_VISTO,
      atencao: ATENCAO_EMPREGO,
      fontes: [FONTES[0], FONTES[1], FONTES[2]],
    }),
    'emprego-com-area': cenario({
      titulo: 'Encontre trabalho na sua área',
      resumo: 'Veja se a profissão exige registro e busque quem contrata de fora.',
      passos: [
        PROFISSAO,
        {
          titulo: 'Reconheça o diploma, se precisar',
          texto: 'O prazo legal vai de 30 a 90 dias após a entrega completa.',
          link: LINK_DIPLOMA,
          status: PENDENTE,
        },
        {
          titulo: 'Adapte o currículo',
          texto: '1 a 2 páginas, com resultados e termos usados em Portugal.',
          status: PENDENTE,
        },
        PERGUNTA,
      ],
      visto: VISTO_D1,
      ondeProcurar: [
        {
          ...ONDE_TODOS[0],
          paraQue: 'Serviço público de emprego. Aceita quem ainda mora fora.',
        },
        ONDE_TODOS[2],
        ONDE_TODOS[1],
        ONDE_TODOS[3],
        ONDE_TODOS[4],
      ],
      custos: CUSTOS_VISTO,
      atencao: ATENCAO_EMPREGO,
      fontes: [FONTES[0], FONTES[1], FONTES[2], FONTES[3], FONTES[4]],
    }),
    'com-proposta': cenario({
      titulo: 'Você já tem a proposta. E agora?',
      resumo: 'A empresa inicia o pedido do visto. Você prepara os documentos.',
      passos: [
        {
          titulo: 'Confira a empresa e a proposta',
          texto: 'Contrato de trabalho: como a carteira assinada. Nunca pague por ele.',
          detalhe: 'Confira função, salário, horário, local e duração.',
          status: PENDENTE,
        },
        {
          titulo: 'Peça que a empresa fale com a Embaixada',
          texto: 'Pedido enviado pelo trabalhador não é aceito.',
          status: PENDENTE,
        },
        {
          titulo: 'Combine o alojamento',
          texto: 'A empresa precisa comprovar onde você vai morar.',
          status: PENDENTE,
        },
        {
          titulo: 'Separe seus documentos',
          texto: 'Passaporte, antecedentes com apostila e prova de que pode se manter.',
          status: PENDENTE,
        },
        {
          titulo: 'Vá à VFS na data marcada',
          texto: 'A VFS recebe os pedidos de visto. Leve o e-mail impresso.',
          detalhe:
            'VFS: empresa que recebe os pedidos de visto. Leve impresso o e-mail de confirmação.',
          status: PENDENTE,
        },
      ],
      visto: {
        ...VISTO_D1,
        exigencias: 'Promessa de contrato ou interesse formal da empresa.',
        detalhe:
          'Vale contrato, promessa de contrato ou interesse formal da empresa. No Brasil, a empresa inicia o pedido na Embaixada.',
      },
      custos: [
        {
          nome: 'Salário mínimo em 2027',
          valor: VALORES_2027.salarioMinimo,
          apoio: 'Bruto, por mês',
          status: PENDENTE,
        },
        ...CUSTOS_VISTO,
      ],
      atencao: ['Ter contrato não garante o visto.', 'Não peça demissão antes da aprovação.'],
      fontes: [FONTES[0], FONTES[1]],
    }),
    remoto: cenario({
      titulo: 'Trabalhe de Portugal para fora',
      resumo: 'Para quem tem empresa ou clientes fora de Portugal.',
      passos: [
        {
          titulo: 'Confirme a renda',
          texto: 'Vale a média dos últimos 3 meses.',
          status: PENDENTE,
        },
        {
          titulo: 'Fale com a empresa',
          texto: 'Confirme se ela aceita você morando em Portugal.',
          status: PENDENTE,
        },
        {
          titulo: 'Junte as provas',
          texto: 'Contrato de trabalho ou de prestação de serviços com empresa ou cliente de fora de Portugal.',
          detalhe: 'Junte também rendimentos e residência fiscal.',
          status: PENDENTE,
        },
        {
          titulo: 'Planeje os impostos',
          texto: 'Acima de 183 dias, em regra, você declara em Portugal.',
          status: PENDENTE,
        },
      ],
      visto: {
        nome: 'Visto de trabalho remoto (D8)',
        exigencias: 'Contrato de fora de Portugal e renda mínima.',
        link: LINK_VISTOS,
        status: PENDENTE,
      },
      custos: [
        {
          nome: 'Renda mínima em 2027',
          valor: VALORES_2027.remotoRendaMinima,
          apoio: 'Por mês',
          status: PENDENTE,
        },
        ...CUSTOS_VISTO,
      ],
      atencao: [
        'Cliente ou empresa em Portugal não serve para este visto.',
        'Quem trabalha em Portugal contribui, em regra, para a Segurança Social, o INSS de lá.',
      ],
      fontes: [FONTES[1], FONTES[6]],
    }),
    independente: cenario({
      titulo: 'Trabalhe por conta própria',
      resumo: 'Em Portugal, o autônomo emite recibos verdes, como a nota fiscal.',
      passos: [
        PROFISSAO,
        {
          titulo: 'Consiga um cliente',
          texto: 'Contrato de prestação de serviços ou proposta escrita de um cliente. Não é carteira assinada.',
          status: PENDENTE,
        },
        {
          titulo: 'Peça o visto',
          texto: 'Junte a proposta e a prova de que pode se manter.',
          status: PENDENTE,
        },
        {
          titulo: 'Abra atividade nas Finanças',
          texto: 'A Receita Federal de lá. É gratuito e vem antes do recibo.',
          detalhe:
            'Finanças: a Receita Federal de lá. Abrir atividade é gratuito e vem antes do primeiro recibo verde.',
          status: PENDENTE,
        },
      ],
      visto: {
        nome: 'Visto para autônomo (D2)',
        exigencias: 'Contrato ou proposta escrita de prestação de serviços.',
        link: LINK_VISTOS,
        status: PENDENTE,
      },
      custos: [
        { nome: 'Abrir atividade', valor: '€0', apoio: '', status: PENDENTE },
        {
          nome: 'IVA',
          valor: 'Isento',
          apoio: 'Imposto sobre vendas e serviços, até €15.000 por ano.',
          status: PENDENTE,
        },
        {
          nome: 'Segurança Social',
          valor: '€0',
          apoio: 'O INSS de lá. Nos primeiros 12 meses, na primeira abertura.',
          status: PENDENTE,
        },
        {
          nome: 'Depois',
          valor: '21,4%',
          apoio: 'Sobre 70% do que você fatura em serviços.',
          status: PENDENTE,
        },
        ...CUSTOS_VISTO,
      ],
      atencao: ['Horário fixo e equipamento da empresa são sinais de emprego. Nesse caso, peça contrato.'],
      fontes: [FONTES[1], FONTES[3]],
    }),
    negocio: cenario({
      titulo: 'Abra seu negócio em Portugal',
      resumo: 'Mostre o projeto e o dinheiro para realizá-lo.',
      perfil: {
        titulo: 'Conte seu negócio',
        salvar: 'Salvar',
        editar: 'Editar',
        campos: [
          { id: 'negocio', rotulo: 'O que você quer vender?', exemplo: 'marmitas saudáveis', obrigatorio: true },
          { id: 'publico', rotulo: 'Para quem?', exemplo: 'quem trabalha em escritório', obrigatorio: true },
          { id: 'cidade', rotulo: 'Em qual cidade?', exemplo: 'Braga', obrigatorio: true },
          { id: 'investimento', rotulo: 'Quanto pode investir?', exemplo: 'em euro, opcional', obrigatorio: false },
        ],
      },
      ia: {
        titulo: 'Use a IA',
        ver: 'Ver pedido completo',
        ocultar: 'Ocultar pedido',
        copiar: 'Copiar pedido',
        copiado: 'Copiado',
        cole: 'Cole no ChatGPT, Claude, Gemini ou outra IA.',
        aviso:
          'A IA pode errar. Confirme leis, licenças e valores nos sites oficiais. Não envie documentos, senhas ou dados bancários.',
        valorADefinir: 'valor a definir',
        falta: 'Preencha para montar o pedido.',
      },
      fim: {
        titulo: 'Seu projeto está pronto para revisão',
        acao: 'Adicionar tarefas ao meu quadro',
        feito: 'Tarefas adicionadas ao seu quadro',
        jaEstavam: 'Essas tarefas já estão no seu quadro',
      },
      tarefas: [
        'Converse com 10 possíveis clientes que moram em Portugal',
        'Compare 5 concorrentes: preço, avaliações e reclamações',
        'Tente uma venda pequena ou uma lista de interessados',
        'Veja quais licenças a atividade pede',
        'Resuma o negócio em uma página',
        'Liste o custo para abrir e o custo de cada mês',
        'Calcule quantas vendas pagam as contas',
        'Faça 3 cenários: ruim, provável e bom',
        'Separe o dinheiro do negócio do dinheiro para viver',
        'Escolha: provar investimento já feito ou dinheiro disponível em Portugal',
        'Junte extratos bancários dos últimos 3 meses',
        'Peça orçamento a um contador (lá, contabilista)',
        'Baixe a lista atual de documentos do visto D2',
        'Descreva claramente o que vai abrir e onde vai investir',
        'Confira se plano, extratos e formulário mostram os mesmos valores',
        'Deixe os antecedentes criminais por último: valem 30 dias',
      ],
      passos: [
        {
          titulo: 'Valide a ideia',
          texto: 'Descubra se alguém pagaria por isso antes de gastar.',
          comoFazer: [
            'Converse com 10 possíveis clientes que moram em Portugal',
            'Compare 5 concorrentes: preço, avaliações e reclamações',
            'Tente uma venda pequena ou uma lista de interessados',
            'Veja quais licenças a atividade pede',
          ],
          prontoQuando: 'Você sabe quem compra, quanto paga e por que escolheria você.',
          link: LINK_LICENCAS,
          linkRotulo: 'Licenças por atividade',
          pedidos: [
            {
              titulo: 'Teste minha ideia',
              texto:
                'Quero abrir este negócio em Portugal: {negocio}, para {publico}, em {cidade}. Aja como um consultor sincero. Liste os 5 maiores riscos, o que eu preciso descobrir antes de investir e como testar cada ponto gastando pouco. Não me elogie. Separe o que é fato do que é suposição.',
            },
            {
              titulo: 'Prepare minhas entrevistas',
              texto:
                'Vou conversar com possíveis clientes de {negocio} em {cidade}. Crie 8 perguntas curtas sobre o que eles já fazem e já pagam hoje, sem induzir a resposta. Use português de Portugal. Depois, vou colar as respostas para você apontar o que se repete e o que contraria a minha ideia.',
            },
            {
              titulo: 'Compare concorrentes',
              texto:
                'Vou colar nomes, preços e avaliações de concorrentes de {negocio} em {cidade}. Monte uma tabela com preço, pontos fortes, reclamações e o que falta no mercado. Use só o que eu colar e não invente dados.',
            },
          ],
          status: PENDENTE,
        },
        {
          titulo: 'Faça o plano de negócios',
          texto: 'Mostra que o projeto para em pé. Também ajuda no visto.',
          comoFazer: [
            'Resuma o negócio em uma página',
            'Liste o custo para abrir e o custo de cada mês',
            'Calcule quantas vendas pagam as contas',
            'Faça 3 cenários: ruim, provável e bom',
          ],
          prontoQuando: 'Outra pessoa lê e entende o que você vende, quanto custa e quando dá lucro.',
          link: LINK_INICIAR_NEGOCIO,
          linkRotulo: 'Guia oficial para iniciar o negócio',
          pedidos: [
            {
              titulo: 'Monte meu plano',
              texto:
                'Me ajude a escrever o plano de negócios de {negocio}, para {publico}, em {cidade}, com investimento de {investimento}. Faça uma pergunta por vez. Quando tiver as respostas, escreva: resumo, mercado, concorrentes, operação, equipe, custos, vendas previstas e riscos. Marque com [CONFIRMAR] todo número que eu não informei.',
            },
            {
              titulo: 'Confira minhas contas',
              texto:
                'Vou colar meus custos, preços e vendas previstas de {negocio}. Calcule quantas vendas por mês pagam as contas, mostrando cada conta. Depois simule vendas 30% menores e diga o que quebra primeiro.',
            },
          ],
          status: PENDENTE,
        },
        {
          titulo: 'Comprove os recursos',
          texto: 'Mostre que você tem dinheiro para começar e para se manter.',
          comoFazer: [
            'Separe o dinheiro do negócio do dinheiro para viver',
            'Escolha: provar investimento já feito ou dinheiro disponível em Portugal',
            'Junte extratos bancários dos últimos 3 meses',
            'Peça orçamento a um contador (lá, contabilista)',
          ],
          prontoQuando: 'Cada valor do plano tem um documento que comprova.',
          aviso: 'A lista do visto não fixa investimento mínimo. O valor precisa fazer sentido para o seu projeto.',
          custosNomes: ['Abrir empresa online', 'Abrir no balcão', 'Capital mínimo'],
          pedidos: [
            {
              titulo: 'Organize meus comprovantes',
              texto:
                'Vou abrir {negocio} em Portugal com investimento de {investimento}. Crie uma tabela com: gasto, valor, quando pago e que documento comprova. Aponte o que está faltando. Não vou enviar documentos nem dados bancários.',
            },
          ],
          status: PENDENTE,
        },
        {
          titulo: 'Peça o visto',
          texto: 'Reúna tudo e confira antes de enviar.',
          comoFazer: [
            'Baixe a lista atual de documentos do visto D2',
            'Descreva claramente o que vai abrir e onde vai investir',
            'Confira se plano, extratos e formulário mostram os mesmos valores',
            'Deixe os antecedentes criminais por último: valem 30 dias',
          ],
          prontoQuando: 'Plano, extratos e formulário mostram os mesmos valores, e a lista do D2 está completa.',
          link: LINK_D2,
          linkRotulo: 'Lista de documentos do D2',
          mostrarVisto: true,
          pedidos: [
            {
              titulo: 'Revise minha apresentação',
              texto:
                'Vou colar o resumo do meu projeto {negocio} em {cidade}, sem dados pessoais. Leia como alguém que analisa pedidos de visto. Aponte o que está vago, contraditório ou sem prova e faça as perguntas que essa pessoa faria. Não diga se o visto será aprovado.',
            },
          ],
          status: PENDENTE,
        },
      ],
      visto: {
        nome: 'Visto para empreendedor (D2)',
        exigencias: 'Investimento ou recursos em Portugal e descrição do projeto.',
        link: LINK_VISTOS,
        status: PENDENTE,
      },
      custos: [
        {
          nome: 'Abrir empresa online',
          valor: '€220',
          apoio: 'Com modelo pronto',
          status: PENDENTE,
        },
        {
          nome: 'Abrir no balcão',
          valor: '€360',
          apoio: 'Serviço Empresa na Hora',
          status: PENDENTE,
        },
        { nome: 'Capital mínimo', valor: '€1', apoio: 'Por sócio', status: PENDENTE },
        {
          nome: 'Contabilista',
          valor: 'Obrigatório',
          apoio: 'Contador. Em sociedades, peça orçamento.',
          status: PENDENTE,
        },
        ...CUSTOS_VISTO,
      ],
      atencao: ['Abrir empresa não garante o visto.'],
      fontes: [FONTES[1]],
    }),
    estudo: cenario({
      titulo: 'Trabalhe enquanto estuda',
      resumo: 'O trabalho é permitido, mas o estudo vem primeiro.',
      passos: [
        {
          titulo: 'Entre com o visto de estudo',
          texto: 'Ele permite chegar e pedir a residência.',
          status: PENDENTE,
        },
        {
          titulo: 'Peça a autorização de residência',
          texto: 'É ela que permite trabalhar.',
          status: PENDENTE,
        },
        {
          titulo: 'Confirme com a AIMA antes de começar',
          texto: 'A AIMA cuida da residência. Pergunte se precisa avisar.',
          detalhe:
            'AIMA: órgão que cuida da residência de estrangeiros. Pergunte se precisa comunicar o trabalho.',
          status: PENDENTE,
        },
      ],
      visto: {
        nome: 'Visto de estudo',
        exigencias: 'Matrícula ou aceitação em uma instituição.',
        link: LINK_VISTOS,
        status: PENDENTE,
      },
      ondeProcurar: ONDE_ESTUDO,
      custos: CUSTOS_VISTO,
      atencao: ['Não conte com o salário para pagar os primeiros meses.'],
      fontes: [FONTES[1], FONTES[5]],
    }),
    rendimentos: cenario({
      titulo: 'Viva dos seus rendimentos',
      resumo: 'Trabalho não é exigido, mas pode ser possível depois.',
      passos: [
        {
          titulo: 'Comprove a renda',
          texto: 'Aposentadoria, aluguéis ou investimentos.',
          status: PENDENTE,
        },
        {
          titulo: 'Peça o visto',
          texto: 'Junte os comprovantes de renda.',
          status: PENDENTE,
        },
        {
          titulo: 'Quer trabalhar?',
          texto: 'É possível após a autorização de residência.',
          status: PENDENTE,
        },
      ],
      visto: {
        nome: 'Visto para quem tem renda própria (D7)',
        exigencias: 'Renda regular que não venha de salário.',
        link: LINK_VISTOS,
        status: PENDENTE,
      },
      custos: [
        {
          nome: 'Para você',
          valor: VALORES_2027.rendimentosTitular,
          apoio: 'Renda mínima por mês, em 2027',
          status: PENDENTE,
        },
        {
          nome: 'Outro adulto',
          valor: `+ ${VALORES_2027.rendimentosAdulto}`,
          apoio: 'Por mês',
          status: PENDENTE,
        },
        {
          nome: 'Cada filho',
          valor: `+ ${VALORES_2027.rendimentosFilho}`,
          apoio: 'Por mês',
          status: PENDENTE,
        },
        ...CUSTOS_VISTO,
      ],
      atencao: ['Salário não conta como renda para pedir este visto.'],
      fontes: [FONTES[1], FONTES[6]],
    }),
    familia: cenario({
      titulo: 'Vá com a sua família',
      resumo: 'Pedir o visto junto evita uma espera maior depois.',
      passos: [
        {
          titulo: 'Veja se dá para pedir junto',
          texto: 'O familiar solicita com o titular.',
          status: PENDENTE,
        },
        {
          titulo: 'Se for depois, confira o prazo',
          texto: 'A regra geral é 2 anos de residência, com exceções.',
          status: PENDENTE,
        },
        {
          titulo: 'Quer trabalhar?',
          texto: 'Confirme na AIMA, que cuida da residência.',
          detalhe:
            'Espere a autorização de residência e confirme na AIMA, órgão que cuida da residência de estrangeiros.',
          status: PENDENTE,
        },
      ],
      visto: {
        nome: 'Visto para acompanhar familiar',
        exigencias: 'Prova do parentesco e de que a família pode se manter.',
        link: LINK_VISTOS,
        status: PENDENTE,
      },
      custos: CUSTOS_VISTO,
      atencao: ['Com filhos menores, a espera de 2 anos pode não se aplicar.'],
      fontes: [FONTES[1]],
    }),
    indeciso: cenario({
      titulo: 'Qual destes caminhos parece com o seu?',
      resumo: 'Escolha um para ver os passos. Seu plano não muda.',
      fontes: [],
    }),
  },
}
