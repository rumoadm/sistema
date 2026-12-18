/**
 * Regras e fontes para viagem BR → PT com cães e gatos de companhia.
 * Consulta editorial 18/12/2026. Não inventar prazos sem fonte.
 */

export const FONTES_PET = {
  UE: {
    id: 'UE',
    nome: 'Comissão Europeia — trazer um animal de um país fora da UE',
    url: 'https://food.ec.europa.eu/animals/live-animal-movements/dogs-cats-and-ferrets/bringing-pet-eu-non-eu-country_en',
    consultadoEm: '2026-12-18',
    status: 'confirmado',
  },
  Portugal: {
    id: 'Portugal',
    nome: 'DGAV — cães e gatos a partir de país fora da UE',
    url: 'https://www.dgav.pt/vaiviajar/conteudo/conteudo-animais-de-companhia/entrar-em-portugal-a-partir-de-um-pais-fora-da-ue-inclui-o-reino-unido-exceto-a-irlanda-do-norte/caes-e-gatos/',
    consultadoEm: '2026-12-18',
    status: 'confirmado',
  },
  Folheto: {
    id: 'Folheto',
    nome: 'DGAV — folheto cães, gatos e furões (rev. nov. 2026)',
    url: 'https://www.dgav.pt/wp-content/uploads/2026/11/caes_gatos_furoes.pdf',
    consultadoEm: '2026-12-18',
    status: 'confirmado',
  },
  'DGAV geral': {
    id: 'DGAV geral',
    nome: 'DGAV — animais de companhia (orientação geral)',
    url: 'https://www.dgav.pt/vaiviajar/conteudo/conteudo-animais-de-companhia/',
    consultadoEm: '2026-12-18',
    status: 'confirmado',
  },
  MAPA: {
    id: 'MAPA',
    nome: 'gov.br — Certificado Veterinário Internacional (CVI) para a UE',
    url: 'https://www.gov.br/pt-br/servicos/obter-o-certificado-veterinario-internacional-cvi-para-a-uniao-europeia',
    consultadoEm: '2026-12-18',
    status: 'confirmado',
    obs: 'Confirmar URL exata do serviço vigente antes do deploy.',
  },
  'PDF antigo': {
    id: 'PDF antigo',
    nome: 'Material brasileiro de 2022 ligado ao serviço MAPA (três meses)',
    url: '',
    consultadoEm: '2026-12-18',
    status: 'divergente',
    obs: 'Usar só como contraste de contagem em meses; não apresentar como regra europeia atual.',
  },
  Aviso: {
    id: 'Aviso',
    nome: 'DGAV — aviso de chegada (cães e gatos)',
    url: 'https://www.dgav.pt/vaiviajar/conteudo/conteudo-animais-de-companhia/entrar-em-portugal-a-partir-de-um-pais-fora-da-ue-inclui-o-reino-unido-exceto-a-irlanda-do-norte/caes-e-gatos/aviso-de-chegada-como-fazer/',
    consultadoEm: '2026-12-18',
    status: 'confirmado',
  },
  Contatos: {
    id: 'Contatos',
    nome: 'DGAV — pontos de entrada dos viajantes (março 2026)',
    url: 'https://www.dgav.pt/wp-content/uploads/2026/04/PONTOS-DE-ENTRADA-DOS-VIAJANTES-marco-2026.pdf',
    consultadoEm: '2026-12-18',
    status: 'confirmado',
  },
  Raças: {
    id: 'Raças',
    nome: 'DGAV / companhia — raças e condições especiais',
    url: 'https://www.dgav.pt/vaiviajar/conteudo/conteudo-animais-de-companhia/',
    consultadoEm: '2026-12-18',
    status: 'pendente',
    obs: 'Encaminhar raças e focinho curto para verificação específica com companhia e autoridade.',
  },
  TAP: {
    id: 'TAP',
    nome: 'TAP — animais de estimação (orientação pública)',
    url: 'https://www.flytap.com/pt-br/informacoes/animais-de-estimacao',
    consultadoEm: '2026-12-18',
    status: 'confirmado',
    obs: 'Limites usuais informados: cabine 8 kg; porão até 45 kg (exceções de 32 kg). Não extrapolar para outras empresas.',
  },
  SIAC: {
    id: 'SIAC',
    nome: 'SIAC — Sistema de Informação de Animais de Companhia',
    url: 'https://www.siac.vet/',
    consultadoEm: '2026-12-18',
    status: 'confirmado',
  },
}

export const PARAMETROS_PET = {
  diasAposVacinaAteColeta: {
    id: 'diasAposVacinaAteColeta',
    valor: 30,
    unidade: 'dias',
    eventoInicio: 'vacina_valida',
    eventoFim: 'coleta_sangue',
    fonteId: 'UE',
    atualizadoEm: '2026-12-18',
    status: 'confirmado',
    especies: ['cao', 'gato', 'furao'],
  },
  diasAposColetaAteCertificadoUe: {
    id: 'diasAposColetaAteCertificadoUe',
    valor: 90,
    unidade: 'dias',
    eventoInicio: 'coleta_sangue',
    eventoFim: 'emissao_certificado',
    fonteId: 'UE',
    atualizadoEm: '2026-12-18',
    status: 'confirmado',
    obs: 'Referência UE: não menos de 90 dias entre coleta e emissão do certificado.',
    especies: ['cao', 'gato', 'furao'],
  },
  mesesAposColetaPdfBr: {
    id: 'mesesAposColetaPdfBr',
    valor: 3,
    unidade: 'meses_calendario',
    eventoInicio: 'coleta_sangue',
    eventoFim: 'emissao_certificado',
    fonteId: 'PDF antigo',
    atualizadoEm: '2026-12-18',
    status: 'divergente',
    obs: 'Contagem em meses do material brasileiro antigo — não misturar com a regra dos 90 dias.',
  },
  diasAvisoChegada: {
    id: 'diasAvisoChegada',
    valor: 48,
    unidade: 'horas',
    eventoInicio: 'envio_aviso',
    eventoFim: 'chegada_local',
    fonteId: 'Aviso',
    atualizadoEm: '2026-12-18',
    status: 'confirmado',
  },
  diasValidadeCertificadoAteControle: {
    id: 'diasValidadeCertificadoAteControle',
    valor: 10,
    unidade: 'dias',
    eventoInicio: 'emissao_certificado',
    eventoFim: 'controle_entrada_ue',
    fonteId: 'UE',
    atualizadoEm: '2026-12-18',
    status: 'confirmado',
  },
  janelaDiasDonoAcompanhante: {
    id: 'janelaDiasDonoAcompanhante',
    valor: 5,
    unidade: 'dias',
    fonteId: 'Portugal',
    atualizadoEm: '2026-12-18',
    status: 'confirmado',
  },
  maxAnimaisNaoComercial: {
    id: 'maxAnimaisNaoComercial',
    valor: 5,
    unidade: 'animais',
    fonteId: 'Portugal',
    atualizadoEm: '2026-12-18',
    status: 'confirmado',
  },
  titerMinimoUiMl: {
    id: 'titerMinimoUiMl',
    valor: 0.5,
    unidade: 'UI/ml',
    fonteId: 'UE',
    atualizadoEm: '2026-12-18',
    status: 'confirmado',
  },
  idadeMinimaSemanasVacina: {
    id: 'idadeMinimaSemanasVacina',
    valor: 12,
    unidade: 'semanas',
    fonteId: 'Portugal',
    atualizadoEm: '2026-12-18',
    status: 'confirmado',
  },
  diasAposPrimeiraVacina: {
    id: 'diasAposPrimeiraVacina',
    valor: 21,
    unidade: 'dias',
    fonteId: 'Portugal',
    atualizadoEm: '2026-12-18',
    status: 'confirmado',
    obs: 'Sozinho não basta para quem vem do Brasil: há exame e prazo de 90 dias.',
  },
  taxaControleUmAnimalEur: {
    id: 'taxaControleUmAnimalEur',
    valor: 43.17,
    unidade: 'EUR',
    fonteId: 'Portugal',
    atualizadoEm: '2026-12-18',
    status: 'confirmado',
    obs: 'Publicado pela DGAV para um animal no mesmo controle; sujeito a atualização.',
  },
  taxaControleDoisOuMaisEur: {
    id: 'taxaControleDoisOuMaisEur',
    valor: 86.34,
    unidade: 'EUR',
    fonteId: 'Portugal',
    atualizadoEm: '2026-12-18',
    status: 'confirmado',
    obs: 'Dois ou mais no mesmo controle — não multiplicar por animal.',
  },
  tapCabineMaxKg: {
    id: 'tapCabineMaxKg',
    valor: 8,
    unidade: 'kg',
    companhia: 'TAP',
    fonteId: 'TAP',
    atualizadoEm: '2026-12-18',
    status: 'confirmado',
  },
  tapPoraoMaxKg: {
    id: 'tapPoraoMaxKg',
    valor: 45,
    unidade: 'kg',
    companhia: 'TAP',
    fonteId: 'TAP',
    atualizadoEm: '2026-12-18',
    status: 'confirmado',
    obs: 'Rotas usuais; há exceções de 32 kg. Confirmar no trecho.',
  },
  siacDiasPermanencia: {
    id: 'siacDiasPermanencia',
    valor: 120,
    unidade: 'dias',
    fonteId: 'SIAC',
    atualizadoEm: '2026-12-18',
    status: 'confirmado',
    obs: 'Orientar registro sem instruir a esperar até o dia 120.',
  },
}

/** Pontos de entrada aéreos — lista DGAV março/2026. */
export const PONTOS_ENTRADA_PET = [
  {
    id: 'lisboa',
    aeroporto: 'Lisboa',
    email: 'pcflisboaa@dgav.pt',
    telefone: '+351 919 551 607',
    encerradoDe: '00:00',
    encerradoAte: '06:00',
    fuso: 'Europe/Lisbon',
  },
  {
    id: 'porto',
    aeroporto: 'Porto',
    email: 'pcfportoa@dgav.pt',
    telefone: '+351 916 181 917',
    encerradoDe: '23:00',
    encerradoAte: '07:00',
    fuso: 'Europe/Lisbon',
  },
  {
    id: 'faro',
    aeroporto: 'Faro',
    email: 'pets.entrypoint.fao@dgav.pt',
    telefone: '+351 289 870 700',
    encerradoDe: null,
    encerradoAte: null,
    fuso: 'Europe/Lisbon',
  },
]

export function fontePet(id) {
  return FONTES_PET[id] || null
}

export function parametroPet(id) {
  return PARAMETROS_PET[id] || null
}

export function formatPetAtualizadoEm(iso) {
  if (!iso) return ''
  const [y, m, d] = String(iso).split('-').map(Number)
  if (!y || !m || !d) return iso
  return new Date(y, m - 1, d).toLocaleDateString('pt-BR')
}
