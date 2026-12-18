/**
 * Referências de voos Brasil → Portugal para a ajuda de Passagens.
 * Revise companhias e rotas com as páginas oficiais (mudam com a temporada).
 * Valores de preço na UI são só referência — não são cotação ao vivo.
 */

export const VOOS_ATUALIZADO_EM = '2026-03'

/** Cidades BR com voo direto (ou equivalente comercial) para Portugal. */
export const VOOS_DIRETOS_PT = [
  { cidade: 'São Paulo', iata: 'GRU', companhia: 'TAP, LATAM, Azul', notas: 'Mais opções de horário' },
  { cidade: 'Campinas', iata: 'VCP', companhia: 'Azul', notas: 'Alternativa a GRU' },
  { cidade: 'Rio de Janeiro', iata: 'GIG', companhia: 'TAP, Azul', notas: '' },
  { cidade: 'Brasília', iata: 'BSB', companhia: 'TAP', notas: '' },
  { cidade: 'Belo Horizonte', iata: 'CNF', companhia: 'TAP', notas: '' },
  { cidade: 'Curitiba', iata: 'CWB', companhia: 'TAP', notas: 'Direto com parada no Rio sem troca de avião (terças, quintas e sábados — confira na temporada)' },
  { cidade: 'Porto Alegre', iata: 'POA', companhia: 'TAP', notas: '' },
  { cidade: 'Fortaleza', iata: 'FOR', companhia: 'TAP', notas: '' },
  { cidade: 'Recife', iata: 'REC', companhia: 'TAP', notas: '' },
  { cidade: 'Salvador', iata: 'SSA', companhia: 'TAP', notas: '' },
  { cidade: 'Natal', iata: 'NAT', companhia: 'TAP', notas: '' },
  { cidade: 'Belém', iata: 'BEL', companhia: 'TAP', notas: '' },
]

/** Hub sugerido por UF quando a cidade não tem direto. */
export const HUB_POR_UF = {
  SP: { iata: 'GRU', label: 'São Paulo (GRU)' },
  RJ: { iata: 'GIG', label: 'Rio de Janeiro (GIG)' },
  MG: { iata: 'CNF', label: 'Belo Horizonte (CNF)' },
  DF: { iata: 'BSB', label: 'Brasília (BSB)' },
  GO: { iata: 'BSB', label: 'Brasília (BSB)' },
  PR: { iata: 'CWB', label: 'Curitiba (CWB)' },
  SC: { iata: 'CWB', label: 'Curitiba (CWB)' },
  RS: { iata: 'POA', label: 'Porto Alegre (POA)' },
  BA: { iata: 'SSA', label: 'Salvador (SSA)' },
  PE: { iata: 'REC', label: 'Recife (REC)' },
  CE: { iata: 'FOR', label: 'Fortaleza (FOR)' },
  RN: { iata: 'NAT', label: 'Natal (NAT)' },
  PA: { iata: 'BEL', label: 'Belém (BEL)' },
  AM: { iata: 'GRU', label: 'São Paulo (GRU)' },
}

export const DEFAULT_HUB = { iata: 'GRU', label: 'São Paulo (GRU)' }

export const COMPANHIAS_LINKS = [
  { label: 'TAP Air Portugal', url: 'https://www.flytap.com/pt-br/' },
  { label: 'LATAM', url: 'https://www.latamairlines.com/br/pt' },
  { label: 'Azul', url: 'https://www.voeazul.com.br/' },
]

export const COMPARADORES = [
  { label: 'Google Flights', url: 'https://www.google.com/travel/flights' },
  { label: 'Skyscanner', url: 'https://www.skyscanner.com.br/' },
  { label: 'Kayak', url: 'https://www.kayak.com.br/' },
]

/** Calendário de atenção a promoções (não garante desconto). */
export const PROMO_CALENDAR = [
  { id: 'gol-jan', month: 1, day: 15, label: 'Aniversário Gol (15/01)' },
  { id: 'tap-mar', month: 3, day: 14, label: 'Aniversário TAP (14/03)' },
  { id: 'consumidor-mar', month: 3, day: 15, label: 'Semana do Consumidor (março)' },
  { id: 'latam-mai', month: 5, day: 5, label: 'Aniversário LATAM (maio)' },
  { id: 'cliente-set', month: 9, day: 15, label: 'Dia do Cliente (15/09)' },
  { id: 'latam-pass-set', month: 9, day: 30, label: 'Aniversário LATAM Pass (30/09) — janela forte de milhas' },
  { id: 'black-nov', month: 11, day: 28, label: 'Black Friday (novembro)' },
  { id: 'azul-dez', month: 12, day: 15, label: 'Aniversário Azul (15/12)' },
]

export const FLIGHT_VIDEOS = [
  {
    id: 'R2wBeVFFc5s',
    title: 'Passo a passo: emitir voo internacional com parceiras da Smiles',
    atualizado_em: '2026-12',
  },
  {
    id: '3qxlyyuEzs4',
    title: 'Como emitir passagem internacional com Smiles sem voar Gol',
    atualizado_em: '2026-12',
  },
  {
    id: 'M3Mn6R8E9a4',
    title: 'TAP Miles&Go: fim da Livelo e alternativas para juntar milhas TAP',
    atualizado_em: '2026-12',
  },
  {
    id: 'nkHe2XVCORs',
    title: 'Como qualquer pessoa com CPF acumula milhas (Clube Livelo, bonificação)',
    atualizado_em: '2026-12',
  },
]

/** Referências da aba Milhas (mudam com frequência — revise a data). */
export const MILHAS_ATUALIZADO_EM = '2026-12'

export const MILHAS_STEPS = [
  {
    title: 'Junte pontos no banco',
    text: 'Cada compra no cartão vira pontos no programa do banco (Livelo, Esfera, Átomos, Inter Loop etc.).',
  },
  {
    title: 'Espere uma transferência bonificada',
    text: 'Os programas das companhias fazem campanhas que dão 50% a 100% a mais de milhas na transferência. É aí que está o ganho.',
  },
  {
    title: 'Transfira só para o programa que tem a passagem',
    text: 'A transferência não reserva assento, e não dá para contar com a volta dos pontos depois. Primeiro ache o voo, depois transfira.',
    url: 'https://cartoeseviagens.com.br/como-emitir-milhas-para-europa',
  },
  {
    title: 'Emita e confira',
    text: 'Depois de emitir, confira o número do bilhete, os nomes, os voos e o localizador direto com a companhia que opera o voo.',
    url: 'https://cartoeseviagens.com.br/como-emitir-milhas-para-europa',
  },
]

/** Teto de referência do milheiro (R$ por 1.000 milhas) — 2026-12. */
export const MILHAS_MILHEIRO_REF = [
  { programa: 'Smiles', max: 16 },
  { programa: 'LATAM Pass', max: 26 },
  { programa: 'Azul', max: 13 },
]

export const MILHAS_PROGRAMAS = [
  {
    programa: 'TAP Miles&Go',
    custo: '67.500 na baixa / 77.500 na alta; promoções a partir de 44.900 milhas + R$ 192',
    nota: 'Única com voo direto de CWB',
  },
  {
    programa: 'Azul Fidelidade',
    custo: 'VCP–LIS por 71.200 pontos (Diamante) + R$ 59,17 de taxas',
    nota: 'A Azul usa preço dinâmico',
  },
  {
    programa: 'LATAM Pass',
    custo: '80.700 milhas em voo de parceira; voo LATAM tem preço dinâmico',
    nota: 'Direto só a partir de GRU',
  },
  {
    programa: 'Smiles',
    custo: 'Air France SSA por 127.700 milhas o trecho (Clube/Diamante) + R$ 227,15',
    nota: 'Às vezes não compensa — faça a conta',
  },
  {
    programa: 'Flying Blue',
    custo: 'GRU–Lisboa por ~30.000 no levantamento nov–dez 2026 (sem preço fixo)',
    nota: 'Pouco conhecido e muitas vezes o mais barato',
  },
]

/** Simulação só ida (média por pessoa) — referências 2026-12. */
export const MILHAS_SIM = {
  cashOneWay: 2143,
  azulOneWay: 1020,
  highSeasonRoundTripJul: 6026,
  highSeasonRoundTripSep: 5563,
  smilesBadExampleMiles: 127700,
  smilesBadExampleMilheiro: 16,
  smilesBadExampleTax: 227,
}

export const MILHAS_CARTOES = [
  {
    id: 'inicio',
    title: 'Começando, sem anuidade',
    text: 'Inter Win (1 ponto Loop a cada R$ 2, sem anuidade, transfere para Azul e Smiles) e C6 Standard (sem anuidade, transfere para Livelo, LATAM Pass, Smiles, Azul e TAP). O Azul Itaú pede renda mínima de cerca de R$ 800.',
  },
  {
    id: 'meio',
    title: 'Intermediário',
    text: 'Nubank Ultravioleta: 2,2 pontos por dólar, pontos que não vencem e podem ir para LATAM Pass, Smiles e Azul. Anuidade 12× R$ 89 (R$ 1.068). Azul Platinum: anuidade grátis gastando R$ 4.000 por fatura.',
  },
  {
    id: 'alta',
    title: 'Alta renda',
    text: 'C6 Graphene: até 8 pontos por dólar, anuidade 12× R$ 330, transfere inclusive para a TAP.',
  },
]

export const MILHAS_CUIDADOS = [
  {
    title: '“Milha é de graça”',
    text: 'Não é. Tem custo — a fórmula e a calculadora mostram quanto.',
  },
  {
    title: 'Não transfira antes do assento',
    text: 'Só transfira com assento confirmado para todos os passageiros.',
    url: 'https://cartoeseviagens.com.br/como-emitir-milhas-para-europa',
  },
  {
    title: 'Confira a bagagem',
    text: 'A regra da Azul pode não valer em voo operado por parceira.',
    url: 'https://cartoeseviagens.com.br/como-emitir-milhas-para-europa',
  },
  {
    title: 'Bilhetes separados',
    text: 'Podem ficar sem proteção automática se o primeiro voo atrasar ou for cancelado.',
    url: 'https://cartoeseviagens.com.br/como-emitir-milhas-para-europa',
  },
  {
    title: 'Só ida ajuda',
    text: 'O preço em milhas é por trecho — não há a “penalidade” que às vezes aparece na tarifa só de ida em dinheiro.',
  },
]

export const FLIGHT_GUIDE_STEPS = [
  { id: 'voo-1', title: 'Espere o visto de residência (se for morar)' },
  { id: 'voo-9', title: 'Já pensou em acumular milhas?' },
  { id: 'voo-2', title: 'Descubra o preço normal' },
  { id: 'voo-3', title: 'Escolha o aeroporto de saída' },
  { id: 'voo-4', title: 'Ative alertas' },
  { id: 'voo-5', title: 'Antecedência' },
  { id: 'voo-6', title: 'Calendário de promoções' },
  { id: 'voo-7', title: 'Escolha a tarifa pela bagagem' },
  { id: 'voo-8', title: 'Some os custos escondidos' },
  { id: 'voo-10', title: 'Na hora de comprar' },
]

export const MYTHS = [
  {
    id: 'madrugada',
    title: 'Comprar de madrugada é sempre mais barato',
    text: 'Mito. Às vezes uma promoção começa à meia-noite, mas o alerta resolve melhor do que ficar acordado.',
  },
  {
    id: 'anonima',
    title: 'Aba anônima baixa o preço',
    text: 'Sem comprovação consistente. Compare em mais de um dia e use alerta.',
  },
  {
    id: 'barato',
    title: 'Achou barato? Compre',
    text: 'Verdade — se a tarifa permitir alteração e o nome bater com o passaporte. Promoções costumam durar pouco.',
  },
  {
    id: 'terca',
    title: 'Terça e sábado têm menos passageiros',
    text: 'Faz sentido como tendência, não como regra. Sempre confira no calendário do comparador.',
  },
]

function norm(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
}

/** Sugere aeroporto de saída a partir da cidade/UF do formulário. */
export function suggestDepartureAirport(city, state) {
  const cityKey = norm(city)
  const direct = VOOS_DIRETOS_PT.find((row) => norm(row.cidade) === cityKey)
  if (direct) {
    return {
      iata: direct.iata,
      label: `${direct.cidade} (${direct.iata})`,
      companhia: direct.companhia,
      notas: direct.notas,
      fromList: true,
      alsoCompare: direct.iata === 'CWB' ? 'GRU' : null,
    }
  }
  const hub = HUB_POR_UF[String(state || '').toUpperCase()] || DEFAULT_HUB
  return {
    iata: hub.iata,
    label: hub.label,
    companhia: '',
    notas:
      hub.iata === 'GRU'
        ? 'Sua cidade não está na lista de diretos; o hub mais comum é GRU, com mais voos.'
        : `Sua cidade não está na lista de diretos; sugerimos o hub mais próximo (${hub.label}) e compare também com GRU.`,
    fromList: false,
    alsoCompare: hub.iata === 'GRU' ? null : 'GRU',
  }
}

/** Próximo evento do calendário a partir de hoje. */
export function nextPromoEvent(now = new Date()) {
  const year = now.getFullYear()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const dated = PROMO_CALENDAR.map((event) => {
    let date = new Date(year, event.month - 1, event.day)
    if (date < today) date = new Date(year + 1, event.month - 1, event.day)
    return { ...event, date }
  }).sort((a, b) => a.date - b.date)
  return dated[0] || null
}
