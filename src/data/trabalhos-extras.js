/** Trabalhos extras / bicos — sem valores de ganho. */

export const TRABALHOS_EXTRAS = [
  {
    id: 'motorista',
    titulo: 'Motorista de aplicativo',
    resumo: 'Corridas pela Uber ou 99 com o seu carro, no horário que escolher.',
    needsCar: true,
    como_funciona: [
      'Você se cadastra no app, envia documentos e foto, passa por verificação de segurança e, aprovado, fica online quando quiser.',
      'A plataforma fica com uma parte de cada corrida.',
      'O ano mínimo do carro e as categorias variam por cidade.',
    ],
    o_que_precisa: [
      'CNH definitiva com a observação EAR (Exerce Atividade Remunerada) — Permissão Para Dirigir não vale; categorias aceitas incluem B, AB e superiores',
      'Pelo menos 1 ano de habilitação',
      'Carro dentro do ano mínimo da sua cidade, com CRLV em dia',
      'Comprovante de residência',
      'Celular compatível',
      'Aprovação na checagem de antecedentes',
    ],
    onde_se_cadastrar: [
      {
        nome: 'Uber',
        url: 'https://www.uber.com/br/pt-br/drive/',
        obs: '',
      },
      {
        nome: '99',
        url: 'https://99app.com/motorista/guias/guia-motorista-parceiro/',
        obs: '',
      },
    ],
    passo_a_passo: [
      {
        titulo: 'Conferir a EAR na CNH',
        detalhe: 'Se não tiver, peça a inclusão no Detran (costuma exigir exame e taxa). Permissão Para Dirigir não vale.',
      },
      {
        titulo: 'Conferir o ano mínimo do carro',
        detalhe: 'Veja na página da Uber ou 99 da sua cidade antes de se cadastrar.',
      },
      {
        titulo: 'Cadastrar no app',
        detalhe: 'Envie fotos dos documentos originais, sem cópia, com os 4 cantos visíveis.',
      },
      {
        titulo: 'Aguardar a aprovação',
        detalhe: 'Pode levar alguns dias úteis.',
      },
      {
        titulo: 'Anotar o gasto de combustível',
        detalhe: 'Antes de rodar, anote quanto gasta por km para saber o que sobra.',
      },
    ],
    custos_e_cuidados: [
      'Combustível, manutenção, pneus e desvalorização do carro',
      'Seguro (verificar se o seu cobre uso em aplicativo)',
      'Taxa da plataforma',
      'Tempo parado esperando corrida',
      'Segurança: preferir regiões e horários que você conhece',
    ],
    combina_com_a_mudanca:
      'Bom para os meses iniciais, mas usa o carro que você talvez venda antes de ir. Combine a data de parar de rodar com a data de anunciar o carro.',
    videos: [
      { youtubeId: 'LkU5ytAmUok', titulo: '10 dicas para iniciantes Uber e 99' },
      { youtubeId: 'FTS4QagRppQ', titulo: '20 dicas para começar do jeito certo' },
    ],
    atualizado_em: '03/2026',
  },
  {
    id: 'entregas',
    titulo: 'Entregas',
    resumo: 'Entregas de comida e pedidos pelo iFood, 99Food e outros apps, de moto, carro, bicicleta ou a pé.',
    needsBike: true,
    como_funciona: [
      'Você se cadastra no app de entregador, escolhe o modal e fica disponível em uma região.',
      'Recebe ofertas de entrega e aceita as que quiser.',
    ],
    o_que_precisa: [
      '18 anos ou mais',
      'Documento com foto e CPF regular',
      'Conta bancária no seu nome',
      'Moto ou carro com CNH e documento do veículo; de bicicleta ou a pé não precisa de CNH nem documento de veículo',
      'Bag térmica (vendida na loja do entregador)',
      'Celular com internet',
    ],
    onde_se_cadastrar: [
      {
        nome: 'iFood Entregador',
        url: 'https://entregador.ifood.com.br/',
        obs: 'Portal do Entregador e app',
      },
      {
        nome: '99Food',
        url: 'https://99app.com/',
        obs: 'App 99 Entregador',
      },
      {
        nome: 'Lalamove e outros',
        url: '',
        obs: 'Apps de entrega da sua cidade',
      },
    ],
    passo_a_passo: [
      {
        titulo: 'Escolher o modal',
        detalhe: 'Bike é o jeito mais barato de começar; moto ou carro também entram.',
      },
      {
        titulo: 'Baixar o app e cadastrar',
        detalhe: 'Use o app de entregador da plataforma que escolher.',
      },
      {
        titulo: 'Enviar documentos',
        detalhe: 'Foto, CPF e, se for veículo, CNH e documento do veículo.',
      },
      {
        titulo: 'Conseguir a bag térmica',
        detalhe: 'Costuma ser vendida na loja do entregador.',
      },
      {
        titulo: 'Fazer as primeiras entregas',
        detalhe: 'Prefira horários de pico (almoço e jantar) perto de casa.',
      },
      {
        titulo: 'Avaliar em 2 semanas',
        detalhe: 'Veja se o ritmo e o custo compensam para você.',
      },
    ],
    custos_e_cuidados: [
      'Combustível ou desgaste da bike, manutenção, tempo ocioso entre pedidos, taxa da plataforma',
      'Risco no trânsito (equipamentos de segurança e atenção a chuva)',
      'MEI não é obrigatório em todos os apps, mas pode ser recomendado; ver gov.br/mei',
    ],
    combina_com_a_mudanca:
      'Começa rápido e não depende do carro. De bike, não tem nada para vender antes de ir.',
    videos: [
      { youtubeId: '3pv8NWXMfew', titulo: 'Como entrar no iFood de bike e começar hoje' },
      { youtubeId: '55ySmskCqkE', titulo: 'Guia definitivo para iniciantes iFood' },
    ],
    atualizado_em: '03/2026',
  },
  {
    id: 'eventos',
    titulo: 'Diárias em eventos',
    resumo: 'Garçom, recepção, apoio e montagem em festas, buffets e eventos, pagos por diária.',
    como_funciona: [
      'Buffets, produtoras e casas de festa contratam freelancers por evento.',
      'Você se cadastra em apps ou agências, ou fala direto com buffets da sua cidade, e aceita as datas que puder.',
    ],
    o_que_precisa: [
      'Disponibilidade em fins de semana e à noite',
      'Roupa social preta (muito pedida)',
      'Pontualidade',
      'Em algumas funções, experiência ou curso rápido (ex.: bartender)',
    ],
    onde_se_cadastrar: [
      {
        nome: 'Easy Freela',
        url: 'https://www.easyfreela.com.br/',
        obs: 'App; atende São Paulo, BH, Campinas, Florianópolis e Vitória',
      },
      {
        nome: 'Indeed',
        url: 'https://br.indeed.com/',
        obs: 'Buscar “freelancer eventos” + sua cidade',
      },
      {
        nome: 'Buffets e casas de festa',
        url: '',
        obs: 'Contato direto no bairro',
      },
    ],
    passo_a_passo: [
      {
        titulo: 'Montar um mini-currículo',
        detalhe: 'Uma página, com sua disponibilidade de fins de semana e noites.',
      },
      {
        titulo: 'Cadastrar em 1 app e no Indeed',
        detalhe: 'Comece por um canal e busque “freelancer eventos” + sua cidade.',
      },
      {
        titulo: 'Falar com 5 buffets da região',
        detalhe: 'Ligue ou mande mensagem pedindo para entrar na lista de extras.',
      },
      {
        titulo: 'Separar a roupa social',
        detalhe: 'Preta é a mais pedida.',
      },
      {
        titulo: 'No primeiro evento, chegar cedo',
        detalhe: 'Peça para entrar na lista fixa de extras.',
      },
    ],
    custos_e_cuidados: [
      'Deslocamento (muitas vezes à noite), alimentação, espera entre turnos',
      'Combinar antes o valor, o horário de fim e quando paga',
      'Desconfiar de quem cobra taxa de cadastro ou de “curso obrigatório”',
    ],
    combina_com_a_mudanca:
      'Encaixa em fins de semana e não exige investimento. A experiência em hotelaria e eventos também conta em currículo para Portugal.',
    videos: [{ youtubeId: 'jZ1Pw_VsjVc', titulo: 'Como trabalhar de garçom em festa infantil' }],
    atualizado_em: '03/2026',
  },
  {
    id: 'pets',
    titulo: 'Pet sitter e passeador',
    resumo: 'Cuidar de pets: hospedagem na sua casa, creche, visitas de 1 hora ou passeios.',
    como_funciona: [
      'Pela DogHero (Petlove) você se cadastra como “Herói” e oferece hospedagem, creche (o pet passa o dia na sua casa) ou pet sitter (visita de até 1 hora na casa do cliente para comida, água, brincadeira e limpeza).',
      'Os clientes escolhem pela distância e pelas avaliações.',
      'Também dá para oferecer passeios no bairro por indicação.',
    ],
    o_que_precisa: [
      '18 anos ou mais',
      'Gostar de animais e ter responsabilidade',
      'Para hospedagem, casa segura para pets',
      'Experiência não é obrigatória, mas o cadastro passa por avaliação e nem todos são aprovados',
    ],
    onde_se_cadastrar: [
      {
        nome: 'DogHero / Petlove',
        url: 'https://www.doghero.com.br/',
        obs: 'App ou site → “Seja um Herói”',
      },
      {
        nome: 'Grupos do bairro e condomínio',
        url: '',
        obs: 'Indicação de vizinhos',
      },
    ],
    passo_a_passo: [
      {
        titulo: 'Escolher os serviços',
        detalhe: 'Hospedagem, creche, visita ou passeio.',
      },
      {
        titulo: 'Cadastrar com fotos reais',
        detalhe: 'Mostre a casa como ela é — isso pesa na aprovação.',
      },
      {
        titulo: 'Fazer o treinamento da plataforma',
        detalhe: 'Conclua o que a DogHero/Petlove pedir no cadastro.',
      },
      {
        titulo: 'Pedir avaliação aos primeiros clientes',
        detalhe: 'Avaliações ajudam a aparecer nas buscas.',
      },
      {
        titulo: 'Conhecer o pet antes',
        detalhe: 'Sempre combine um encontro antes do primeiro serviço.',
      },
    ],
    custos_e_cuidados: [
      'Tempo fixo no calendário',
      'Responsabilidade se algo der errado (ler as regras de garantia veterinária da plataforma)',
      'Desgaste da casa',
      'Atenção a alergias e a pets agressivos',
    ],
    combina_com_a_mudanca:
      'Flexível e dá para fazer de casa. Pare de aceitar hospedagens perto da data da ida.',
    videos: [],
    atualizado_em: '03/2026',
  },
  {
    id: 'montagem',
    titulo: 'Montagem de móveis',
    resumo: 'Montar móveis comprados prontos (guarda-roupa, cama, estante) na casa do cliente.',
    como_funciona: [
      'O cliente publica um pedido em plataformas como o GetNinjas e recebe até alguns orçamentos; você vê os pedidos de graça e paga para liberar o contato do cliente que quiser atender.',
      'Também funciona muito por indicação e anúncio local.',
    ],
    o_que_precisa: [
      'Ferramentas básicas (parafusadeira, chaves, trena, nível, martelo de borracha)',
      'Saber ler manual de montagem',
      'Transporte até o cliente',
      'Cadastro aprovado na plataforma (com validação de documentos)',
    ],
    onde_se_cadastrar: [
      {
        nome: 'GetNinjas Profissional',
        url: 'https://www.getninjas.com.br/seja-um-profissional/reformas-e-reparos/montador-de-moveis',
        obs: '',
      },
      {
        nome: 'Grupos do bairro e Marketplace',
        url: '',
        obs: '',
      },
      {
        nome: 'Lojas de móveis da região',
        url: '',
        obs: 'Algumas terceirizam montagem',
      },
    ],
    passo_a_passo: [
      {
        titulo: 'Treinar com móveis de conhecidos',
        detalhe: 'Tire fotos dos trabalhos para o perfil.',
      },
      {
        titulo: 'Montar o kit de ferramentas',
        detalhe: 'Parafusadeira, chaves, trena, nível e martelo de borracha.',
      },
      {
        titulo: 'Criar o perfil na plataforma',
        detalhe: 'Use fotos reais dos móveis que você montou.',
      },
      {
        titulo: 'Definir o preço por peça',
        detalhe: 'Combine o valor antes de aceitar o pedido.',
      },
      {
        titulo: 'Pedir avaliação a cada cliente',
        detalhe: 'Isso fortalece o perfil nas próximas buscas.',
      },
    ],
    custos_e_cuidados: [
      'Custo para liberar contatos nas plataformas, deslocamento, tempo por peça, desgaste das ferramentas',
      'Risco de danificar o móvel (combinar responsabilidade antes)',
      'Quem quiser formalizar pode abrir MEI',
    ],
    combina_com_a_mudanca:
      'Bom bico de fim de semana. As ferramentas podem entrar na lista de coisas para vender antes de ir.',
    videos: [
      { youtubeId: '-5eBfXQY-nw', titulo: 'Curso montador de móveis — aula 1' },
      { youtubeId: 'tHsd0eGkxgY', titulo: 'Ferramentas para iniciantes' },
    ],
    atualizado_em: '03/2026',
  },
  {
    id: 'aulas',
    titulo: 'Aulas particulares',
    resumo: 'Ensinar o que você sabe (matérias escolares, idiomas, música, programação, Excel) presencialmente ou online.',
    como_funciona: [
      'Você cria um perfil em plataformas de aulas, define preço e horários, e os alunos entram em contato.',
      'As plataformas cobram de jeitos diferentes: a Superprof não cobra inscrição nem comissão; a Preply cobra comissão por aula (começa em 33% para professores novos e cai com as horas dadas, até 18%) e paga por serviços como Payoneer ou Wise.',
    ],
    o_que_precisa: [
      'Domínio de um assunto',
      'Para online: computador ou celular, boa internet e um “quadro” (digital ou físico)',
      'Não é preciso diploma em pedagogia para dar aula particular',
    ],
    onde_se_cadastrar: [
      {
        nome: 'Superprof',
        url: 'https://www.superprof.com.br/dar-aulas-particulares/',
        obs: '',
      },
      {
        nome: 'Profes',
        url: 'https://www.profes.com.br/',
        obs: '',
      },
      {
        nome: 'Preply — ajuda para tutores',
        url: 'https://help.preply.com/pt-BR/collections/3328603-ajuda-para-tutores',
        obs: '',
      },
      {
        nome: 'Escola do bairro',
        url: '',
        obs: 'Indicação',
      },
    ],
    passo_a_passo: [
      {
        titulo: 'Escolher 1 matéria e o público',
        detalhe: 'Ex.: reforço escolar, inglês para adultos ou português para estrangeiros.',
      },
      {
        titulo: 'Criar o perfil',
        detalhe: 'Foto boa e descrição clara do que você ensina.',
      },
      {
        titulo: 'Oferecer uma aula experimental',
        detalhe: 'Ajuda a converter o primeiro aluno.',
      },
      {
        titulo: 'Pedir avaliação',
        detalhe: 'Peça depois da primeira aula.',
      },
      {
        titulo: 'Montar uma agenda semanal',
        detalhe: 'Horários fixos facilitam a rotina até a ida.',
      },
    ],
    custos_e_cuidados: [
      'Tempo de preparo de aula',
      'Comissão da plataforma (calcular o preço já descontando)',
      'Cancelamentos de última hora (definir regra)',
      'Recebimento do exterior pode ter tarifa de câmbio',
    ],
    combina_com_a_mudanca:
      'É o único desta lista que continua em Portugal. Dar aula online desde já cria uma renda que vai junto com você. Português para estrangeiros é uma boa aposta.',
    videos: [
      { youtubeId: 'eUh0NR_53EA', titulo: 'Como conseguir seu primeiro aluno' },
      { youtubeId: 'Qgjyv5_lWzI', titulo: 'Como dar aula particular online em 3 passos' },
    ],
    atualizado_em: '03/2026',
  },
]

export function trabalhoExtraById(id) {
  return TRABALHOS_EXTRAS.find((item) => item.id === id) || null
}

/** Ordena: quem precisa de veículo que a pessoa não tem vai para o fim. */
export function sortTrabalhosExtras(list, { hasCar, hasMotoBike } = {}) {
  const noCar = hasCar === 'nao'
  const noMotoBike = hasMotoBike === 'nao'
  return [...list].sort((a, b) => {
    const aPen =
      (a.needsCar && noCar ? 1 : 0) + (a.needsBike && noMotoBike ? 1 : 0)
    const bPen =
      (b.needsCar && noCar ? 1 : 0) + (b.needsBike && noMotoBike ? 1 : 0)
    return aPen - bPen
  })
}
