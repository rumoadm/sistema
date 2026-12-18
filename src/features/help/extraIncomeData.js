/**
 * Categorias curtas para marcar o que pode vender.
 * Lista longa por cômodo ficou confusa — recomendações mais finas entram no formulário depois.
 */
export const SELL_CATEGORIES = [
  { id: 'moveis', label: 'Móveis (sofá, cama, mesa…)' },
  { id: 'eletronicos', label: 'Eletrônicos (TV, notebook…)' },
  { id: 'roupas', label: 'Roupas e acessórios' },
  { id: 'veiculo', label: 'Carro, moto ou bicicleta' },
  { id: 'outros', label: 'Outros (livros, ferramentas…)' },
]

/** @deprecated mantido só para não quebrar saves antigos com ids por cômodo */
export const SELL_ROOMS = []

export const SELL_CHANNELS = [
  { title: 'Móveis e carro', text: 'OLX e Facebook Marketplace costumam funcionar bem para móveis e veículo.' },
  { title: 'Roupas', text: 'Enjoei e brechós locais para o que ainda tem boa saída.' },
  { title: 'Eletrônicos', text: 'Mercado Livre para TV, notebook e similares — confira taxas e frete antes.' },
]

export const SELL_TIMELINE = [
  { when: '6+ meses antes', text: 'O que você já não usa no dia a dia.' },
  { when: '3 meses antes', text: 'Móveis secundários e eletrônicos extras.' },
  { when: 'Últimas semanas', text: 'Cama, geladeira, celular — o que ainda precisa até perto da ida.' },
]

export const REMOTE_TYPES = [
  'Social media',
  'Design',
  'Edição de vídeo',
  'Tradução e revisão',
  'Programação',
  'Aulas online',
  'Atendimento remoto',
]

export const SIDE_GIGS = [
  {
    id: 'motorista',
    label: 'Motorista de aplicativo',
    needsCar: true,
    needs: 'Carro em condições e cadastro na plataforma.',
    hidden: 'Combustível, manutenção, seguro e taxa da plataforma.',
  },
  {
    id: 'entregas',
    label: 'Entregas',
    needsBike: true,
    needs: 'Moto ou bicicleta e app de entrega.',
    hidden: 'Combustível ou desgaste da bike, tempo ocioso e taxa da plataforma.',
  },
  {
    id: 'eventos',
    label: 'Diárias em eventos',
    needs: 'Disponibilidade em fins de semana e cadastro em empresas de evento.',
    hidden: 'Deslocamento, alimentação e espera entre turnos.',
  },
  {
    id: 'pet',
    label: 'Pet sitter e passeador',
    needs: 'Confiabilidade com animais e anúncio no bairro ou apps.',
    hidden: 'Tempo fixo no calendário e responsabilidade se algo der errado.',
  },
  {
    id: 'montagem',
    label: 'Montagem de móveis',
    needs: 'Ferramentas básicas e anúncio local.',
    hidden: 'Deslocamento, tempo por peça e desgaste de ferramentas.',
  },
  {
    id: 'aulas',
    label: 'Aulas particulares',
    needs: 'Domínio de um assunto e canal para achar alunos.',
    hidden: 'Preparação de aula e tempo de deslocamento ou plataforma.',
  },
]

export const CUT_COSTS = [
  { id: 'assinaturas', label: 'Assinaturas que dá para pausar ou cancelar' },
  { id: 'celular', label: 'Plano de celular e internet (ajustar faixa)' },
  { id: 'academia', label: 'Academia até a ida' },
  { id: 'seguros', label: 'Seguros que não fazem sentido até a mudança' },
]

export const SCAM_ITEMS = [
  'Vagas que cobram taxa para você “começar”.',
  '“Ganhe curtindo vídeos” ou tarefas milagrosas no celular.',
  'Pirâmides e “indique amigos para lucrar”.',
  'Promessa de renda alta sem experiência nem esforço.',
]

export const DEPOSIT_ORIGINS = [
  { id: 'salario', label: 'Salário' },
  { id: 'venda', label: 'Venda' },
  { id: 'bico', label: 'Bico/extra' },
  { id: 'outro', label: 'Outro' },
]

export const emptyByOrigin = () => ({
  salario: 0,
  venda: 0,
  bico: 0,
  outro: 0,
})
