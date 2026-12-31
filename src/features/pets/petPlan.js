import {
  fontePet,
  formatPetAtualizadoEm,
  parametroPet,
  PONTOS_ENTRADA_PET,
} from '../../data/portugal'

const TASK_ORDER = [
  'carteira',
  'chip',
  'vacina',
  'exame',
  'prazo',
  'aviao',
  'cvi',
  'aviso',
  'chegada',
  'siac',
]

function parseIso(iso) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso || '')) return null
  const date = new Date(`${iso}T12:00:00`)
  return Number.isNaN(date.getTime()) ? null : date
}

function addDays(date, days) {
  const next = new Date(date.getTime())
  next.setDate(next.getDate() + days)
  return next
}

function addMonths(date, months) {
  const next = new Date(date.getTime())
  next.setMonth(next.getMonth() + months)
  return next
}

function labelDate(date) {
  if (!date) return ''
  return date.toLocaleDateString('pt-BR')
}

function daysBetween(a, b) {
  const ms = 24 * 60 * 60 * 1000
  return Math.round((b.getTime() - a.getTime()) / ms)
}

export function emptyPet(partial = {}) {
  return {
    id: partial.id || `pet_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
    name: '',
    species: '',
    speciesOther: '',
    birthOrAge: '',
    breed: '',
    shortSnout: '',
    assistance: '',
    weightKg: '',
    crateWeightKg: '',
    crateLengthCm: '',
    crateWidthCm: '',
    crateHeightCm: '',
    sameOwner: 'sim',
    travelWith: 'dono',
    ownerTravelDate: '',
    companionTravelDate: '',
    petCountGroup: 1,
    chip: '',
    chipDate: '',
    rabies: '',
    rabiesDate: '',
    rabiesValidUntil: '',
    rabiesDose: '',
    titer: '',
    titerCollectDate: '',
    titerLabOk: '',
    titerResultOk: '',
    euReturn: '',
    flightOrigin: '',
    flightConnection: '',
    flightArrivalAirport: 'lisboa',
    flightAirline: '',
    flightArrivalLocal: '',
    flightSeatConfirmed: '',
    cviStatus: '',
    formReady: false,
    archived: false,
    ...partial,
  }
}

export function petsFromAnswers(answers = {}) {
  const list = Array.isArray(answers.pets) ? answers.pets : []
  return list.map((pet) => emptyPet(pet)).filter((pet) => !pet.archived)
}

export function petDisplayName(pet) {
  const name = String(pet?.name || '').trim()
  return name || 'meu pet'
}

function filled(value) {
  return String(value || '').trim() !== ''
}

function positiveNumber(value) {
  const number = Number(String(value || '').replace(',', '.'))
  return Number.isFinite(number) && number > 0
}

function zeroOrPositive(value) {
  const raw = String(value || '').trim()
  if (!raw) return false
  const number = Number(raw.replace(',', '.'))
  return Number.isFinite(number) && number >= 0
}

export function isPetFormComplete(pet) {
  if (!pet) return false
  if (!['cao', 'gato', 'outro'].includes(pet.species)) return false
  if (pet.species === 'outro' && !filled(pet.speciesOther)) return false
  if (!filled(pet.birthOrAge)) return false
  if (!filled(pet.shortSnout) || !filled(pet.assistance)) return false
  if (!positiveNumber(pet.weightKg) || !zeroOrPositive(pet.crateWeightKg)) return false
  if (!filled(pet.chip) || !filled(pet.rabies) || !filled(pet.titer)) return false
  if (pet.rabies === 'sim' && (!filled(pet.rabiesDate) || !filled(pet.rabiesDose))) return false
  if (pet.titer === 'sim' && !filled(pet.titerCollectDate)) return false
  if (!filled(pet.flightArrivalAirport)) return false
  if (!['sim', 'nao', 'ainda'].includes(pet.flightSeatConfirmed)) return false
  return true
}

export function isPetFormReady(pet) {
  return Boolean(pet?.formReady) && isPetFormComplete(pet)
}

/** Só no servidor local, para testar o plano sem preencher a ficha. */
export const QUICK_PET_FORM_ON = import.meta.env.DEV

export function quickPetForm(pet = {}) {
  return {
    ...pet,
    name: pet.name || 'Luna',
    species: 'cao',
    speciesOther: '',
    birthOrAge: '3 anos',
    breed: pet.breed || 'SRD',
    shortSnout: 'nao',
    assistance: 'nao',
    weightKg: '12',
    crateWeightKg: '4',
    chip: 'sim',
    rabies: 'sim',
    rabiesDate: '2025-06-01',
    rabiesDose: 'reforco',
    titer: 'sim',
    titerCollectDate: '2025-07-15',
    flightArrivalAirport: pet.flightArrivalAirport || 'lisboa',
    flightSeatConfirmed: 'ainda',
    formReady: true,
  }
}

export function isPetPlanActive(answers = {}) {
  if (answers.pet !== 'sim') return false
  if (answers.petTake === 'nao') return false
  return answers.petTake === 'sim' || answers.petTake === 'ainda'
}

export function isPetSimulation(answers = {}) {
  return answers.pet === 'sim' && answers.petTake === 'ainda'
}

export function speciesNeedsDogCatFlow(pet) {
  return pet?.species === 'cao' || pet?.species === 'gato'
}

/** Linha do tempo: referência UE (90 dias) vs contagem antiga em meses. */
export function petTimeline(pet, now = new Date()) {
  const diasColeta = parametroPet('diasAposVacinaAteColeta')?.valor ?? 30
  const diasCert = parametroPet('diasAposColetaAteCertificadoUe')?.valor ?? 90
  const mesesBr = parametroPet('mesesAposColetaPdfBr')?.valor ?? 3
  const collect = parseIso(pet?.titerCollectDate)
  const vaccine = parseIso(pet?.rabiesDate)
  const trip = parseIso(pet?.ownerTravelDate) || parseIso(pet?.companionTravelDate)

  const events = []
  let earliestCertUe = null
  let earliestCertBr = null
  let missing = []

  if (vaccine) {
    events.push({ id: 'vacina', label: 'Vacina contra a raiva', date: vaccine, kind: 'real' })
    if (!collect && pet?.rabiesDose === 'primeira') {
      const earliestCollect = addDays(vaccine, diasColeta)
      events.push({
        id: 'coleta-estimada',
        label: `Primeira coleta possível (≈${diasColeta} dias após a vacina)`,
        date: earliestCollect,
        kind: 'estimada',
      })
    }
  } else {
    missing.push('a data da vacina contra a raiva')
  }

  if (collect) {
    events.push({ id: 'coleta', label: 'Coleta do exame de sangue', date: collect, kind: 'real' })
    earliestCertUe = addDays(collect, diasCert)
    earliestCertBr = addMonths(collect, mesesBr)
    events.push({
      id: 'cert-ue',
      label: `Primeira emissão estimada (UE: ${diasCert} dias após a coleta)`,
      date: earliestCertUe,
      kind: 'estimada',
    })
    events.push({
      id: 'cert-br',
      label: `Marco do material brasileiro antigo (${mesesBr} meses de calendário)`,
      date: earliestCertBr,
      kind: 'divergente',
    })
  } else {
    missing.push('a data da coleta do exame de sangue')
  }

  if (trip) {
    events.push({ id: 'viagem', label: 'Data de viagem informada', date: trip, kind: 'real' })
  }

  const laterCert =
    earliestCertUe && earliestCertBr
      ? earliestCertUe > earliestCertBr
        ? earliestCertUe
        : earliestCertBr
      : earliestCertUe || earliestCertBr

  let insufficient = false
  if (trip && laterCert && trip < laterCert) {
    insufficient = true
  }

  const elapsed = collect ? daysBetween(collect, now) : null
  const remainingUe = earliestCertUe ? Math.max(0, daysBetween(now, earliestCertUe)) : null

  return {
    events: events.sort((a, b) => a.date - b.date),
    earliestCertUe,
    earliestCertBr,
    laterCert,
    trip,
    insufficient,
    elapsed,
    remainingUe,
    missing,
    canCalculate: Boolean(collect),
    divergenciaTexto:
      earliestCertUe && earliestCertBr && labelDate(earliestCertUe) !== labelDate(earliestCertBr)
        ? 'A orientação brasileira disponível e a europeia usam contagens diferentes. Confirme a primeira data de emissão com o Ministério da Agricultura antes de fechar o voo.'
        : '',
    atualizadoEm: formatPetAtualizadoEm(parametroPet('diasAposColetaAteCertificadoUe')?.atualizadoEm),
  }
}

export function petCabinWeight(pet) {
  const petKg = Number(pet?.weightKg)
  const crateKg = Number(pet?.crateWeightKg)
  if (!Number.isFinite(petKg) || petKg <= 0) return null
  if (!Number.isFinite(crateKg) || crateKg < 0) return { petKg, crateKg: null, total: null, missingCrate: true }
  return { petKg, crateKg, total: petKg + crateKg, missingCrate: false }
}

export function petWeightAlert(pet) {
  const weights = petCabinWeight(pet)
  if (!weights || weights.missingCrate) {
    return { ok: false, text: 'Falta pesar a caixa.' }
  }
  const limPorao = parametroPet('tapPoraoMaxKg')?.valor ?? 45
  if (weights.total > limPorao) {
    return {
      ok: false,
      text: `Um animal de ${weights.petKg} kg em uma caixa de ${weights.crateKg} kg soma ${weights.total} kg. Se o limite daquele voo for ${limPorao} kg, o conjunto passa ${weights.total - limPorao} kg do limite. Confirme com a companhia.`,
    }
  }
  return { ok: true, text: `Conjunto: ${weights.total} kg (pet + caixa). Ainda é preciso confirmar a regra da companhia.` }
}

function clinicMessage(pet) {
  const nome = petDisplayName(pet)
  return `Olá! Vou me mudar do Brasil para Portugal com ${nome}. Podem conferir se o microchip é legível, quando foi registrado e se a vacinação contra a raiva está válida para essa viagem? Também preciso confirmar se já existe exame de anticorpos válido, qual laboratório é aceito e quando posso solicitar o certificado internacional. Tenho a carteira de vacinação para mostrar.`
}

function airlineMessage(pet) {
  const parts = [
    pet.flightOrigin ? `de ${pet.flightOrigin}` : '',
    pet.flightArrivalAirport ? `a ${pet.flightArrivalAirport}` : '',
    pet.ownerTravelDate || pet.companionTravelDate
      ? `em ${pet.ownerTravelDate || pet.companionTravelDate}`
      : '',
    pet.flightConnection ? `com conexão em ${pet.flightConnection}` : '',
  ].filter(Boolean)
  const route = parts.length ? parts.join(' ') : 'na rota ainda a confirmar'
  const species =
    pet.species === 'cao' ? 'cão' : pet.species === 'gato' ? 'gato' : pet.speciesOther || 'animal'
  const breed = pet.breed ? ` (${pet.breed})` : ''
  const weights = petCabinWeight(pet)
  const weightBits = []
  if (weights?.petKg) weightBits.push(`Ele pesa ${weights.petKg} kg`)
  if (weights?.crateKg != null) weightBits.push(`a caixa pesa ${weights.crateKg} kg`)
  if (weights?.total != null) weightBits.push(`o conjunto tem ${weights.total} kg`)
  const measures = [pet.crateLengthCm, pet.crateWidthCm, pet.crateHeightCm]
    .filter(Boolean)
    .join(' x ')
  return [
    `Olá! Vou ${route}.`,
    `Meu pet é ${species}${breed}.`,
    weightBits.length ? `${weightBits.join(' e ')}.` : '',
    measures ? `A caixa mede ${measures} cm (externas).` : '',
    'Vocês aceitam esse transporte em todos os trechos? Como reservo, qual o preço total e como recebo a confirmação?',
  ]
    .filter(Boolean)
    .join(' ')
}

function arrivalMessage(pet) {
  const ponto = PONTOS_ENTRADA_PET.find((row) => row.id === pet.flightArrivalAirport) || PONTOS_ENTRADA_PET[0]
  const when = pet.flightArrivalLocal || 'data e hora local a confirmar'
  return {
    subject: `Chegada com animal de companhia, voo a confirmar, ${when}`,
    body: `Olá! Chegarei a ${ponto.aeroporto} em ${when} com 1 animal de companhia vindo do Brasil. Encaminho o formulário e os comprovantes disponíveis. Podem confirmar o recebimento e indicar onde devo me apresentar para a conferência?`,
    email: ponto.email,
  }
}

function taskDefs(pet, answers, timeline) {
  const nome = petDisplayName(pet)
  const ueLabs = fontePet('UE')
  const mapa = fontePet('MAPA')
  const aviso = fontePet('Aviso')
  const contatos = fontePet('Contatos')
  const tap = fontePet('TAP')
  const siac = fontePet('SIAC')
  const dgav = fontePet('DGAV geral')
  const portugal = fontePet('Portugal')
  const otherSpecies = pet.species === 'outro'

  const commonDogCat = !otherSpecies

  return [
    {
      id: 'carteira',
      title: 'Separar a carteira de vacinação e falar com o veterinário',
      detail:
        'Procure a caderneta que a clínica preenche quando seu pet toma uma vacina. Procure “raiva” ou “antirrábica”. Se não entendeu as datas, não precisa adivinhar.',
      whatIs:
        'Procure a caderneta que a clínica preenche quando seu pet toma uma vacina. Ela pode estar guardada em casa ou com a clínica. Procure “raiva” ou “antirrábica”. Essa é a vacina que vamos conferir para a viagem.',
      whyHere: `Algumas etapas de ${nome} precisam começar meses antes do voo. A clínica ajuda a ler o histórico sem você precisar adivinhar.`,
      example: clinicMessage(pet),
      primaryAction: mapa?.url ? { label: 'Ver serviço do certificado (gov.br)', url: mapa.url } : null,
      copyModel: clinicMessage(pet),
      copyLabel: 'Copiar mensagem para a clínica',
      doneLabel: 'Conferi o histórico com a clínica',
      mandatory: commonDogCat,
    },
    {
      id: 'chip',
      title: 'Conferir o microchip',
      detail:
        'É uma pequena peça sob a pele. Quando o veterinário passa um leitor, aparece um número. O chip não mostra a localização no mapa.',
      whatIs:
        'É uma pequena peça colocada sob a pele do animal. Quando o veterinário passa um leitor, aparece um número que identifica aquele pet. O chip não mostra a localização dele no mapa.',
      whyHere:
        'Para a vacina contar para a viagem, a identificação precisa ter sido feita ou lida e registrada antes da vacina. Pode ser no mesmo dia, com a conferência do chip primeiro.',
      example:
        pet.chip === 'nao'
          ? 'Peça ao veterinário para conferir o que precisa ser regularizado. Por enquanto, não dá para calcular o prazo com uma vacina anterior ao chip sem essa conferência.'
          : 'Peça à clínica para ler o número e comparar com os documentos.',
      doneLabel: 'Identificação e sequência verificadas',
      links: portugal?.url ? [{ label: portugal.nome, url: portugal.url }] : [],
      mandatory: commonDogCat,
    },
    {
      id: 'vacina',
      title: 'Conferir a vacina contra a raiva',
      detail:
        'Vacina antirrábica é a vacina contra a raiva. Reforço é a dose seguinte que mantém a proteção. Confira data e validade com a clínica.',
      whatIs:
        'Vacina antirrábica é a vacina contra a raiva. Reforço é a dose seguinte que mantém a proteção dentro do prazo previsto.',
      whyHere:
        'Na primeira vacinação válida, a idade mínima costuma ser 12 semanas e há espera de pelo menos 21 dias após o esquema inicial. Para quem vem do Brasil, essa espera sozinha não basta: há também o exame e o prazo de 90 dias.',
      example:
        'Não some 21 dias e 30 dias em sequência como se fossem a mesma regra. Se o reforço atrasou, peça revisão como primeira vacinação para a regra de viagem.',
      doneLabel: 'Confirmei a vacina com a clínica',
      mandatory: commonDogCat,
    },
    {
      id: 'exame',
      title: 'Fazer ou conferir o exame de sangue',
      detail:
        'O nome desse exame é sorologia da raiva. Também pode aparecer “titulação de anticorpos”. Ele mede se o animal produziu defesas suficientes depois da vacina.',
      whatIs: [
        'O nome desse exame é sorologia da raiva. No documento, também pode aparecer “titulação de anticorpos”.',
        'Ele mede se o animal produziu defesas suficientes depois da vacina. O veterinário coleta o sangue e um laboratório autorizado faz a análise.',
      ],
      whyHere:
        'Se essa foi a primeira vacina válida, a coleta deve esperar pelo menos 30 dias. Peça o laudo e procure a data da coleta — é essa data que inicia a espera de 90 dias até a emissão do certificado.',
      example: `O resultado precisa ser igual ou superior a ${parametroPet('titerMinimoUiMl')?.valor ?? 0.5} UI/ml, unidade que aparece no laudo.`,
      primaryAction: ueLabs?.url
        ? { label: 'Ver laboratórios aceitos pela União Europeia', url: ueLabs.url }
        : null,
      doneLabel: 'Registrei a data da coleta e o resultado',
      mandatory: commonDogCat,
      hideForOther: true,
    },
    {
      id: 'prazo',
      title: 'Conferir se a data da viagem ainda é possível',
      detail: timeline.canCalculate
        ? timeline.insufficient
          ? `Mesmo com o histórico informado, o prazo do exame de ${nome} vai além da data escolhida. Veja outras datas antes de comprar ou remarcar.`
          : `Pela referência europeia, a primeira emissão estimada do certificado é ${labelDate(timeline.earliestCertUe)}.`
        : `Ainda não conseguimos calcular. Confira ${timeline.missing[0] || 'as datas'} na carteira ou no laudo.`,
      whatIs:
        'Na primeira viagem comum do Brasil, depois da coleta com resultado suficiente, precisam passar pelo menos 90 dias até a emissão do certificado oficial.',
      whyHere:
        'Se você começar com a primeira vacina válida, são pelo menos 30 dias até a coleta e mais 90 até a emissão. Ainda é preciso organizar os documentos e garantir a vaga no avião.',
      example: timeline.divergenciaTexto || undefined,
      timeline,
      doneLabel: 'Revisei a linha do tempo',
      mandatory: commonDogCat,
    },
    {
      id: 'aviao',
      title: 'Confirmar como o pet vai no avião',
      detail:
        'Na cabine, o pet viaja com você em bolsa ou caixa aprovada. No porão, em caixa própria. Não escolha só pelo peso do animal — some pet + caixa e confirme cada trecho.',
      whatIs: [
        'Na cabine, o pet viaja com você dentro de uma bolsa ou caixa aprovada. No porão, ele viaja em uma caixa própria em uma área separada autorizada pela companhia.',
        'Transporte como carga tem uma contratação diferente. Não escolha apenas pelo peso do animal.',
      ],
      whyHere: 'Esta tarefa pode começar no primeiro dia, em paralelo ao passaporte e à procura de trabalho.',
      example: petWeightAlert(pet).text,
      copyModel: airlineMessage(pet),
      copyLabel: 'Copiar mensagem para a companhia',
      primaryAction: tap?.url ? { label: 'Ver orientação da TAP (exemplo)', url: tap.url } : null,
      doneLabel: 'Vaga confirmada por escrito em todos os trechos',
      mandatory: true,
    },
    {
      id: 'cvi',
      title: 'Pedir o documento oficial para sair do Brasil',
      detail:
        'O atestado de saúde é da clínica. O Certificado Veterinário Internacional (CVI) é emitido pelo MAPA. Você precisa do processo oficial mesmo com o atestado.',
      whatIs: [
        'O atestado de saúde é o documento que o veterinário da clínica prepara depois de avaliar seu pet.',
        'O Certificado Veterinário Internacional, chamado CVI, é o documento oficial emitido pelo Ministério da Agricultura e Pecuária do Brasil (MAPA).',
      ],
      whyHere:
        'Para viagem aérea, desde a emissão do certificado até a fiscalização na entrada da UE não podem passar mais de 10 dias. Não mande emitir com meses de antecedência.',
      example: 'Estados: aguardando o momento certo → solicitei → correção solicitada → recebi e imprimi.',
      primaryAction: mapa?.url ? { label: 'Pedir o certificado no gov.br', url: mapa.url } : null,
      doneLabel: 'Recebi e imprimi o certificado',
      mandatory: commonDogCat,
    },
    {
      id: 'aviso',
      title: 'Avisar o aeroporto certo antes de chegar',
      detail:
        'A reserva da companhia não faz esse aviso. Se Portugal for a entrada na UE, envie por escrito com pelo menos 48 horas de antecedência em relação à chegada local.',
      whatIs:
        'Você precisa avisar a equipe que vai conferir o pet. A reserva da companhia aérea não faz esse aviso por você.',
      whyHere: 'O prazo conta a partir do horário local de chegada, não da decolagem no Brasil.',
      example: arrivalMessage(pet).body,
      primaryAction: aviso?.url ? { label: 'Baixar formulário oficial', url: aviso.url } : null,
      secondaryActions: contatos?.url
        ? [{ label: 'Ver contato do aeroporto', url: contatos.url }]
        : [],
      copyModel: `Assunto — ${arrivalMessage(pet).subject}\n\n${arrivalMessage(pet).body}`,
      copyLabel: 'Copiar modelo de mensagem',
      doneLabel: 'Enviei o aviso e guardei o comprovante',
      mandatory: true,
      ponto: PONTOS_ENTRADA_PET.find((row) => row.id === pet.flightArrivalAirport) || null,
    },
    {
      id: 'chegada',
      title: 'Apresentar o pet à equipe de chegada',
      detail:
        'Procure a equipe veterinária indicada pelo aeroporto antes de sair. Leve o pet, o certificado impresso e os comprovantes.',
      whatIs:
        'Quando desembarcar, procure a equipe veterinária indicada pelo aeroporto antes de sair. A equipe vai conferir a identificação e os documentos.',
      whyHere: `Em Portugal, a DGAV publica para o controle veterinário € ${parametroPet('taxaControleUmAnimalEur')?.valor} para um animal e € ${parametroPet('taxaControleDoisOuMaisEur')?.valor} para dois ou mais no mesmo controle, sujeitos a atualização. Não multiplique a segunda faixa por animal.`,
      example: 'Confira isenção aplicável a cães de assistência antes do cálculo.',
      doneLabel: 'Conferência realizada',
      mandatory: true,
    },
    {
      id: 'siac',
      title: 'Atualizar o registro depois da mudança',
      detail:
        'Em Portugal, leve os documentos a um veterinário local e pergunte pelo SIAC, o cadastro que liga a identificação do animal ao responsável.',
      whatIs:
        'O Sistema de Informação de Animais de Companhia, conhecido como SIAC, é o cadastro português que liga a identificação do animal ao responsável.',
      whyHere:
        'Para animais abrangidos vindos de fora com permanência igual ou superior a 120 dias, oriente o registro. Não espere chegar ao dia 120 para perguntar.',
      example: `Confirme por escrito se o imóvel aceita ${nome} antes de pagar.`,
      primaryAction: siac?.url ? { label: 'Ver o SIAC', url: siac.url } : null,
      doneLabel: 'Perguntei ao veterinário local sobre o SIAC',
      mandatory: true,
    },
  ].filter((task) => {
    if (otherSpecies && task.hideForOther) return false
    if (otherSpecies && ['chip', 'vacina', 'exame', 'prazo', 'cvi'].includes(task.id)) {
      return task.id === 'carteira' || task.id === 'aviao' || task.id === 'aviso' || task.id === 'chegada' || task.id === 'siac'
    }
    return true
  }).map((task) => {
    if (otherSpecies && task.id === 'carteira') {
      return {
        ...task,
        title: 'Conferir as regras da espécie com a DGAV e o MAPA',
        detail:
          'Cada espécie tem regras próprias. Aves, coelhos, furões e outros animais precisam de conferência própria. Não use o processo de cão ou gato.',
        whatIs: 'Cada espécie tem regras próprias. Qual é a espécie? Confira na DGAV e no Ministério da Agricultura.',
        primaryAction: dgav?.url ? { label: 'Abrir orientação da DGAV', url: dgav.url } : null,
        secondaryActions: mapa?.url ? [{ label: 'Ver serviço do MAPA', url: mapa.url }] : [],
      }
    }
    return task
  })
}

function petWaitUntil(task, pet, timeline, tasks, now) {
  const done = (id) => tasks.some((row) => row.id === id && row.done)
  const has = (id) => tasks.some((row) => row.id === id)
  if (task.id === 'exame') {
    if (pet.rabies !== 'sim') return 'a vacina contra a raiva'
    const vaccine = parseIso(pet.rabiesDate)
    if (!vaccine) return 'a data da vacina'
    if (pet.rabiesDose === 'primeira') {
      const earliest = addDays(vaccine, parametroPet('diasAposVacinaAteColeta')?.valor ?? 30)
      if (now < earliest) return labelDate(earliest)
    }
    return ''
  }
  if (task.id === 'prazo') {
    if (!timeline.canCalculate) return timeline.missing[0] || 'a data da coleta'
    return ''
  }
  if (task.id === 'cvi') {
    if (!timeline.canCalculate) return 'o exame de sangue'
    if (timeline.earliestCertUe && now < timeline.earliestCertUe) return labelDate(timeline.earliestCertUe)
    if (!timeline.trip) return 'a data da viagem'
    const openAt = addDays(timeline.trip, -10)
    if (now < openAt) return labelDate(openAt)
    return ''
  }
  if (task.id === 'aviso') {
    if (pet.flightSeatConfirmed !== 'sim') return 'a confirmação do voo'
    if (has('cvi') && !done('cvi')) return 'o certificado'
    return ''
  }
  if (task.id === 'chegada') {
    if (has('aviso') && !done('aviso')) return 'o aviso ao aeroporto'
    return ''
  }
  if (task.id === 'siac') return done('chegada') ? '' : 'a chegada em Portugal'
  return ''
}

export function buildPetTasks(pet, answers = {}, checks = {}, now = new Date()) {
  const timeline = petTimeline(pet, now)
  const simulation = isPetSimulation(answers)
  const defs = taskDefs(pet, answers, timeline)
  const tasks = defs.map((task) => {
    const checkId = `${pet.id}:${task.id}`
    return {
      ...task,
      checkId,
      petId: pet.id,
      petName: petDisplayName(pet),
      done: Boolean(checks[checkId]),
      mandatory: simulation ? false : Boolean(task.mandatory),
      stageTitle: `Viagem com ${petDisplayName(pet)}`,
      agora: false,
      adiantar: false,
      esperar: false,
      waitUntil: '',
    }
  })

  let hasNow = false
  for (const task of tasks) {
    if (task.done) continue
    const waitUntil = petWaitUntil(task, pet, timeline, tasks, now)
    if (waitUntil) {
      task.esperar = true
      task.waitUntil = waitUntil
      continue
    }
    if (!hasNow) {
      task.agora = true
      hasNow = true
      continue
    }
    task.adiantar = true
  }
  return tasks
}

export function petTaskProgress(answers = {}, checks = {}, now = new Date()) {
  const plan = buildPetsPlan(answers, checks, now)
  if (!plan.active) return { done: 0, total: 0, agora: 0, complete: false, pendingForm: false, next: null }
  const blocks = plan.pets.length
    ? plan.pets
    : [{ pet: emptyPet(), tasks: buildPetTasks(emptyPet(), answers, checks, now) }]
  const tasks = blocks.flatMap((block) => block.tasks)
  const done = tasks.filter((task) => task.done).length
  const total = tasks.length
  const pendingForm = !plan.pets.length || plan.pets.some((block) => !isPetFormReady(block.pet))
  const agora = pendingForm ? 1 : tasks.filter((task) => task.agora).length
  return {
    done,
    total,
    agora,
    complete: total > 0 && done === total && !pendingForm,
    pendingForm,
    next: plan.next,
  }
}

export function buildPetsPlan(answers = {}, checks = {}, now = new Date()) {
  if (!isPetPlanActive(answers)) {
    return { active: false, simulation: false, pets: [], next: null, sectionTitle: '' }
  }
  const pets = petsFromAnswers(answers)

  const petBlocks = pets.map((pet) => {
    const tasks = buildPetTasks(pet, answers, checks, now)
    const next = tasks.find((task) => task.agora) || null
    const timeline = petTimeline(pet, now)
    return {
      pet,
      tasks,
      next,
      timeline,
      title: `Viagem com ${petDisplayName(pet)}`,
    }
  })

  const next =
    petBlocks.map((block) => block.next).find(Boolean) ||
    null

  return {
    active: true,
    simulation: isPetSimulation(answers),
    pets: petBlocks,
    next,
    sectionTitle: petBlocks[0]?.title || 'Viagem com meu pet',
    atualizadoEm: formatPetAtualizadoEm(parametroPet('diasAposColetaAteCertificadoUe')?.atualizadoEm),
  }
}

export function petNextHomeCard(answers = {}, checks = {}, now = new Date()) {
  const plan = buildPetsPlan(answers, checks, now)
  if (!plan.active) return null
  const pendingForm = !plan.pets.length || plan.pets.some((block) => !isPetFormReady(block.pet))
  if (pendingForm) {
    const pet = plan.pets.find((block) => !isPetFormReady(block.pet))?.pet
    return {
      title: 'Preencher a ficha do pet',
      why: '',
      prazo: '',
      bloqueio: '',
      petName: pet ? petDisplayName(pet) : 'meu pet',
      task: null,
      simulation: plan.simulation,
    }
  }
  if (!plan.next) {
    return {
      title: 'Montar o plano do meu pet',
      why: '',
      prazo: '',
      bloqueio: '',
      petName: 'meu pet',
      task: null,
      simulation: plan.simulation,
    }
  }
  const block = plan.pets.find((row) => row.next?.id === plan.next.id) || plan.pets[0]
  const timeline = block?.timeline
  const blockers = []
  if (!timeline?.canCalculate) {
    blockers.push(
      timeline?.missing?.[0]
        ? `Falta ${timeline.missing[0]} para calcular o prazo.`
        : 'Ainda faltam datas do histórico para calcular o prazo.',
    )
  }
  if (timeline?.insufficient) {
    blockers.push('A data informada pode não comportar o prazo mínimo confirmado.')
  }
  if (!block?.pet?.flightSeatConfirmed || block.pet.flightSeatConfirmed !== 'sim') {
    blockers.push('Ainda não há confirmação escrita da vaga do pet no avião.')
  }
  return {
    title: plan.next.title,
    why: `Porque a preparação de ${plan.next.petName} corre em paralelo ao passaporte e à procura de trabalho.`,
    prazo: timeline?.earliestCertUe
      ? `Primeira emissão estimada do certificado (referência UE): ${labelDate(timeline.earliestCertUe)}.`
      : 'Ainda não conseguimos calcular uma data de certificado.',
    bloqueio: blockers[0] || 'Nada impede confirmar datas — ainda falta só concluir a tarefa.',
    petName: plan.next.petName,
    task: plan.next,
    simulation: plan.simulation,
  }
}

export { TASK_ORDER, PONTOS_ENTRADA_PET, labelDate }
