/**
 * Caminho de estudo em Portugal.
 * Fontes conferidas em 23/12/2026. Preço sem confirmação para 2027/2028
 * aparece como referência, nunca como valor fechado.
 */
export const STUDY_PATH_ON = true

export const GOAL_OPTIONS = [
  { id: 'morar', label: 'Quero morar em Portugal' },
  { id: 'estudo', label: 'Quero estudar em Portugal' },
  { id: 'visitar', label: 'Quero só visitar' },
  { id: 'indeciso', label: 'Ainda não sei' },
]

export const STUDY_LEVELS = [
  { id: 'faculdade', label: 'Faculdade, a primeira graduação' },
  { id: 'tecnico', label: 'Curso técnico: mais curto e prático, cerca de 2 anos' },
  { id: 'mestrado', label: 'Mestrado' },
  { id: 'doutorado', label: 'Doutorado' },
  { id: 'idioma', label: 'Curso de idioma' },
  { id: 'intercambio', label: 'Intercâmbio, continuando um curso do Brasil' },
  { id: 'nao-sei', label: 'Ainda não sei' },
]

export const STUDY_FRAME_OPTIONS = [
  { id: 'mora-pt', label: 'Moro legalmente em Portugal há mais de 2 anos' },
  { id: 'familiar', label: 'Sou cônjuge, companheiro(a), filho menor de 21 anos ou dependente de português ou europeu' },
  { id: 'igualdade', label: 'Já tenho estatuto de igualdade de direitos e deveres' },
  { id: 'nenhum', label: 'Nenhum destes' },
]

export const ENEM_AREAS = [
  { id: 'enemL', label: 'Linguagens' },
  { id: 'enemH', label: 'Ciências Humanas' },
  { id: 'enemN', label: 'Ciências da Natureza' },
  { id: 'enemM', label: 'Matemática' },
  { id: 'enemR', label: 'Redação' },
]

export const STUDY_PAY_OPTIONS = [
  { id: 'tenho', label: 'Já tenho o valor' },
  { id: 'juntar', label: 'Vou juntar' },
  { id: 'familia', label: 'A família ajuda' },
  { id: 'bolsa', label: 'Vou tentar bolsa' },
  { id: 'nao-sei', label: 'Ainda não sei' },
]

export const STUDY_FACULTIES = [
  {
    id: 'ipcb',
    name: 'Universidade Politécnica de Castelo Branco',
    city: 'Castelo Branco',
    deadline: 'Primeira fase de 22/12/2026 a 15/01/2027. Há fases previstas em março e julho, se sobrarem vagas.',
    tuition: 'Anuidade de 1.350 euros no edital de 2027/2028, em 10 prestações.',
    tuitionEur: 1350,
    feeEur: 50,
    monthEur: 491,
    enemFrom: 2023,
    enemTo: 2026,
    rule: 'ENEM de 2023 em diante, com pelo menos 475 em cada área pedida pelo curso.',
    url: 'https://www.ipcb.pt/estudar/academicos/candidaturas/licenciaturas/estudante-internacional/',
    courses: [
      { name: 'Agronomia', areas: ['enemN'] },
      { name: 'Biotecnologia Alimentar', areas: ['enemN'] },
      { name: 'Engenharia de Proteção Civil', areas: ['enemN', 'enemM'] },
      { name: 'Ciências Biomédicas Laboratoriais', areas: ['enemN'] },
      { name: 'Enfermagem', areas: ['enemN'] },
      { name: 'Fisiologia Clínica', areas: ['enemN'] },
      { name: 'Imagem Médica e Radioterapia', areas: ['enemN'] },
      { name: 'Design de Comunicação e Audiovisual', areas: ['enemL'] },
      { name: 'Design de Interiores e Equipamento', areas: ['enemL'] },
      { name: 'Design de Moda e Têxtil', areas: ['enemL'] },
      { name: 'Desporto e Atividade Física', areas: ['enemL'] },
      { name: 'Secretariado', areas: ['enemH'] },
      { name: 'Serviço Social', areas: ['enemH'] },
      { name: 'Administração Pública', areas: ['enemL'] },
      { name: 'Gestão', areas: ['enemM'] },
      { name: 'Gestão Comercial', areas: ['enemM'] },
      { name: 'Turismo', areas: ['enemL'] },
      { name: 'Engenharia Civil', areas: ['enemN', 'enemM'] },
      { name: 'Engenharia das Energias Renováveis', areas: ['enemN', 'enemM'] },
      { name: 'Engenharia Eletrotécnica e das Telecomunicações', areas: ['enemM'] },
      { name: 'Engenharia e Gestão Industrial', areas: ['enemN', 'enemM'] },
      { name: 'Engenharia Informática', areas: ['enemM'] },
      { name: 'Informática e Multimédia', areas: ['enemM'] },
    ],
  },
  {
    id: 'uc',
    name: 'Universidade de Coimbra',
    city: 'Coimbra',
    deadline: 'Primeira fase de 14/12/2026 a 26/01/2027. Há segunda, terceira e uma fase extra em agosto.',
    tuition: 'A página publica 7.000 euros por ano e também “desde 5.000”. Vale o edital do curso.',
    tuitionEur: null,
    feeEur: 50,
    monthEur: 631,
    enemFrom: 2022,
    enemTo: 2026,
    rule: 'ENEM de 2022 a 2026. Mínimo publicado de 500, ou 700 em Medicina e Medicina Dentária. O peso de cada prova está na tabela do curso.',
    url: 'https://www.uc.pt/estudarnauc/estudantes-internacionais/licenciaturas-e-mestrados-integrados/',
    courses: [],
  },
  {
    id: 'ualg',
    name: 'Universidade do Algarve',
    city: 'Faro',
    deadline: 'Primeira fase de 05/01/2027 a 29/01/2027. Segunda fase de 29/03 a 30/04/2027.',
    tuition: 'Para brasileiros, a página mostra de 1.750 a 4.500 euros e marca os valores como em atualização.',
    tuitionEur: null,
    feeEur: 50,
    monthEur: 668,
    enemFrom: null,
    enemTo: null,
    rule: 'Aceita edições anteriores do ENEM. Pede redação de pelo menos 500 e pelo menos 475 nas outras áreas. A nota final também usa a média do ensino médio.',
    url: 'https://www.ise.ualg.pt/estudante-internacional-brasil',
    courses: [
      { name: 'Agronomia', areas: ['enemN'] },
      { name: 'Biologia', areas: ['enemN'] },
      { name: 'Biologia Marinha', areas: ['enemN', 'enemM'] },
      { name: 'Economia', areas: ['enemM'] },
      { name: 'Enfermagem', areas: ['enemN'] },
      { name: 'Engenharia Civil', areas: ['enemM'] },
      { name: 'Engenharia Informática', areas: ['enemM'] },
      { name: 'Gestão', areas: ['enemM'] },
    ],
  },
  {
    id: 'iseg',
    name: 'ISEG, Universidade de Lisboa',
    city: 'Lisboa',
    deadline: 'Primeira fase de 04/01/2027 a 05/02/2027. Segunda fase de 05/04 a 21/05/2027.',
    tuition: 'Anuidade de 7.500 euros ainda marcada como provisória de 2026/2027.',
    tuitionEur: 7500,
    feeEur: 60,
    monthEur: 859,
    enemFrom: 2024,
    enemTo: 2027,
    rule: 'ENEM do ano da candidatura ou dos três anos anteriores. Matemática vale 80% e redação 20%. O mínimo publicado é 700 nessa conta.',
    url: 'https://www.iseg.ulisboa.pt/secretaria/candidaturas/licenciaturas/estudantes-internacionais/',
    courses: [
      { name: 'Economia', areas: ['enemM', 'enemR'] },
      { name: 'Gestão', areas: ['enemM', 'enemR'] },
      { name: 'Finance', areas: ['enemM', 'enemR'] },
      { name: 'Matemática Aplicada à Economia e Gestão', areas: ['enemM', 'enemR'] },
    ],
  },
]

export const STUDY_COSTS = [
  { city: 'Castelo Branco', month: 'cerca de 490 euros' },
  { city: 'Coimbra', month: 'cerca de 630 euros' },
  { city: 'Faro', month: 'cerca de 670 euros' },
  { city: 'Lisboa', month: 'cerca de 860 euros' },
]

export function studyLevelLabel(id) {
  return STUDY_LEVELS.find((item) => item.id === id)?.label || ''
}

export function goalLabel(id) {
  return GOAL_OPTIONS.find((item) => item.id === id)?.label || ''
}
