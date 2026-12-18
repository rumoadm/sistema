import { getPassportPostForCity } from '../../data/passportPosts'
import {
  SUSTAIN_OPTIONS,
  migrateSustainId,
  buscaEmpregoAjuda,
  canalEntregaTexto,
  prazoDecisaoTexto,
  parametro,
  centrosVfsParaUf,
  VFS_LOCALIZADOR_URL,
  EMB_BRASILIA_VISTOS_URL,
  fonteById,
} from '../../data/portugal'

export const states = [
  ['AC', 'Acre'],
  ['AL', 'Alagoas'],
  ['AP', 'Amapá'],
  ['AM', 'Amazonas'],
  ['BA', 'Bahia'],
  ['CE', 'Ceará'],
  ['DF', 'Distrito Federal'],
  ['ES', 'Espírito Santo'],
  ['GO', 'Goiás'],
  ['MA', 'Maranhão'],
  ['MT', 'Mato Grosso'],
  ['MS', 'Mato Grosso do Sul'],
  ['MG', 'Minas Gerais'],
  ['PA', 'Pará'],
  ['PB', 'Paraíba'],
  ['PR', 'Paraná'],
  ['PE', 'Pernambuco'],
  ['PI', 'Piauí'],
  ['RJ', 'Rio de Janeiro'],
  ['RN', 'Rio Grande do Norte'],
  ['RS', 'Rio Grande do Sul'],
  ['RO', 'Rondônia'],
  ['RR', 'Roraima'],
  ['SC', 'Santa Catarina'],
  ['SP', 'São Paulo'],
  ['SE', 'Sergipe'],
  ['TO', 'Tocantins'],
]

const stateName = Object.fromEntries(states)

const incomeLabel = {
  ate2: 'até R$ 2 mil',
  ate5: 'até R$ 5 mil',
  ate10: 'até R$ 10 mil',
  ate20: 'até R$ 20 mil',
  acima20: 'acima de R$ 20 mil',
  // Respostas antigas ainda no banco
  '10a20': 'R$ 10 a 20 mil',
  '20a30': 'R$ 20 a 30 mil',
  acima30: 'acima de R$ 30 mil',
}

const certLabel = {
  solteiro: 'Certidão de nascimento recente',
  casado: 'Certidão de casamento recente',
  uniao: 'Certidão de união estável ou de casamento recente',
  divorciado: 'Certidão de casamento com a averbação do divórcio',
  viuvo: 'Certidão de casamento com a averbação do óbito',
}

function choice(id, title, hint, options) {
  return { id, kind: 'choice', field: id, title, hint, options }
}

export function haveOptions(country, answers) {
  const options = []
  if (answers.passport === 'valido') {
    options.push({ id: 'passaporte', label: 'Passaporte válido por mais de 1 ano' })
  }
  options.push({ id: 'certidao', label: certLabel[answers.civil] || 'Certidão recente' })
  options.push({ id: 'diploma', label: 'Diploma em mãos' })
  if (country.code === 'PT') {
    options.push({ id: 'antecedentes', label: 'Certidão de antecedentes da Polícia Federal' })
  }
  options.push({ id: 'nada', label: 'Nada disso' })
  return options
}

export function stepsFor(country, answers) {
  const portugal = country.code === 'PT'
  const steps = [
    choice('passport', 'Você tem passaporte brasileiro?', 'Sem ele, ou com validade curta, este é o primeiro passo do plano.', [
      { id: 'nao', label: 'Não tenho' },
      { id: 'curto', label: 'Tenho, e vence em menos de 1 ano' },
      { id: 'valido', label: 'Tenho, válido por mais de 1 ano' },
    ]),
    {
      id: 'place',
      kind: 'place',
      title: 'Em qual cidade e estado você mora?',
      hint: 'A cidade indica o posto do passaporte, o consulado do seu estado e, mais para frente, a rota de voo.',
    },
    {
      id: 'name',
      kind: 'text',
      field: 'name',
      title: 'Qual é o seu nome completo?',
      hint:
        answers.passport === 'nao'
          ? 'Está igual no seu documento de identidade? O plano confere esse nome em todos os papéis.'
          : 'Está igual no passaporte? O plano confere esse nome em todos os papéis.',
      label: 'Nome completo',
    },
    choice('civil', 'Qual é o seu estado civil?', 'A resposta escolhe a certidão que entra no plano.', [
      { id: 'solteiro', label: 'Solteiro(a)' },
      { id: 'casado', label: 'Casado(a)' },
      { id: 'divorciado', label: 'Divorciado(a)' },
      { id: 'viuvo', label: 'Viúvo(a)' },
    ]),
  ]

  if (answers.civil === 'casado' || answers.civil === 'divorciado' || answers.civil === 'viuvo') {
    const nameChangeTitle = {
      casado: 'O seu nome mudou depois do casamento?',
      divorciado: 'O seu nome mudou depois do divórcio?',
      viuvo: 'O seu nome mudou depois de ficar viúvo(a)?',
    }[answers.civil]
    steps.push(
      choice('nameChange', nameChangeTitle, 'Se mudou, o plano confere se o documento já está no nome atual.', [
        { id: 'sim', label: 'Sim, o nome mudou' },
        { id: 'nao', label: 'Não, o nome não mudou' },
      ]),
    )
    if (answers.nameChange === 'sim') {
      const docWord = answers.passport === 'nao' ? 'documento de identidade' : 'passaporte'
      steps.push(
        choice(
          'nameDoc',
          `O ${docWord} já está com o seu nome alterado?`,
          `Se ficou no nome antigo, atualizar o ${docWord} vem antes de traduzir qualquer papel.`,
          [
            { id: 'antigo', label: `Ainda está no nome antigo` },
            { id: 'atual', label: `Já está no nome atual` },
          ],
        ),
      )
    }
  }

  steps.push(
    {
      id: 'identity',
      kind: 'identity',
      title: 'Data de nascimento e sexo no documento',
      hint: 'A idade e o sexo do documento definem a quitação militar na lista do passaporte.',
    },
    choice(
      'sustain',
      'Como você pretende se sustentar em Portugal?',
      'Escolha o que mais combina com a sua situação hoje. Você pode mudar depois.',
      SUSTAIN_OPTIONS.map(({ id, label }) => ({ id, label })),
    ),
  )

  const sustain = migrateSustainId(answers.sustain)

  if (sustain === 'emprego') {
    steps.push(
      choice(
        'jobKnown',
        'Já sabe em qual área pretende procurar emprego?',
        'Se já tiver a área em mente, o plano guarda. Se ainda não, pode seguir sem definir agora.',
        [
          { id: 'sim', label: 'Sim' },
          { id: 'nao', label: 'Não sei' },
        ],
      ),
    )
    if (answers.jobKnown === 'sim') {
      steps.push({
        id: 'job',
        kind: 'text',
        field: 'job',
        title: 'Em qual área você pretende procurar?',
        hint: 'Pode ser o ofício ou o setor. Essa busca entra no plano quando a rota abrir.',
        label: 'Área',
      })
    }
  }

  if (sustain === 'contrato') {
    steps.push(
      choice(
        'jobOfferDoc',
        'O que a empresa enviou?',
        'Separe o contrato ou a promessa. Conversa ou anúncio ainda não basta.',
        [
          { id: 'contrato', label: 'Contrato' },
          { id: 'promessa', label: 'Promessa assinada' },
          { id: 'manifestacao', label: 'Manifestação individualizada do empregador' },
          { id: 'conversa', label: 'Conversa informal' },
          { id: 'nada', label: 'Nada ainda' },
        ],
      ),
    )
  }

  if (sustain === 'outro' || sustain === 'indeciso') {
    steps.push({
      id: 'job',
      kind: 'text',
      field: 'job',
      title: 'O que você faz hoje?',
      hint: 'Compare o que cada caminho pede. Comece pela prova que você consegue reunir agora.',
      label: 'Profissão',
    })
  }

  if (sustain === 'empreender') {
    steps.push(
      choice(
        'ventureKnown',
        'Você já sabe com o que vai empreender?',
        'Se já tiver o negócio em mente, o plano guarda. Se ainda não, você escolhe o que quer estudar primeiro.',
        [
          { id: 'sim', label: 'Sim' },
          { id: 'nao', label: 'Ainda não' },
        ],
      ),
    )
    if (answers.ventureKnown === 'sim') {
      steps.push({
        id: 'venture',
        kind: 'text',
        field: 'venture',
        title: 'Com o que você vai empreender?',
        hint: 'Pode ser o ofício, o produto ou o tipo de negócio. O plano usa isso quando a rota de empreender abrir.',
      })
    }
    if (answers.ventureKnown === 'nao') {
      steps.push({
        id: 'ventureExplore',
        kind: 'picks',
        field: 'ventureExplore',
        title: 'Quais caminhos você quer estudar primeiro?',
        hint: 'Marque um ou mais. O plano traz o estudo dessas opções; depois você aprofunda o que fizer sentido.',
        options: [
          { id: 'servicos', label: 'Serviços locais (salão, estética, limpeza, reformas…)' },
          { id: 'comida', label: 'Comida e bebida' },
          { id: 'comercio', label: 'Comércio ou loja' },
          { id: 'digital', label: 'Negócio digital ou online' },
          { id: 'descobrir', label: 'Ainda quero descobrir do zero' },
        ],
      })
    }
  }

  steps.push(
    choice(
      'reserve',
      `Você tem ou pretende ter uma reserva de emergência para passar um tempo em ${country.name}?`,
      'É o dinheiro para se manter nos primeiros meses. Ajuda a organizar a meta sem apertar o calendário sem necessidade.',
      [
        { id: 'tenho', label: 'Já tenho' },
        { id: 'pretendo', label: 'Pretendo juntar' },
        { id: 'nao', label: 'Ainda não' },
      ],
    ),
    choice(
      'income',
      'Qual é a sua renda mensal?',
      'Recomendamos responder: com a renda, conseguimos te ajudar a organizar as finanças junto com a reserva de emergência. Se preferir, pode pular.',
      [
        { id: 'ate2', label: 'Até R$ 2 mil' },
        { id: 'ate5', label: 'Até R$ 5 mil' },
        { id: 'ate10', label: 'Até R$ 10 mil' },
        { id: 'ate20', label: 'Até R$ 20 mil' },
        { id: 'acima20', label: 'Acima de R$ 20 mil' },
        { id: 'pular', label: 'Prefiro não dizer' },
      ],
    ),
  )

  if (answers.income && answers.income !== 'pular') {
    steps.push(
      choice(
        'saveMonth',
        'Hoje, após pagar suas contas e despesas, você já consegue guardar alguma coisa?',
        'Isso ajuda a ver o ritmo da reserva de emergência no mês.',
        [
          { id: 'sim', label: 'Sim, consigo guardar' },
          { id: 'as-vezes', label: 'Às vezes' },
          { id: 'nao', label: 'Ainda não' },
        ],
      ),
    )
  }

  if (answers.sustain === 'estudo' || answers.sustain === 'remoto') {
    steps.push({
      id: 'education',
      kind: 'education',
      title: 'Qual é a sua formação?',
      hint: 'Curso superior ou acima coloca apostila, tradução e reconhecimento no plano, depois da conferência do nome.',
    })
  }

  steps.push(
    choice(
      'ticket',
      'Você por acaso já comprou a passagem aérea?',
      'Se já tiver bilhete, o plano usa a data da ida e pula a pergunta de quando pretende ir.',
      [
        { id: 'sim', label: 'Sim' },
        { id: 'nao', label: 'Não' },
      ],
    ),
  )

  if (answers.ticket === 'sim') {
    steps.push({
      id: 'ticketDate',
      kind: 'ticketDate',
      title: 'Qual é a data da ida?',
      hint: 'Com a passagem comprada, essa data organiza o calendário do plano.',
    })
  } else if (answers.ticket === 'nao') {
    steps.push({
      id: 'when',
      kind: 'when',
      title: 'Quando você quer se mudar?',
      hint: 'O prazo ordena a lista. Sem data, o plano não aperta o calendário. Se já tiver o dia, informe.',
      options: [
        { id: '6m', label: 'Até 6 meses' },
        { id: '12m', label: '6 a 12 meses' },
        { id: '2a', label: '1 a 2 anos' },
        { id: 'data', label: 'Data específica' },
        { id: 'sem-data', label: 'Ainda sem data' },
      ],
    })
  }

  steps.push({
    id: 'have',
    kind: 'have',
    title: 'Marque quais dos documentos você já tem?',
    hint: 'Pode marcar mais de um. O que estiver marcado nasce concluído no plano.',
  })

  steps.push(
    choice('pet', 'Você tem um pet?', 'Se for levar, o plano inclui o que costuma faltar: microchip, vacinas e o certificado zoossanitário.', [
      { id: 'sim', label: 'Sim' },
      { id: 'nao', label: 'Não' },
    ]),
  )
  if (answers.pet === 'sim') {
    steps.push(
      choice(
        'petTake',
        'Pretende levá-lo na mudança?',
        'Levar pet muda prazo e custo. Se ainda não souber, o plano deixa o passo em aberto.',
        [
          { id: 'sim', label: 'Sim, pretendo levar' },
          { id: 'nao', label: 'Não' },
          { id: 'ainda', label: 'Ainda não sei' },
        ],
      ),
    )
  }

  if (portugal) {
    steps.push({
      id: 'party',
      kind: 'party',
      title: 'Quem vai com você?',
      hint: 'Cada pessoa ganha passaporte no plano. Filho que não viaja com os dois pais precisa de autorização.',
    })

    if (answers.party === 'conjuge' || answers.party === 'ambos') {
      steps.push(
        choice(
          'partnerPassport',
          'Quem vai com você tem passaporte brasileiro?',
          'Marido, esposa ou companheiro(a) precisa do próprio passaporte. Sem ele, esse passo entra no plano.',
          [
            { id: 'nao', label: 'Não tem' },
            { id: 'curto', label: 'Tem, e vence em menos de 1 ano' },
            { id: 'valido', label: 'Tem, válido por mais de 1 ano' },
          ],
        ),
        choice(
          'partnerName',
          'O nome no documento de quem vai junto está correto?',
          'Tem que bater com a certidão de casamento ou união. Se mudou de nome e o passaporte ficou antigo, atualize antes.',
          [
            { id: 'ok', label: 'Sim, está igual e correto' },
            { id: 'diferente', label: 'Não, está diferente ou desatualizado' },
            { id: 'nao-sei', label: 'Ainda não conferei' },
          ],
        ),
      )
    }

    if (answers.party === 'filhos' || answers.party === 'ambos') {
      steps.push(
        choice(
          'kidsPassport',
          'Os filhos que vão já têm passaporte?',
          'Cada filho precisa do próprio. Se algum não tem, o plano inclui emitir.',
          [
            { id: 'todos', label: 'Todos já têm' },
            { id: 'alguns', label: 'Alguns têm, outros não' },
            { id: 'nenhum', label: 'Nenhum tem ainda' },
          ],
        ),
        choice(
          'kidsName',
          'O nome no documento de cada filho está correto?',
          'Tem que ser igual ao da certidão de nascimento. Divergência trava emissão e pedido.',
          [
            { id: 'ok', label: 'Sim, está correto' },
            { id: 'diferente', label: 'Há divergência em algum' },
            { id: 'nao-sei', label: 'Ainda não conferi' },
          ],
        ),
      )
    }

    steps.push(
      choice(
        'cdam',
        'Você já tem o certificado de saúde para Portugal?',
        'É o CDAM (antigo PB4): um documento gratuito do Ministério da Saúde do Brasil que ajuda no atendimento médico em Portugal. Quase ninguém tem no começo. Se não tiver, o plano inclui pedi-lo ou contratar um seguro de viagem.',
        [
          { id: 'tenho', label: 'Já tenho' },
          { id: 'nao', label: 'Ainda não' },
          { id: 'nao-sei', label: 'Não sei o que é' },
        ],
      ),
      choice('descent', 'Você tem pai, mãe, avô ou avó portuguesa?', 'Pai ou mãe é um caminho. Avô ou avó é outro. Bisavô não abre os dois. O plano não promete cidadania.', [
        { id: 'pais', label: 'Sim, pai ou mãe' },
        { id: 'avos', label: 'Sim, avô ou avó' },
        { id: 'distante', label: 'Só bisavô ou alguém mais distante' },
        { id: 'nao', label: 'Não' },
        { id: 'nao-sei', label: 'Não sei' },
      ]),
    )
    if (answers.descent === 'pais' || answers.descent === 'avos') {
      steps.push(
        choice('certificate', 'Você já tem a certidão de nascimento dessa pessoa?', 'Sem a certidão, ela vem antes do pedido de nacionalidade.', [
          { id: 'tenho', label: 'Já tenho' },
          { id: 'nao', label: 'Ainda não' },
        ]),
      )
    }
  }

  return steps
}

export function ageAt(iso, now) {
  if (!iso) return null
  const born = new Date(`${iso}T12:00:00`)
  if (Number.isNaN(born.getTime())) return null
  let age = now.getFullYear() - born.getFullYear()
  const month = now.getMonth() - born.getMonth()
  if (month < 0 || (month === 0 && now.getDate() < born.getDate())) age -= 1
  return age
}

export function stepReady(step, answers, now) {
  if (step.kind === 'choice') return Boolean(answers[step.field])
  if (step.kind === 'text') return String(answers[step.field] || '').trim().length >= 3
  if (step.kind === 'place') return String(answers.city || '').trim().length >= 2 && Boolean(answers.state)
  if (step.kind === 'identity') {
    const age = ageAt(answers.birth, now)
    return age != null && age >= 0 && age < 120 && Boolean(answers.sex)
  }
  if (step.kind === 'education') {
    const years = Number(answers.years)
    return (
      Boolean(answers.education) &&
      String(answers.area || '').trim().length >= 2 &&
      String(answers.years || '') !== '' &&
      years >= 0 &&
      years <= 60
    )
  }
  if (step.kind === 'when') {
    if (!answers.when) return false
    if (answers.when !== 'data') return true
    return Boolean(answers.moveDate) && isMoveDate(answers.moveDate, now)
  }
  if (step.kind === 'ticketDate') {
    return Boolean(answers.moveDate) && isMoveDate(answers.moveDate, now)
  }
  if (step.kind === 'have') return Array.isArray(answers.have) && answers.have.length > 0
  if (step.kind === 'picks') {
    return Array.isArray(answers[step.field]) && answers[step.field].length > 0
  }
  if (step.kind === 'party') {
    if (!answers.party) return false
    if (answers.party === 'filhos' || answers.party === 'ambos') {
      const kids = Number(answers.kids)
      return kids >= 1 && kids <= 8
    }
    return true
  }
  return false
}

function has(answers, id) {
  return Array.isArray(answers.have) && answers.have.includes(id)
}

function placeOf(answers) {
  const city = String(answers.city || '').trim()
  const state = stateName[answers.state] || answers.state || ''
  return state ? `${city}, ${state}` : city
}

export function buildPlan(country, answers, now, options = {}) {
  const steps = []
  const notes = []
  const place = placeOf(answers)
  const portugal = country.code === 'PT'
  const finance = options.finance || null
  const name = String(answers.name || '').trim()
  const age = ageAt(answers.birth, now)
  const oldName = answers.nameDoc === 'antigo' || answers.nameChange === 'sim-antigo'
  const cert = certLabel[answers.civil] || 'Certidão'
  const needsMilitary = answers.sex === 'masculino' && age != null && age >= 19 && age <= 45
  const passportPending = answers.passport !== 'valido' || oldName

  // Pré-requisitos do atendimento na PF vêm antes do passaporte.
  steps.push({
    id: 'certidao',
    title: 'Conferir se você precisa de uma certidão',
    detail:
      'Certidão é o papel do cartório (nascimento, casamento…). Abra a lista da Polícia Federal e veja se o seu caso pede alguma. Se você mudou de nome, pode precisar da que mostra essa mudança.',
    done: has(answers, 'certidao'),
  })

  steps.push({
    id: 'nome',
    title: name ? `Conferir como seu nome aparece nos documentos` : 'Conferir como seu nome aparece nos documentos',
    detail: name
      ? `Coloque a identidade e a certidão lado a lado. Compare nome, sobrenomes e data de nascimento com a referência “${name}”. Se já tiver passaporte, confira também.`
      : 'Coloque a identidade e a certidão lado a lado. Compare seu nome, sobrenomes e data de nascimento. Se já tiver passaporte, confira também.',
    done: !oldName && has(answers, 'certidao') && answers.passport === 'valido',
  })

  if (needsMilitary) {
    steps.push({
      id: 'militar',
      title: 'Conferir sua situação com o serviço militar',
      detail:
        'Para pedir o passaporte, você precisa estar em dia com o serviço militar. Isso não significa que você precisava ter servido no Exército. A Polícia Federal normalmente verifica a situação pelo sistema.',
      done: false,
    })
  }

  if (answers.passport === 'nao' && oldName) {
    steps.push({
      id: 'passaporte',
      title: 'Emitir o passaporte já no nome atual',
      detail: `Com certidão e nome conferidos, agende em ${place}. O posto da região aparece na ajuda do passo.`,
      done: false,
    })
  } else if (oldName) {
    steps.push({
      id: 'passaporte',
      title: 'Atualizar o passaporte para o nome atual',
      detail: `Leve ${cert.toLowerCase()} ao agendamento em ${place}. Enquanto o passaporte estiver no nome antigo, tradução e pedido ficam para depois.`,
      done: false,
    })
  } else if (answers.passport === 'nao') {
    steps.push({
      id: 'passaporte',
      title: 'Emitir o passaporte na Polícia Federal',
      detail: `Agende a partir de ${place} depois de separar os documentos da lista. O posto da região entra na ajuda do passo.`,
      done: false,
    })
  } else if (answers.passport === 'curto') {
    steps.push({
      id: 'passaporte',
      title: 'Renovar o passaporte antes do pedido',
      detail: portugal
        ? `O visto pede validade de mais de 3 meses além da estada. O plano renova quando falta menos de 1 ano. Agende em ${place}.`
        : `Agende a renovação em ${place}. O posto da região entra na ajuda do passo.`,
      done: false,
    })
  } else {
    steps.push({
      id: 'passaporte',
      title: 'Passaporte válido',
      detail: portugal
        ? 'Válido por mais de 1 ano. No visto, a regra é mais de 3 meses além da estada prevista.'
        : 'Válido por mais de 1 ano. Este passo começa concluído.',
      done: true,
    })
  }

  const sustain = migrateSustainId(answers.sustain)
  const markedDiploma = has(answers, 'diploma')
  const superior = answers.education === 'superior' || answers.education === 'pos'
  const needsDiplomaWork = (sustain === 'estudo' || sustain === 'remoto') && superior
  if (markedDiploma || needsDiplomaWork) {
    const area = String(answers.area || '').trim()
    const years = answers.years ? `${answers.years} anos de experiência` : ''
    steps.push({
      id: 'diploma',
      title: markedDiploma
        ? 'Guardar seu diploma e conferir se vai precisar dele'
        : 'Conferir apostila, reconhecimento ou tradução do diploma',
      detail: markedDiploma
        ? 'Você já tem o diploma. Guarde o original e uma cópia legível. Antes de gastar, pergunte à empresa, faculdade ou entidade da profissão quais documentos ela aceita.'
        : [area, years, 'Antes de gastar com tradução ou reconhecimento, confirme o que o destino realmente pede.'].filter(Boolean).join('. '),
      done: markedDiploma && !oldName,
    })
  }

  if (sustain === 'estudo') {
    steps.push({
      id: 'rota',
      title: 'Conseguir o aceite de uma instituição',
      detail: `O visto de estudo para ${country.name} não começa antes do aceite. O Rumo não promete o visto.`,
      done: false,
    })
  } else if (sustain === 'remoto') {
    steps.push({
      id: 'rota',
      title: 'Organizar comprovantes de trabalho remoto',
      detail: `Este caminho é para quem já trabalha para clientes ou empregador fora de ${country.name}. Confira a comprovação da renda na ficha — sem prometer aprovação.`,
      done: false,
    })
  } else if (sustain === 'contrato') {
    const offer = answers.jobOfferDoc
    if (offer === 'conversa' || offer === 'nada' || !offer) {
      steps.push({
        id: 'rota',
        title: 'Preparação da busca',
        detail:
          'Sem documento da empresa, organize o currículo, as candidaturas e só depois confira o documento que a empresa puder emitir. Não protocolar visto de procura.',
        done: false,
      })
    } else {
      steps.push({
        id: 'rota',
        title: 'Conferir documento da empresa',
        detail:
          'Separe o contrato ou a promessa. A lista também prevê manifestação individualizada em casos específicos — confirme o enquadramento com a VFS.',
        done: false,
      })
    }
  } else if (sustain === 'empreender') {
    const idea = String(answers.venture || '').trim()
    const explore = ventureExploreLabels(answers.ventureExplore)
    if (answers.ventureKnown === 'sim' && idea) {
      steps.push({
        id: 'rota',
        title: `Organizar meu projeto: ${idea}`,
        detail: 'Separe o capital do negócio dos meios de sustento. Confira a ficha D2 — sem inventar investimento mínimo.',
        done: false,
      })
    } else {
      steps.push({
        id: 'rota',
        title: 'Estudar opções de empreender',
        detail: explore.length
          ? `Comece por: ${explore.join(', ')}. Depois aprofunde o caminho escolhido.`
          : `Escolha um caminho de negócio para estudar em ${country.name}.`,
        done: false,
      })
    }
  } else if (sustain === 'emprego') {
    const job = String(answers.job || '').trim()
    const busca = buscaEmpregoAjuda()
    steps.push({
      id: 'rota',
      title: 'Procurar vagas ainda no Brasil',
      detail: job
        ? `Você pode começar do Brasil, mesmo enquanto espera o passaporte. Área em vista: ${job}. ${busca.texto}`
        : `Você pode começar do Brasil, mesmo enquanto espera o passaporte. ${busca.texto}`,
      done: false,
    })
  } else if (sustain === 'independente') {
    steps.push({
      id: 'rota',
      title: 'Pedir proposta por escrito',
      detail:
        'Separe contrato de sociedade, contrato de serviços ou proposta escrita. Sem prova, peça proposta por escrito antes de avançar o pedido.',
      done: false,
    })
  } else if (sustain === 'rendimentos') {
    steps.push({
      id: 'rota',
      title: 'Listar minhas fontes de renda',
      detail:
        'Mostre quanto recebe e como terá acesso ao dinheiro em Portugal. Uma reserva isolada não demonstra recebimento regular.',
      done: false,
    })
  } else if (sustain === 'familia') {
    steps.push({
      id: 'rota',
      title: 'Revisar cada familiar',
      detail:
        'Confira se o acompanhamento ou o reagrupamento cabe no seu caso. Não pressupor que o sustento do titular define o visto de todos.',
      done: false,
    })
  } else {
    const job = String(answers.job || '').trim()
    steps.push({
      id: 'rota',
      title: 'Comparar caminhos possíveis',
      detail: job
        ? `Você trabalha como ${job}. Compare o que cada caminho pede e comece pela prova que consegue reunir agora.`
        : 'Compare o que cada caminho pede. Comece pela prova que você consegue reunir agora. Ver outras categorias na VFS.',
      done: false,
    })
  }

  if (portugal) {
    steps.push({
      id: 'escolher-cidade',
      title: 'Escolher uma cidade para começar',
      detail:
        'Compare quanto custaria morar e se deslocar em cada cidade. Um quarto é uma acomodação dentro de um imóvel. Um T1 é um imóvel com um quarto. Compare opções do mesmo tipo.',
      done: false,
    })
  }

  if (portugal) {
    if (age == null || age >= 16) {
      steps.push({
        id: 'antecedentes',
        title: 'Emitir antecedentes perto da entrega',
        detail: (() => {
          const pfDias = parametro('antecedentesValidadePfDias')?.valor ?? 90
          const vfsDias = parametro('antecedentesJanelaVfsDias')?.valor ?? 30
          return `A emissão online da PF é gratuita. A certidão vale ${pfDias} dias. A orientação da VFS para longa duração é apresentar documento emitido nos últimos ${vfsDias} dias e apostilado. Planeje pela janela mais curta e confira a ficha do seu visto.`
        })(),
        done: has(answers, 'antecedentes'),
      })
    }

    if (answers.cdam === 'tenho') {
      steps.push({
        id: 'cdam',
        title: 'Levar o CDAM',
        detail: 'Com residência, valide o certificado num centro de saúde para obter o número de utente.',
        done: true,
      })
    } else {
      steps.push({
        id: 'cdam',
        title: 'Pedir o CDAM ou contratar o seguro',
        detail:
          'Brasileiro pede o CDAM no Ministério da Saúde, com RG, CPF, passaporte válido e comprovante de residência. Sem ele, inclua um seguro com assistência médica urgente e repatriamento.',
        done: false,
      })
    }

    if (answers.descent === 'pais' || answers.descent === 'avos') {
      const who = answers.descent === 'pais' ? 'do pai ou da mãe' : 'sua, do seu pai ou da sua mãe, e do avô ou da avó'
      steps.push({
        id: 'cidadania',
        title: answers.descent === 'pais' ? 'Declarar a nacionalidade como filho de português' : 'Reunir o pedido como neto de português',
        detail:
          answers.certificate === 'tenho'
            ? `A certidão ${who} já está em mãos. O visto de residência continua até a nacionalidade ser concedida.`
            : `Primeiro, a certidão de nascimento ${who}, apostilada e traduzida se for brasileira. O visto continua em paralelo.`,
        done: false,
      })
    } else if (answers.descent === 'nao-sei') {
      steps.push({
        id: 'cidadania',
        title: 'Descobrir quem na família é português',
        detail: 'Pergunte se foi pai, mãe, avô ou avó. A lista de certidões só aparece depois dessa resposta.',
        done: false,
      })
    }

    if (answers.party === 'conjuge' || answers.party === 'ambos') {
      const partnerReady = answers.partnerPassport === 'valido' && answers.partnerName === 'ok'
      steps.push({
        id: 'conjuge',
        title:
          answers.partnerPassport === 'nao'
            ? 'Emitir o passaporte de quem vai junto'
            : answers.partnerPassport === 'curto'
              ? 'Renovar o passaporte de quem vai junto'
              : answers.partnerName === 'diferente'
                ? 'Atualizar o nome no documento de quem vai junto'
                : 'Conferir passaporte e nome de quem vai junto',
        detail: partnerReady
          ? 'Passaporte válido e nome conferido. Guarde na mesma pasta do seu pedido.'
          : 'Marido, esposa ou companheiro(a) precisa do próprio passaporte e do nome igual ao da certidão.',
        done: partnerReady,
      })
    }
    if (answers.party === 'filhos' || answers.party === 'ambos') {
      const kids = Number(answers.kids)
      const kidsReady = answers.kidsPassport === 'todos' && answers.kidsName === 'ok'
      const kidsLabel = kids === 1 ? 'do filho' : kids > 1 ? `dos ${kids} filhos` : 'dos filhos'
      steps.push({
        id: 'filhos',
        title:
          answers.kidsPassport === 'nenhum' || answers.kidsPassport === 'alguns'
            ? `Emitir o passaporte ${kidsLabel}`
            : answers.kidsName === 'diferente'
              ? 'Corrigir o nome nos documentos dos filhos'
              : `Conferir passaporte e nome ${kidsLabel}`,
        detail: kidsReady
          ? 'Passaportes e nomes conferidos. Se algum filho não viajar com os dois pais, providencie a autorização.'
          : 'Cada filho precisa de passaporte próprio e nome igual ao da certidão. Sem os dois pais na viagem, falta autorização.',
        done: kidsReady,
      })
    }

    const vfs = centrosVfsParaUf(answers.state)
    steps.push({
      id: 'consulado',
      title: 'Conferir como entregar meu pedido',
      detail: `${canalEntregaTexto()} ${vfs.texto}`,
      done: false,
    })
  }

  if (answers.pet === 'sim' && (answers.petTake === 'sim' || answers.petTake === 'ainda')) {
    steps.push({
      id: 'pet',
      title: answers.petTake === 'ainda' ? 'Decidir se o pet vai junto' : 'Preparar a viagem do pet',
      detail:
        answers.petTake === 'ainda'
          ? 'Se for levar, reserve prazo para microchip, vacinas e certificado zoossanitário.'
          : 'Microchip, vacinas em dia e certificado zoossanitário costumam ser pedidos. Confira as regras do destino e da companhia aérea.',
      done: false,
    })
  }

  if (answers.reserve === 'tenho') {
    steps.push({
      id: 'reserva-saldo',
      title: 'Anotar quanto você já tem na reserva',
      detail: 'Saber o valor de hoje ajuda a ver o que ainda falta para os primeiros meses no destino.',
      done: false,
    })
    steps.push({
      id: 'reserva-meta',
      title: 'Conferir se a reserva cobre a meta',
      detail: 'Compare o que você já tem com o custo dos primeiros meses. Se faltar, defina quanto ainda precisa juntar.',
      done: false,
    })
  } else {
    steps.push({
      id: 'reserva-meta',
      title: 'Definir a meta da reserva de emergência',
      detail:
        answers.reserve === 'pretendo'
          ? 'É o dinheiro para se manter nos primeiros meses. Escolha um valor que caiba no seu prazo de mudança.'
          : 'Comece por uma meta simples para os primeiros meses no destino. A reserva organiza o ritmo da mudança.',
      done: false,
    })
  }

  if (answers.reserve === 'tenho' && answers.saveMonth && answers.saveMonth !== 'nao') {
    steps.push({
      id: 'reserva-mensal',
      title: 'Manter o ritmo de guardar',
      detail: 'Mesmo com reserva, continuar guardando um pouco por mês ajuda se a mudança atrasar ou o custo subir.',
      done: false,
    })
  } else if (answers.reserve !== 'tenho') {
    if (answers.saveMonth === 'sim') {
      steps.push({
        id: 'reserva-mensal',
        title: 'Transformar o que sobra em meta mensal',
        detail: 'Você já consegue guardar depois das contas. Fixe um valor por mês até chegar na meta da reserva.',
        done: false,
      })
    } else if (answers.saveMonth === 'as-vezes') {
      steps.push({
        id: 'reserva-mensal',
        title: 'Criar um valor pequeno e fixo no mês',
        detail: 'Você guarda às vezes. Um valor baixo e constante costuma funcionar melhor do que esperar sobrar muito.',
        done: false,
      })
    } else if (answers.saveMonth === 'nao') {
      steps.push({
        id: 'reserva-mensal',
        title: 'Revisar despesas para abrir espaço de guardar',
        detail: 'Ainda não sobra no mês. Antes de apertar a meta da mudança, veja o que dá para ajustar nas contas.',
        done: false,
      })
    } else {
      steps.push({
        id: 'reserva-mensal',
        title: 'Definir quanto guardar por mês',
        detail: 'Com a meta na mão, escolha um valor mensal que caiba na sua renda até a mudança.',
        done: false,
      })
    }
  }

  if (finance) {
    const pace = financePace(finance, answers, now)
    if (pace?.tight) {
      steps.push({
        id: 'juntar-mais',
        title: 'Montar um plano para juntar mais',
        detail:
          'No ritmo atual a meta não fecha até a ida. Abra a ajuda “Juntar mais para a viagem” para vender, bicos e renda extra.',
        done: false,
      })
    }
  }

  if (portugal) {
    steps.push({
      id: 'meios',
      title: 'Descobrir como comprovar seu sustento',
      detail:
        'Uma coisa é o dinheiro que você quer levar. Outra é o que precisa mostrar no pedido de visto para explicar como vai se manter. Confira os critérios da sua categoria na lista oficial.',
      done: false,
    })
  }

  const soon =
    answers.when === '6m' || (answers.when === 'data' && isWithinMonths(answers.moveDate, now, 6))
  const ticketBought = answers.ticket === 'sim' && Boolean(answers.moveDate)

  steps.push(
    ticketBought
      ? {
          id: 'passagem',
          title: `Conferir sua passagem e a data da viagem`,
          detail: `Sua passagem está comprada${answers.moveDate ? ` para ${dateLabel(answers.moveDate)}` : ''}. Confira passageiros, bagagem, código da reserva e condições para mudar o voo.`,
          done: false,
        }
      : {
          id: 'passagem',
          title: `Comprar passagem aérea para ${country.name}`,
          detail: soon
            ? 'Pesquise preços enquanto se organiza. Se precisar de visto, espere o passaporte com o visto antes de comprar.'
            : 'Pesquise preços com calma. Se precisar de visto, espere o passaporte com o visto antes de comprar.',
          done: false,
        },
  )

  if (portugal) {
    steps.push(
      {
        id: 'aima',
        title: 'Ver meu atendimento de residência',
        detail:
          'A Agência para a Integração, Migrações e Asilo, conhecida como AIMA, cuida de processos de residência. Procure o link nas observações do visto.',
        done: false,
      },
      {
        id: 'morada',
        title: 'Guardar o comprovante de onde vou morar',
        detail:
          'Em Portugal, morada quer dizer endereço. Guarde contrato e recibos. Antes de transferir dinheiro, confirme o imóvel e quem pode alugá-lo.',
        done: false,
      },
      {
        id: 'numeros',
        title: 'Pedir meus números de identificação',
        detail:
          'O número fiscal (NIF) identifica você nas Finanças. O NISS identifica você na previdência. O número de utente identifica você no serviço público de saúde.',
        done: false,
      },
      {
        id: 'banco',
        title: 'Conferir o que o banco pede',
        detail:
          'Pergunte quais comprovantes de identidade, endereço, identificação fiscal e ocupação o banco aceita. Compare tarifas antes de assinar.',
        done: false,
      },
    )
  }

  if (answers.income && answers.income !== 'pular') {
    notes.push(`Renda informada: ${incomeLabel[answers.income]}. Use a aba Reserva para organizar a meta com o que cabe no mês.`)
  } else if (answers.income === 'pular') {
    notes.push('Renda não informada. Na aba Reserva você ainda organiza a meta pelo valor mensal que quiser guardar.')
  }

  return {
    steps,
    notes,
    alert: bottleneckAlert({ answers, soon, oldName, steps }),
  }
}

/** Alerta do gargalo real — nunca frase fixa de que o passaporte é sempre o mais demorado. */
function bottleneckAlert({ answers, soon, oldName, steps }) {
  if (!soon) return ''
  const open = (steps || []).filter((step) => !step.done).map((step) => step.id)
  if (!open.length) return ''
  if (open[0] === 'passaporte' || (answers.passport !== 'valido' && open.includes('passaporte'))) {
    return 'O passaporte ainda falta e a mudança está perto. Agende esta semana.'
  }
  if (oldName && open.includes('nome')) {
    return 'O nome ainda diverge nos papéis e a mudança está perto. Confira esta semana.'
  }
  const first = (steps || []).find((step) => !step.done)
  if (first) {
    return `Com a mudança perto, o próximo gargalo é: ${first.title}. Veja o que falta no plano.`
  }
  return ''
}

export function isMoveDate(iso, now) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso || '')) return false
  const date = new Date(`${iso}T12:00:00`)
  if (Number.isNaN(date.getTime())) return false
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const limit = new Date(now.getFullYear() + 10, now.getMonth(), now.getDate())
  const day = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  return day >= today && day <= limit
}

function isWithinMonths(iso, now, months) {
  if (!isMoveDate(iso, now)) return false
  const date = new Date(`${iso}T12:00:00`)
  const limit = new Date(now.getFullYear(), now.getMonth() + months, now.getDate())
  return date <= limit
}

export function pathIdFor(answers) {
  const sustain = migrateSustainId(answers.sustain)
  if (sustain === 'remoto' || sustain === 'estudo') return sustain
  if (sustain === 'contrato' || sustain === 'emprego') return 'emprego'
  return null
}

/** Formulário concluído o bastante para montar o plano (recupera rascunho sobrescrito por engano). */
function looksLikeFinishedIntake(answers) {
  return Boolean(answers?.passport && answers?.sustain && answers?.city && answers?.state && answers?.when)
}

/** Intake pronto para gerar o plano de ação no destino atual. */
export function isIntakeReady(intake, countryCode) {
  if (!intake?.answers || !countryCode) return false
  if (intake.countryCode && intake.countryCode !== countryCode) return false
  if (intake.status === 'draft') return looksLikeFinishedIntake(intake.answers)
  return true
}

const stageOrder = [
  { id: 'docs', title: 'Documentos' },
  { id: 'rota', title: 'Moradia' },
  { id: 'reserva', title: 'Dinheiro' },
  { id: 'familia', title: 'Família' },
  { id: 'visto', title: 'Visto e viagem' },
  { id: 'chegada', title: 'Chegada' },
]

const stageByStep = {
  passaporte: 'docs',
  certidao: 'docs',
  nome: 'docs',
  militar: 'docs',
  diploma: 'docs',
  antecedentes: 'docs',
  cdam: 'docs',
  rota: 'rota',
  cidadania: 'rota',
  'escolher-cidade': 'rota',
  'reserva-saldo': 'reserva',
  'reserva-meta': 'reserva',
  'reserva-mensal': 'reserva',
  'juntar-mais': 'reserva',
  meios: 'reserva',
  conjuge: 'familia',
  filhos: 'familia',
  pet: 'familia',
  consulado: 'visto',
  passagem: 'visto',
  aima: 'chegada',
  morada: 'chegada',
  numeros: 'chegada',
  banco: 'chegada',
}

/** Passos que podem seguir enquanto documentos ou visto ainda andam. */
const ADVANCE_IDS = new Set([
  'rota',
  'escolher-cidade',
  'reserva-saldo',
  'reserva-meta',
  'reserva-mensal',
  'juntar-mais',
  'meios',
  'cidadania',
  'diploma',
  'aima',
  'morada',
  'numeros',
  'banco',
])

function waitConditionFor(step, answers) {
  if (step.id === 'antecedentes' && answers.visaDeliveryDate !== 'sim') {
    return {
      until: 'definir a data de entrega do pedido de visto',
      how: 'Quando souber quando vai entregar o pedido, emita a certidão perto dessa data. Assim você reduz o risco de pagar por uma apostila duas vezes.',
    }
  }
  if (step.id === 'passagem' && answers.ticket !== 'sim' && answers.passport !== 'valido') {
    return {
      until: 'ter o passaporte com o visto',
      how: 'Pesquise preços enquanto se organiza. Espere receber o passaporte com o visto antes de comprar.',
    }
  }
  if (step.id === 'cdam' && answers.passport === 'nao') {
    return {
      until: 'ter o passaporte atualizado',
      how: 'Você já pode ler a orientação. O pedido do certificado pede passaporte válido.',
    }
  }
  if ((step.id === 'numeros' || step.id === 'banco') && answers.arrived !== 'sim') {
    return {
      until: 'estar em Portugal com morada',
      how: 'Você pode consultar as orientações agora. O pedido em si costuma depender de endereço e documentos locais.',
    }
  }
  return null
}

/**
 * Separa tarefas abertas em “agora”, “adiantar” e “esperar”.
 * Um item futuro (ex.: antecedentes) não impede a busca de emprego.
 */
export function planBuckets(plan, answers = {}) {
  const open = (plan?.steps || []).filter((step) => !step.done)
  const now = []
  const advance = []
  const wait = []

  for (const step of open) {
    const condition = waitConditionFor(step, answers)
    if (condition) {
      wait.push({ ...step, waitUntil: condition.until, waitHow: condition.how })
      continue
    }
    if (ADVANCE_IDS.has(step.id) && now.length > 0) {
      advance.push(step)
      continue
    }
    now.push(step)
  }

  return { now, advance, wait }
}

/** Destaque quando a passagem já foi comprada e ainda faltam passaporte ou visto. */
export function ticketPendingAlert(answers = {}, steps = []) {
  if (answers.ticket !== 'sim') return null
  const passportPending = answers.passport !== 'valido'
  const openIds = new Set((steps || []).filter((s) => !s.done).map((s) => s.id))
  const visaPending = openIds.has('consulado') || answers.hasVisa !== 'sim'
  if (!passportPending && !visaPending) return null
  const date = dateLabel(answers.moveDate) || 'a data informada'
  const parts = []
  if (passportPending) parts.push('do passaporte')
  if (visaPending) parts.push('de uma forma de pedir o visto')
  return {
    text: `Você já comprou a passagem para ${date}, mas ainda precisa ${parts.join(' e ')}. Confira se dá para mudar a data do voo. Enquanto isso, comece pela lista de documentos da Polícia Federal e procure vagas que aceitem candidatos no Brasil.`,
    askVisa: answers.hasVisa == null || answers.hasVisa === '',
  }
}

export function planStages(plan) {
  const buckets = Object.fromEntries(stageOrder.map((stage) => [stage.id, []]))
  for (const step of plan?.steps || []) {
    const stageId = stageByStep[step.id] || 'rota'
    if (!buckets[stageId]) buckets[stageId] = []
    buckets[stageId].push(step)
  }
  return stageOrder
    .map((stage) => ({ ...stage, steps: buckets[stage.id] || [] }))
    .filter((stage) => stage.steps.length > 0)
}

export function actionProgress(plan) {
  const steps = plan?.steps || []
  const total = steps.length
  const done = steps.filter((step) => step.done).length
  const next = steps.find((step) => !step.done) || null
  return {
    total,
    done,
    progress: total ? Math.round((done / total) * 100) : 0,
    next,
  }
}

/** Ajuda prática do passo: por quê, o que fazer e links oficiais quando existirem. */
export function stepHelp(step, answers = {}, country = null) {
  if (!step) return null
  const place = placeOf(answers)
  const cert = certLabel[answers.civil] || 'certidão recente'
  const name = String(answers.name || '').trim() || 'o seu nome'
  const state = stateName[answers.state] || 'seu estado'
  const countryName = country?.name || 'o destino'
  const oldName = answers.nameDoc === 'antigo' || answers.nameChange === 'sim-antigo'
  const job = String(answers.job || '').trim()
  const passportOffice = getPassportPostForCity(answers.city, answers.state)
  const passport = {
    label: 'Serviço oficial: obter passaporte (gov.br)',
    url: 'https://www.gov.br/pt-br/servicos/obter-passaporte-comum-para-brasileiro',
  }
  const passportDocs = {
    label: 'Lista de documentos (Polícia Federal)',
    url: 'https://www.gov.br/pf/pt-br/assuntos/passaporte/documentacao/lista-brasileiro',
  }
  const passportForm = {
    label: 'Preencher formulário / nova solicitação (PF)',
    url: 'https://servicos.pf.gov.br/sinpa/inicializacaoSolicitacao.do?dispatch=inicializarSolicitacaoPassaporte',
  }
  const passportSchedule = {
    label: 'Agendar atendimento (PF)',
    url: 'https://servicos.pf.gov.br/sinpa/paginaInicialAgendamento.do',
  }
  const antecedentes = {
    label: 'Antecedentes criminais (PF)',
    url: 'https://www.gov.br/pf/pt-br/assuntos/antecedentes-criminais',
  }
  const apostila = {
    label: 'Apostila de Haia (CNJ)',
    url: 'https://www.cnj.jus.br/poder-judiciario/relacoes-internacionais/apostila-da-haya/',
  }
  const vistos = {
    label: 'Vistos de Portugal (MNE)',
    url: 'https://vistos.mne.gov.pt/pt/',
  }

  const byId = {
    passaporte: () => {
      const office = passportOffice
      const age = ageAt(answers.birth, new Date())
      const needsMilitary = answers.sex === 'masculino' && age != null && age >= 19 && age <= 45
      const links = [passport, passportDocs, passportForm, passportSchedule]
      if (office?.officialUrl) {
        links.push({
          label: `Unidades da PF em ${state}`,
          url: office.officialUrl,
        })
      }

      const ondeParagraphs = office
        ? [
            office.note || `Há posto de passaporte em ${office.post.city}. Agende e retire neste mesmo local.`,
            `${office.post.name} — ${office.post.city}/${office.uf}`,
            office.post.address,
            office.post.hoursConfirmed === false || !office.post.hours
              ? 'Confira o horário no agendamento'
              : `Horário: ${office.post.hours}`,
          ].filter(Boolean)
        : place
          ? [
              `Você está em ${place}. No agendamento, escolha a unidade da PF da lista oficial.`,
              'A retirada do passaporte pronto é no mesmo posto do atendimento.',
            ]
          : [
              'No agendamento, escolha a unidade da PF da lista oficial.',
              'A retirada do passaporte pronto é no mesmo posto do atendimento.',
            ]

      const docsExtra = []
      if (needsMilitary) {
        docsExtra.push('No seu caso, leve a quitação militar (regularidade). Sem ela, o atendimento na PF pode travar.')
      }
      docsExtra.push('Eleitores: situação eleitoral em dia (a PF costuma consultar na base).')

      const officePayload = office
        ? {
            name: office.post.name,
            city: office.post.city,
            uf: office.uf,
            address: office.post.address,
            hours: office.post.hoursConfirmed === false ? '' : office.post.hours || '',
            alternatives: (office.alternatives || []).map((alt) => ({
              city: alt.city,
              name: alt.name,
              address: alt.address,
            })),
          }
        : null

      return {
        why: oldName
          ? `No seu caso, o passaporte precisa sair já no nome atual (${name}). Sem isso, tradução, apostila e visto ficam para depois.`
          : 'Comece consultando os documentos. Depois você vai preencher um formulário, pagar a taxa, escolher o dia do atendimento e voltar ao posto para buscar o passaporte.',
        primaryAction: {
          label: answers.passport === 'pedido' ? 'Acompanhar pedido' : 'Começar meu pedido',
          url: answers.passport === 'pedido' ? passportSchedule.url : passport.url,
        },
        doneLabel: 'Já retirei o passaporte',
        linkKind: 'Serviço do governo',
        office: officePayload,
        videos: [
          {
            title: 'Como tirar ou renovar o passaporte em 2026 (formulário, taxa e agendamento)',
            url: 'https://www.youtube.com/watch?v=GXMuj6SBwPo',
            embed: 'GXMuj6SBwPo',
          },
        ],
        faqs: [
          {
            id: 'como',
            title: 'Como tirar',
            paragraphs: [
              'No Brasil não existe “renovação”: você sempre abre uma nova solicitação.',
              'Fluxo oficial: formulário online → pagar a taxa → agendar → comparecer com os originais → retirar quando o sistema liberar.',
              oldName
                ? `Com mudança de nome, leve a ${cert.toLowerCase()} que comprove o nome atual e declare o nome anterior no formulário. A PF exige original.`
                : 'Antes de preencher, confira a lista de documentos do seu perfil no site da PF.',
              needsMilitary
                ? 'No seu caso, resolva a quitação militar antes do dia do atendimento.'
                : '',
            ].filter(Boolean),
            steps: [
              'Abra o serviço “Obter passaporte” no gov.br.',
              'Preencha a solicitação no sistema de solicitação da Polícia Federal e guarde o número do pedido.',
              'Pague a taxa (PIX costuma liberar em minutos; boleto pode levar até 72 horas úteis).',
              office
                ? `Com o pagamento reconhecido, agende e escolha o posto de ${office.post.city} (ou outro da lista). Se o pagamento não aparecer, tente só com CPF e data de nascimento.`
                : 'Com o pagamento reconhecido, agende posto e horário. Se o pagamento não aparecer, tente só com CPF e data de nascimento.',
              'No dia, leve os originais. A PF tira foto e digitais no local (acima de 5 anos não leva foto 3x4).',
              'Acompanhe no site e retire no mesmo posto em até 90 dias — depois disso o documento é cancelado e a taxa se perde.',
            ],
          },
          {
            id: 'onde',
            title: 'Onde ir',
            paragraphs: ondeParagraphs,
          },
          {
            id: 'valor',
            title: 'Qual o valor',
            paragraphs: [
              'Taxa comum publicada no gov.br: R$ 257,25 (pode mudar).',
              'Urgência ou perda de passaporte válido podem ter acréscimo.',
              'Confira sempre o valor na página oficial no dia do pagamento.',
            ],
          },
          {
            id: 'docs',
            title: 'O que levar no dia',
            paragraphs: [
              'Lista mínima (confirme a sua no site da PF): CPF válido; documento de identificação original (RG ou CNH com nome, nascimento, naturalidade e filiação);' +
                (oldName ? ` ${cert.toLowerCase()} comprovando a alteração de nome;` : '') +
                ' passaporte anterior, se ainda estiver válido (será cancelado e devolvido).',
              ...docsExtra,
            ],
          },
          {
            id: 'prazos',
            title: 'Prazos',
            paragraphs: [
              'Separe a espera pelo atendimento do prazo de emissão.',
              'O gov.br indica geralmente 6 a 10 dias úteis após o atendimento para a emissão.',
              'A fila de agendamento varia por posto. Confira a data disponível no serviço oficial.',
            ],
          },
          {
            id: 'checklist',
            title: 'Checklist rápido',
            steps: [
              oldName
                ? `Separe a ${cert.toLowerCase()} no nome atual e o documento de identidade.`
                : 'Separe CPF, identidade e (se tiver) o passaporte antigo.',
              needsMilitary ? 'No seu caso, leve também a quitação militar.' : null,
              'Abra o serviço oficial no gov.br e preencha o formulário com calma.',
              'Pague a taxa e agende só depois da compensação.',
              office
                ? `No agendamento, escolha o posto em ${office.post.city}: ${office.post.address}.`
                : 'Escolha o posto e o horário no agendamento da PF.',
              'No atendimento, confira se o nome no protocolo é exatamente o da certidão.',
              'Acompanhe a entrega e retire no mesmo posto.',
            ].filter(Boolean),
          },
        ],
        links,
        tip: 'Ignore sites que prometem “furar fila”. Só o gov.br e a Polícia Federal emitem. O vídeo é opcional; a lista oficial de documentos é a referência.',
      }
    },
    certidao: () => ({
      why: 'Certidão é o documento do cartório que registra nascimento, casamento ou outra mudança oficial no seu nome. Você pode já ter a que precisa. Abra a lista da Polícia Federal e veja o que o seu caso pede.',
      primaryAction: { label: 'Ver a lista da Polícia Federal', url: passport.url },
      doneLabel: 'Conferi que não preciso de outra via',
      faqs: [
        {
          id: 'o-que-e',
          title: 'O que é uma certidão?',
          paragraphs: [
            'É o papel oficial emitido pelo cartório. As mais comuns são a de nascimento e a de casamento (ou união estável). Não é RG nem CPF: é o registro civil da sua vida.',
            'Se você mudou de nome ao casar, a certidão de casamento costuma ser a que mostra o nome antigo e o novo.',
          ],
        },
        {
          id: 'como',
          title: 'Como fazer',
          paragraphs: [
            'Se precisar de outra via, procure o cartório que registrou seu nascimento ou casamento. Antes de pagar, confirme o tipo de certidão e se existe limite para a data de emissão.',
            'Inteiro teor é uma cópia mais completa do registro. Só peça esse formato quando o órgão que vai receber o documento exigir.',
          ],
        },
        {
          id: 'separar',
          title: 'O que separar',
          paragraphs: [
            'Documento de identidade e, se o nome já mudou, a certidão que mostra essa mudança.',
          ],
        },
        {
          id: 'onde',
          title: 'Onde resolver',
          paragraphs: [
            'Cartório do registro de nascimento ou casamento. Se não souber o cartório, use a consulta pelo Registro Civil.',
          ],
        },
        {
          id: 'terminei',
          title: 'Como sei que terminei?',
          paragraphs: [
            'Quando a lista da Polícia Federal não pedir certidão nova, ou quando você já tiver a certidão pedida com os dados corretos.',
          ],
        },
      ],
      links: [passport],
      tip: 'Não conclua só porque abriu o link. Confirme o que a lista pede para o seu caso.',
    }),
    nome: () => ({
      why: name
        ? `Coloque a identidade e a certidão lado a lado. Compare com a referência “${name}”. Isso é só uma referência, não uma prova.`
        : 'Coloque a identidade e a certidão lado a lado. Compare nome, sobrenomes e data de nascimento.',
      primaryAction: null,
      doneLabel: 'Está tudo certo',
      faqs: [
        {
          id: 'como',
          title: 'Como fazer',
          paragraphs: [
            'Se já tiver passaporte, confira também.',
            'Por exemplo, se você passou de Ana Lima para Ana Lima Souza ao se casar, confira se a certidão mostra os dois nomes. Se o documento tem um erro de digitação, consulte quem o emitiu. Se houve mudança legal de nome, siga a orientação da Polícia Federal sobre como comprová-la.',
          ],
        },
        {
          id: 'errado',
          title: 'Se der errado',
          paragraphs: [
            'Distinga erro de digitação, mudança legal e dúvida. Não refaça tudo por causa de um acento.',
          ],
        },
        {
          id: 'terminei',
          title: 'Como sei que terminei?',
          paragraphs: [
            'Quando as divergências estiverem esclarecidas ou corrigidas.',
          ],
        },
      ],
      links: [],
      tip: 'Uma diferença de sobrenome ou data de nascimento precisa ser resolvida antes do pedido de passaporte.',
    }),
    militar: () => ({
      why: 'Para pedir o passaporte, você precisa estar em dia com o serviço militar. Isso não significa que você precisava ter servido no Exército. A Polícia Federal normalmente verifica a situação pelo sistema.',
      primaryAction: { label: 'Conferir minha situação militar', url: passport.url },
      doneLabel: 'Confirmei que estou em dia',
      faqs: [
        {
          id: 'como',
          title: 'Como fazer',
          paragraphs: [
            'Se não sabe se está em dia, abra a orientação da Polícia Federal e escolha “Não sei se estou regular”. Se ela não conseguir confirmar seus dados, confira quais comprovantes aceita.',
          ],
        },
        {
          id: 'errado',
          title: 'Se der errado',
          paragraphs: [
            'Se houver pendência, procure a Junta de Serviço Militar da sua cidade.',
          ],
        },
      ],
      links: [passport],
      tip: 'Só se aplica ao perfil abrangido pela regra da Polícia Federal. Não peça um papel novo por rotina se o sistema já confirmar.',
    }),
    diploma: () => ({
      why: 'Você já tem o diploma. Guarde o original e uma cópia legível. Antes de gastar, pergunte à empresa, faculdade ou entidade da profissão quais documentos ela aceita.',
      primaryAction: {
        label: 'Ver quando preciso de reconhecimento',
        url: '/ajuda',
        internal: true,
      },
      faqs: [
        {
          id: 'como',
          title: 'Como fazer',
          paragraphs: [
            'Seu diploma está em português? Não contrate tradução para português por rotina. Se pedirem o histórico, solicite à instituição onde estudou. Se pedirem reconhecimento, consulte como Portugal avalia o curso.',
          ],
        },
        {
          id: 'apostila',
          title: 'O que é apostilar?',
          paragraphs: [
            'É obter uma certificação que permite conferir a origem de um documento para uso em outro país. Ela não traduz o conteúdo nem reconhece seu curso. Confirme qual documento precisa dessa certificação, procure um cartório autorizado, pergunte se aceita o arquivo digital, confira preço e prazo e revise os dados quando receber.',
          ],
        },
      ],
      links: [apostila],
      tip: 'Não afirme que o diploma sem tradução é inútil. Só avance apostila, reconhecimento ou tradução se forem pedidos.',
    }),
    antecedentes: () => {
      const pfDias = parametro('antecedentesValidadePfDias')?.valor ?? 90
      const vfsDias = parametro('antecedentesJanelaVfsDias')?.valor ?? 30
      const pf = fonteById('PF')
      const knowsDelivery = answers.visaDeliveryDate === 'sim'
      return {
        why: `É uma certidão da Polícia Federal sobre registros criminais em seu nome. A emissão pela internet é gratuita. A certidão vale ${pfDias} dias, mas a página da VFS, empresa que recebe os pedidos de visto, orienta apresentar uma via emitida nos últimos ${vfsDias} dias e com apostila. Confira a lista do seu visto antes de emitir.`,
        primaryAction: {
          label: knowsDelivery ? 'Emitir na Polícia Federal' : 'Ver orientação da Polícia Federal',
          url: antecedentes.url,
        },
        linkKind: 'Serviço do governo',
        doneLabel: 'Tenho a certidão válida para a entrega',
        faqs: [
          {
            id: 'quando',
            title: 'Quando emitir',
            paragraphs: [
              knowsDelivery
                ? 'Calcule pela data de entrega do pedido, nunca pelo voo.'
                : 'Já sabe quando vai entregar o pedido de visto? Se não, espere até definir a entrega. Assim você reduz o risco de pagar por uma apostila duas vezes.',
            ],
          },
          {
            id: 'como',
            title: 'Como fazer',
            paragraphs: [
              'Emita na Polícia Federal, confira os dados, valide no site e leve ao cartório autorizado quando a apostila for exigida.',
            ],
          },
          {
            id: 'apostila',
            title: 'O que é apostilar?',
            paragraphs: [
              'É obter uma certificação que permite conferir a origem de um documento para uso em outro país. Ela não traduz o conteúdo. Confirme se a lista do seu visto exige essa certificação.',
            ],
            links: [apostila],
          },
          {
            id: 'remarquei',
            title: 'Remarquei a entrega. E agora?',
            paragraphs: [
              'Revise a janela da certidão na nova data antes de pagar por outra apostila.',
            ],
          },
        ],
        links: [
          antecedentes,
          {
            label: 'Validar certidão no site da Polícia Federal',
            url: 'https://servicos.pf.gov.br/epol/externo/documentos/validar',
          },
          apostila,
          pf?.url ? { label: pf.nome, url: pf.url } : null,
        ].filter(Boolean),
        tip: `Confira valor e prazo com a Polícia Federal e a VFS antes de pagar. Atualizado em ${parametro('antecedentesJanelaVfsDias')?.atualizadoEm || '2026-12-18'}.`,
      }
    },
    cdam: () => ({
      why: 'O Certificado de Direito à Assistência Médica, também chamado de CDAM ou PB4, permite usar a rede pública de saúde em Portugal nas condições aplicáveis aos moradores locais. Isso não significa que todo atendimento será gratuito. O seguro de viagem pode ter outras coberturas, como transporte de volta ao Brasil por motivo médico.',
      primaryAction: {
        label: 'Pedir certificado no gov.br',
        url: 'https://www.gov.br/pt-br/servicos/obter-o-certificado-de-direito-a-assistencia-medica-cdam',
      },
      linkKind: 'Serviço do governo',
      faqs: [
        {
          id: 'como',
          title: 'Como fazer',
          paragraphs: [
            'Primeiro, confira o que a lista do seu visto aceita. Se optar pelo certificado, o pedido é gratuito pelo gov.br.',
            'Separe o passaporte atualizado, documento de identificação e os comprovantes pedidos para a sua situação. Faça imagens legíveis, envie, acompanhe e confira nomes e validade quando receber.',
            'Se optar pelo seguro, confira o período e quais despesas ele cobre.',
          ],
        },
        {
          id: 'passaporte',
          title: 'Ainda não tenho passaporte',
          paragraphs: [
            answers.passport === 'nao'
              ? 'Você já pode ler a orientação. O pedido do certificado pede passaporte válido.'
              : 'Com passaporte em mãos, o pedido fica mais direto.',
          ],
        },
      ],
      links: [
        {
          label: 'Pedir CDAM no gov.br (Serviço do governo)',
          url: 'https://www.gov.br/pt-br/servicos/obter-o-certificado-de-direito-a-assistencia-medica-cdam',
        },
      ],
      tip: 'Não assuma que certificado e seguro são equivalentes em qualquer categoria de visto. Confira a lista do seu caso.',
      doneLabel: 'Tenho a prova pedida pelo meu visto',
    }),
    rota: () => {
      const sustainNow = migrateSustainId(answers.sustain)
      if (sustainNow === 'emprego') {
        const busca = buscaEmpregoAjuda()
        const iefp = fonteById('IE')
        const area = job || 'sua área'
        return {
          why: `Você pode começar do Brasil, mesmo enquanto espera o passaporte. ${busca.texto}`,
          primaryAction: iefp?.url
            ? { label: 'Procurar vagas', url: iefp.url }
            : null,
          doneLabel: 'Enviei minha primeira candidatura',
          faqs: [
            {
              id: 'como',
              title: 'Como fazer',
              paragraphs: [
                `Monte um currículo com suas experiências, datas, contato e exemplos de trabalho.`,
                `Abra as vagas internacionais do serviço público de emprego de Portugal. Pesquise por ${area}.`,
                'Pergunte à empresa se ela contrata candidatos no exterior.',
                'Anote empresa, vaga, data e resposta. Se receber um documento, confira o que ele permite fazer antes de comprar ou mudar a passagem.',
              ],
              steps: [
                'Montar o currículo',
                'Pesquisar vagas internacionais',
                'Perguntar se aceitam candidatos no Brasil',
                'Registrar respostas e documentos',
              ],
            },
            {
              id: 'proposta',
              title: 'Como sei que terminei?',
              paragraphs: [
                '“Enviei minha primeira candidatura” conclui apenas o início da busca. Uma promessa de contrato é um compromisso formal de contratar você no futuro. Uma conversa sobre a vaga não equivale a esse documento. Não garantimos concessão de visto.',
              ],
            },
          ],
          links: [
            iefp?.url
              ? { label: 'Ver vagas internacionais (Serviço do governo)', url: iefp.url }
              : null,
            {
              label: 'Informações VFS Portugal no Brasil (Ferramenta externa)',
              url: 'https://www.vfsglobal.com/portugal/brazil/',
            },
          ].filter(Boolean),
          tip: 'Desconfie de quem exige pagamento para liberar uma vaga.',
          copyModel: `Olá! Moro no Brasil e tenho experiência em ${area}. Vocês aceitam candidaturas de quem ainda mora fora de Portugal? Em caso de seleção, a empresa pode formalizar uma proposta para o pedido de visto?`,
        }
      }
      if (answers.sustain === 'remoto') {
        return {
          why: `Este caminho pede prova de trabalho para fora de ${countryName}.`,
          actions: [
            'Reúna contratos ou notas com clientes fora do destino.',
            'Separe extratos que mostrem renda recorrente.',
            'Organize uma pasta com comprovantes dos últimos meses.',
            'Confira no tipo de visto quais provas o consulado lista.',
          ],
          links: country?.code === 'PT' ? [vistos] : [],
          tip: 'Renda irregular pede mais meses de comprovante: comece a arquivar já.',
        }
      }
      if (answers.sustain === 'estudo') {
        return {
          why: `Sem aceite da instituição, o visto de estudo para ${countryName} não começa.`,
          actions: [
            'Escolha cursos ou instituições e anote prazos de inscrição.',
            'Separe diploma, histórico e comprovante de idioma se pedirem.',
            'Só depois do aceite avance o pedido de visto.',
          ],
          links: country?.code === 'PT' ? [vistos] : [],
          tip: 'O Rumo não promete visto: o aceite é o gatilho.',
        }
      }
      if (answers.sustain === 'empreender') {
        return {
          why: 'Empreender no destino pede ideia clara e documentos em dia; a rota específica ainda amadurece no Rumo.',
          actions: [
            'Escreva em uma página o que você vende, para quem e como cobra.',
            'Liste o que já tem (clientes, produto, capital) e o que falta.',
            'Siga com passaporte e certidões enquanto a rota abre.',
          ],
          links: [],
          tip: 'Negócio vago atrasa o visto: feche o problema que você resolve.',
        }
      }
      return {
        why: `A forma de se sustentar em ${countryName} ainda não tem caminho completo no Rumo.`,
        actions: [
          'Mantenha passaporte e certidões em dia.',
          'Anote a área em que você atua para quando a rota abrir.',
          'Volte na aba Destino quando houver novidade no caminho.',
        ],
        links: [],
        tip: 'Documentos prontos encurtam a espera quando a rota existir.',
      }
    },
    cidadania: () => ({
      why: 'Filiação portuguesa pode abrir nacionalidade, mas o visto de residência segue em paralelo até a concessão.',
      actions: [
        answers.descent === 'nao-sei'
          ? 'Pergunte na família se a ligação é por pai, mãe, avô ou avó.'
          : 'Reúna a certidão de nascimento da linha portuguesa (e a sua).',
        'Se o documento for brasileiro, planeje apostila e tradução.',
        'Não pause o visto à espera da nacionalidade: os prazos são longos.',
      ],
      links: country?.code === 'PT' ? [vistos] : [],
      tip: 'Bisavô sozinho não abre o mesmo caminho que pai/mãe ou avô/avó.',
    }),
    'reserva-saldo': () => ({
      why: 'Sem o valor de hoje, a meta da reserva vira chute.',
      actions: [
        'Some contas, aplicações e dinheiro separado só para a mudança.',
        'Anote o total no card Reserva do plano.',
        'Ignore o que você não pode mexer (emergência da família, por exemplo).',
      ],
      links: [],
      tip: 'Use o botão do card Reserva: o formulário já sugere meta a partir das suas respostas.',
    }),
    'reserva-meta': () => ({
      why: 'A meta cobre os primeiros meses no destino até a renda estabilizar.',
      actions: [
        'Abra o card Reserva e defina meta total, o que já tem e o valor por mês.',
        'Ajuste a meta ao seu prazo de mudança: prazo curto pede ritmo maior.',
        'Revise a meta quando o custo de vida ou a data mudarem.',
      ],
      links: [],
      tip: 'Comece com uma meta possível. Aumentar depois é melhor do que travar agora.',
    }),
    'reserva-mensal': () => ({
      why: 'Meta sem ritmo mensal quase não anda.',
      actions: [
        answers.saveMonth === 'nao'
          ? 'Liste gastos do mês e marque o que dá para cortar ou adiar.'
          : 'Escolha um valor fixo que caiba depois das contas.',
        'Programe a transferência no dia do salário ou da entrada principal.',
        'Quando o dinheiro já estiver guardado, informe o valor em “Guardei este mês” e toque em “Somar”.',
      ],
      links: [],
      tip: 'Valor pequeno e constante costuma vencer o “guardo se sobrar”.',
    }),
    'juntar-mais': () => ({
      why: 'Se continuar nesse ritmo, pode faltar dinheiro até a viagem. Você pode rever a data, reduzir despesas ou separar algo para vender.',
      actions: [
        'Abra a ajuda “Juntar mais para a viagem”.',
        'Marque o que pode vender e anote o valor quando vender.',
        'Some à reserva com origem Venda ou Bico/extra quando o dinheiro entrar.',
      ],
      links: [
        {
          label: 'Juntar mais para a viagem (Rumo)',
          url: '/ajuda/renda',
          internal: true,
        },
      ],
      tip: 'Trabalho de verdade não cobra para você começar.',
    }),
    meios: () => ({
      why: 'Uma coisa é o dinheiro que você quer levar. Outra é o que precisa mostrar no pedido de visto para explicar como vai se manter. Dependendo do caso, podem pedir contrato, comprovantes de renda ou outros documentos.',
      primaryAction: { label: 'Ver minhas opções', url: '/acao?etapa=visto', internal: true },
      faqs: [
        {
          id: 'como',
          title: 'Como fazer',
          paragraphs: [
            answers.sustain
              ? 'Confira se o documento da sua categoria informa quanto você vai receber e veja as outras provas aceitas na lista oficial. Não misture salário mínimo bruto, custo de vida e prova financeira como se fossem a mesma coisa.'
              : 'Primeiro, vamos conferir qual pedido faz sentido para você. Sem categoria confirmada, não use um valor genérico em euros.',
          ],
        },
        {
          id: 'terminei',
          title: 'Como sei que terminei?',
          paragraphs: [
            'Quando os comprovantes aplicáveis ao seu caso estiverem identificados. Se o ano mudar sem fonte atual, confirme no site oficial.',
          ],
        },
      ],
      links: [vistos],
      tip: 'Não apresente salário mínimo, custo de vida e prova financeira como equivalentes.',
    }),
    conjuge: () => ({
      why:
        answers.partnerPassport === 'nao'
          ? 'Quem vai junto ainda não tem passaporte. Esse documento entra no plano antes do pedido.'
          : answers.partnerName === 'diferente'
            ? 'O nome no documento de quem vai junto não bate com a certidão. Corrija isso antes de traduzir ou apostilar.'
            : 'Quem vai junto precisa do próprio passaporte e do nome igual ao da certidão.',
      actions: [
        answers.partnerPassport === 'nao' || answers.partnerPassport === 'curto'
          ? 'Abra a solicitação de passaporte dela no gov.br / PF.'
          : 'Confira se o passaporte dela vale por mais de 1 ano.',
        answers.partnerName === 'ok'
          ? 'Guarde passaporte e certidão na mesma pasta do seu pedido.'
          : 'Compare o nome no passaporte (ou RG) com a certidão de casamento ou união.',
        'Separe documentos pessoais dela na mesma pasta do seu pedido.',
      ],
      links: [passport],
      tip: 'Cada pessoa tem o próprio passo: não misture protocolos.',
    }),
    filhos: () => ({
      why:
        answers.kidsPassport === 'nenhum' || answers.kidsPassport === 'alguns'
          ? 'Falta passaporte para um ou mais filhos. Cada um precisa do próprio documento.'
          : answers.kidsName === 'diferente'
            ? 'Há divergência de nome nos documentos dos filhos. Isso trava emissão e pedido.'
            : 'Filhos entram com passaporte próprio; se não viajarem com os dois pais, falta autorização.',
      actions: [
        answers.kidsPassport === 'todos'
          ? 'Confira a validade do passaporte de cada filho.'
          : 'Emita ou renove o passaporte de cada filho que ainda não tem.',
        answers.kidsName === 'ok'
          ? 'Guarde as certidões de nascimento acessíveis para o pedido.'
          : 'Confera se o nome em cada documento é igual ao da certidão de nascimento.',
        'Se um dos pais não viaja, providencie autorização de viagem.',
      ],
      links: [passport],
      tip: 'Autorização costuma precisar de reconhecimento de firma: deixe margem de prazo.',
    }),
    pet: () => ({
      why:
        answers.petTake === 'ainda'
          ? 'Você ainda não decidiu se o pet vai. Se for, o prazo de documentos veterinários costuma ser o que aperta.'
          : 'Levar pet exige microchip, vacinas e certificado. A regra muda por destino e por companhia aérea.',
      actions: [
        'Confirme se o pet vai mesmo na mudança.',
        'Veja as regras do destino e da companhia aérea (cabine ou porão).',
        'Agende microchip e reforço de vacinas com margem.',
        'Peça o certificado zoossanitário perto da viagem, no prazo que o destino pedir.',
      ],
      links: [],
      tip: 'Não deixe o pet para a última semana: certificado e vaga no voo esgotam.',
    }),
    consulado: () => {
      const vfs = centrosVfsParaUf(answers.state)
      const prazo = parametro('prazoDecisaoResidenciaDias')
      const localHint = /Curitiba/i.test(String(vfs.texto || ''))
        ? ' Há uma unidade em Curitiba.'
        : ''
      return {
        why: `A VFS Global é a empresa que recebe o pedido no Brasil. A autoridade consular portuguesa analisa e decide. Você pode escolher o centro mais conveniente.${localHint}`,
        intro: vfs.texto,
        primaryAction: {
          label: 'Conferir qual visto combina com seu caso',
          url: vistos.url,
        },
        faqs: [
          {
            id: 'como',
            title: 'Como fazer',
            paragraphs: [
              canalEntregaTexto(),
              'Abra a lista de documentos do seu visto pelo nome da atividade. O código oficial aparece só como referência secundária.',
              'Protocolo é o comprovante de que o pedido foi recebido. Use o número para acompanhar.',
            ],
            steps: [
              'Conferir qual visto combina com seu caso.',
              'Abrir a lista de documentos do meu visto.',
              'Ver como entregar no centro escolhido.',
              'Entregar o pedido e guardar o protocolo.',
              'Acompanhar a resposta. Nunca conclua só porque o prazo passou.',
            ],
          },
          {
            id: 'onde',
            title: 'Onde resolver',
            paragraphs: [
              'A escolha do centro não fica limitada ao seu estado. Confirme endereço e regra de marcação na VFS.',
            ],
            links: [
              { label: 'Localizar centro da VFS (Serviço do governo / parceiro)', url: VFS_LOCALIZADOR_URL },
              {
                label: 'Procedimento de trabalho subordinado (Embaixada)',
                url: EMB_BRASILIA_VISTOS_URL,
              },
            ],
          },
          {
            id: 'errado',
            title: 'Se der errado',
            paragraphs: [
              'Se pedirem outro documento, localize a instrução e o prazo na mensagem oficial. Separe pedido entregue, decisão e passaporte recebido com visto.',
            ],
          },
          {
            id: 'terminei',
            title: 'Como sei que terminei?',
            paragraphs: [
              'Quando receber o passaporte com o visto, confira nome, datas de validade e informações sobre o atendimento em Portugal.',
            ],
          },
        ],
        links: [
          { label: 'Ver endereço e horários na VFS', url: VFS_LOCALIZADOR_URL },
          { label: 'Procedimento de trabalho (Embaixada em Brasília)', url: EMB_BRASILIA_VISTOS_URL },
          vistos,
        ],
        tip: prazoDecisaoTexto(prazo),
      }
    },
    'escolher-cidade': () => ({
      why: 'Compare quanto custaria morar e se deslocar em cada cidade. Um quarto é uma acomodação dentro de um imóvel. Um T1 é um imóvel com um quarto. Compare opções do mesmo tipo.',
      primaryAction: { label: 'Comparar cidades', url: '/ajuda/cidade', internal: true },
      faqs: [
        {
          id: 'como',
          title: 'Como fazer',
          paragraphs: [
            'Veja o aluguel anunciado, o que está incluído, o caminho até possíveis locais de trabalho e o acesso ao transporte. Se ainda estiver buscando emprego, escolha uma cidade provisória e revise quando receber uma oferta.',
          ],
        },
      ],
      links: [
        {
          label: 'Comparar cidades em Portugal (Ajuda do Rumo)',
          url: '/ajuda/cidade',
          internal: true,
        },
      ],
      tip: 'Mostre data, fonte e tipo de estimativa. Não é obrigatório definir uma segunda cidade.',
    }),
    passagem: () =>
      answers.ticket === 'sim'
        ? {
            why: `Sua passagem está comprada. Agora abra o e-mail da companhia e confira passageiros, bagagem, código da reserva do voo e condições para mudar o voo. Se o passaporte ou visto ainda estiver pendente, confira quanto custaria remarcar antes de decidir.`,
            primaryAction: {
              label: 'Abrir lista de embarque',
              url: '/ajuda/passagens',
              internal: true,
            },
            faqs: [
              {
                id: 'como',
                title: 'Como fazer',
                paragraphs: [
                  'Priorize a reserva da companhia aérea. Ter bilhete não significa estar pronto para viajar.',
                ],
              },
              {
                id: 'errado',
                title: 'Se der errado',
                paragraphs: [
                  'Se o visto atrasar, confira a regra de remarcação antes de qualquer mudança de data.',
                ],
              },
            ],
            links: [
              {
                label: 'Rever a data e regras da passagem (Ajuda do Rumo)',
                url: '/ajuda/passagens',
                internal: true,
              },
            ],
            tip: 'Guarde atualizações de data apenas ao confirmar e recalcule as tarefas relacionadas.',
          }
        : {
            why: `Pesquise preços enquanto se organiza. Espere receber o passaporte com o visto antes de comprar a passagem para ${countryName}.`,
            primaryAction: {
              label: 'Ver guia de passagens',
              url: '/ajuda/passagens',
              internal: true,
            },
            actions: [
              'Confirme se o passaporte de quem viaja está válido.',
              'Pesquise com datas flexíveis e, se fizer sentido, aeroportos próximos.',
              'Some bagagem e remarcação no preço final.',
              'Só compre com o nome idêntico ao do passaporte e com o visto em mãos, se o seu caso pedir.',
            ],
            links: [
              {
                label: 'Como comprar passagens (Ajuda do Rumo)',
                url: '/ajuda/passagens',
                internal: true,
              },
            ],
            tip: 'Não sugira que ter bilhete significa estar pronto para viajar.',
          },
    aima: () => ({
      why: 'A Agência para a Integração, Migrações e Asilo, conhecida como AIMA, cuida de processos de residência. Procure o link nas observações do visto. Confira dia, endereço e o que levar.',
      primaryAction: {
        label: 'Consultar orientação da AIMA',
        url: 'https://aima.gov.pt/',
      },
      linkKind: 'Serviço do governo',
      faqs: [
        {
          id: 'como',
          title: 'Como fazer',
          paragraphs: [
            'Se o link do visto falhar, use o formulário da agência. Separe agendamento, comparecimento e documento recebido.',
          ],
        },
      ],
      links: [{ label: 'Orientação da AIMA (Serviço do governo)', url: 'https://aima.gov.pt/' }],
      tip: 'Não marque chegada automaticamente pela passagem.',
    }),
    morada: () => ({
      why: 'Em Portugal, morada quer dizer endereço. Guarde contrato e recibos. Antes de transferir dinheiro, confirme o imóvel e quem pode alugá-lo.',
      primaryAction: { label: 'Ver guia de aluguel', url: '/ajuda/cidade', internal: true },
      faqs: [
        {
          id: 'como',
          title: 'Como fazer',
          paragraphs: [
            'Moradia provisória não encerra a busca definitiva. Guarde comprovantes desde o primeiro endereço.',
          ],
        },
      ],
      links: [{ label: 'Guia de cidade e aluguel (Ajuda do Rumo)', url: '/ajuda/cidade', internal: true }],
      tip: 'Desconfie de quem pede transferência sem contrato claro.',
    }),
    numeros: () => ({
      why: 'O número fiscal, chamado NIF, identifica você nas Finanças. O número da Segurança Social, chamado NISS, identifica você na previdência. O número de utente identifica você no serviço público de saúde.',
      primaryAction: {
        label: 'Ver se posso pedir os três juntos',
        url: 'https://www2.gov.pt/pedir-nif-niss-e-sns-numeros',
      },
      linkKind: 'Serviço do governo',
      faqs: [
        {
          id: 'como',
          title: 'Como fazer',
          paragraphs: [
            'Se possuir morada em Portugal, confira as condições do pedido conjunto, inclusive situação de residência. Marque cada número recebido individualmente, sem informar o número em si.',
          ],
        },
        {
          id: 'terminei',
          title: 'Como sei que terminei?',
          paragraphs: [
            'Ter o número de utente não garante que o serviço público pague todas as despesas. O pedido conjunto não conclui os três automaticamente.',
          ],
        },
      ],
      links: [
        {
          label: 'Pedido conjunto NIF, NISS e utente (Serviço do governo)',
          url: 'https://www2.gov.pt/pedir-nif-niss-e-sns-numeros',
        },
      ],
      tip: 'Você pode consultar antes de sair do Brasil.',
    }),
    banco: () => ({
      why: 'Pergunte quais comprovantes de identidade, endereço, identificação fiscal e ocupação o banco aceita. Compare tarifas antes de assinar.',
      primaryAction: {
        label: 'Ver orientação do Banco de Portugal',
        url: 'https://clientebancario.bportugal.pt/',
      },
      linkKind: 'Serviço do governo',
      faqs: [
        {
          id: 'como',
          title: 'Como fazer',
          paragraphs: ['Se já tem conta, confirme o acesso. Compare tarifas antes de assinar.'],
        },
      ],
      links: [
        {
          label: 'Orientação do Banco de Portugal (Serviço do governo)',
          url: 'https://clientebancario.bportugal.pt/',
        },
      ],
      tip: 'Não invente documentos que o banco aceita: confirme na instituição escolhida.',
    }),
  }

  const build = byId[step.id]
  const help = build ? build() : null
  if (!help) {
    return {
      why: step.detail || 'Siga este passo na ordem do seu plano.',
      intro: '',
      office: null,
      sections: [],
      faqs: [],
      actions: [],
      videos: [],
      links: [],
      tip: '',
    }
  }
  return {
    why: help.why || step.detail || '',
    intro: help.intro || '',
    office: help.office || null,
    primaryAction: help.primaryAction || null,
    doneLabel: help.doneLabel || '',
    linkKind: help.linkKind || '',
    copyModel: help.copyModel || '',
    sections: help.sections || [],
    faqs: help.faqs || [],
    actions: help.actions || [],
    videos: help.videos || [],
    links: help.links || [],
    tip: help.tip || '',
  }
}

export function financeSummary(answers = {}) {
  const cards = []
  const reserve = { tenho: 'Já tem', pretendo: 'Pretende juntar', nao: 'Ainda não' }[answers.reserve]
  if (reserve) cards.push({ id: 'reserve', label: 'Reserva', value: reserve })
  if (answers.income === 'pular') {
    cards.push({ id: 'income', label: 'Renda', value: 'Preferiu não dizer' })
  } else if (incomeLabel[answers.income]) {
    cards.push({ id: 'income', label: 'Renda', value: incomeLabel[answers.income] })
  }
  const save = { sim: 'Consegue guardar', 'as-vezes': 'Guarda às vezes', nao: 'Ainda não guarda' }[answers.saveMonth]
  if (save) cards.push({ id: 'save', label: 'No mês', value: save })
  return cards
}

const incomeGoalHint = {
  ate2: { goal: 6000, monthly: 250 },
  ate5: { goal: 12000, monthly: 500 },
  ate10: { goal: 18000, monthly: 900 },
  ate20: { goal: 30000, monthly: 1500 },
  acima20: { goal: 42000, monthly: 2200 },
  // Respostas antigas
  '10a20': { goal: 30000, monthly: 1500 },
  '20a30': { goal: 42000, monthly: 2200 },
  acima30: { goal: 60000, monthly: 3500 },
}

/** Cotação aproximada só para referência educativa (não é câmbio ao vivo). */
export const MEANS_EUR_MONTH = 920
export const MEANS_EUR_BRL = 6

export function meansReferenceBrl(months = 3) {
  const month = Math.round(MEANS_EUR_MONTH * MEANS_EUR_BRL)
  return { month, total: month * months, eur: MEANS_EUR_MONTH, rate: MEANS_EUR_BRL, months }
}

export function financeSuggestion(answers = {}) {
  const base = incomeGoalHint[answers.income] || { goal: 24000, monthly: 1000 }
  let monthly = base.monthly
  if (answers.saveMonth === 'as-vezes') monthly = Math.round(monthly * 0.7)
  if (answers.saveMonth === 'nao') monthly = Math.round(monthly * 0.45)
  if (!answers.income || answers.income === 'pular') {
    if (answers.saveMonth === 'sim') monthly = 1200
    else if (answers.saveMonth === 'as-vezes') monthly = 700
    else if (answers.saveMonth === 'nao') monthly = 400
  }

  const goal = base.goal
  const saved = answers.reserve === 'tenho' ? Math.round(goal * 0.4) : 0
  const means = meansReferenceBrl(3)
  const whyGoal =
    answers.income && answers.income !== 'pular'
      ? `Parte da faixa de renda que você informou (${incomeLabel[answers.income]}).`
      : 'Ponto de partida genérico quando a renda não foi informada.'

  let lead = `${whyGoal} Compare com a referência pública de meios em Portugal: ${means.eur} €/mês (~R$ ${means.month.toLocaleString('pt-BR')}/mês na cotação aproximada de R$ ${means.rate}/€). Três meses ≈ R$ ${means.total.toLocaleString('pt-BR')}.`
  if (answers.reserve === 'tenho') {
    lead = `Você já tem reserva. ${lead}`
  } else if (answers.reserve === 'pretendo') {
    lead = `Você pretende juntar. ${lead}`
  } else if (answers.reserve === 'nao') {
    lead = `Ainda sem reserva. ${lead}`
  }

  if (answers.saveMonth === 'sim') {
    lead += ' Como você já consegue guardar, o valor mensal pode ser o ponto de partida.'
  } else if (answers.saveMonth === 'as-vezes') {
    lead += ' Como você guarda às vezes, a sugestão mensal ficou mais leve.'
  } else if (answers.saveMonth === 'nao') {
    lead += ' Como ainda não sobra, a sugestão mensal é baixa para caber no começo.'
  }

  return {
    goal,
    monthly,
    saved,
    lead,
    whyGoal,
    means,
    fromForm: Boolean(answers.reserve || (answers.income && answers.income !== 'pular') || answers.saveMonth),
  }
}

/** Meses até a mudança a partir das respostas (null se sem prazo). */
export function monthsUntilMove(answers = {}, now = new Date()) {
  if (!answers?.when || answers.when === 'sem-data') return null
  if (answers.when === 'data' || answers.ticket === 'sim') {
    if (!isMoveDate(answers.moveDate, now)) return null
    const date = new Date(`${answers.moveDate}T12:00:00`)
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    const day = new Date(date.getFullYear(), date.getMonth(), date.getDate())
    const diff = Math.round((day - today) / (1000 * 60 * 60 * 24))
    return Math.max(0, Math.ceil(diff / 30))
  }
  return { '6m': 6, '12m': 12, '2a': 24 }[answers.when] || null
}

/** Ritmo da reserva vs prazo da mudança. */
export function financePace(finance, answers = {}, now = new Date()) {
  if (!finance?.goal) return null
  const missing = Math.max(0, finance.goal - (finance.saved || 0))
  const monthly = finance.monthly || 0
  const monthsNeeded = monthly > 0 ? Math.ceil(missing / monthly) : null
  const monthsLeft = monthsUntilMove(answers, now)
  const tight =
    monthsNeeded != null && monthsLeft != null && missing > 0 && monthsNeeded > monthsLeft
  const neededMonthly =
    monthsLeft != null && monthsLeft > 0 && missing > 0 ? Math.ceil(missing / monthsLeft) : null
  return {
    missing,
    monthly,
    monthsNeeded,
    monthsLeft,
    tight,
    neededMonthly,
  }
}

const documentStepIds = new Set([
  'passaporte',
  'certidao',
  'nome',
  'militar',
  'diploma',
  'antecedentes',
  'cdam',
  'conjuge',
  'filhos',
  'pet',
])

export function withActionChecks(plan, actionChecks = {}) {
  const steps = (plan?.steps || []).map((step) => ({
    ...step,
    done: Object.prototype.hasOwnProperty.call(actionChecks, step.id) ? Boolean(actionChecks[step.id]) : step.done,
  }))
  return { ...plan, steps }
}

export function actionDocumentList(plan, actionDocs = {}) {
  return (plan?.steps || [])
    .filter((step) => documentStepIds.has(step.id))
    .map((step) => {
      const stored = actionDocs[step.id]
      const status = stored || (step.done ? 'pronto' : 'pendente')
      return {
        id: step.id,
        name: step.title,
        note: step.detail,
        status,
        done: step.done,
      }
    })
}

const passportLabel = {
  nao: 'Não tem',
  curto: 'Vence em menos de 1 ano',
  valido: 'Válido por mais de 1 ano',
}
const civilLabel = {
  solteiro: 'Solteiro(a)',
  casado: 'Casado(a)',
  uniao: 'União estável',
  divorciado: 'Divorciado(a)',
  viuvo: 'Viúvo(a)',
}
const nameChangeLabel = {
  sim: 'Mudou',
  nao: 'Não mudou',
  'sim-antigo': 'Mudou, e o documento está no nome antigo',
  'sim-atual': 'Mudou, e o documento já está no nome atual',
}
const nameDocLabel = {
  antigo: 'Documento ainda no nome antigo',
  atual: 'Documento já no nome atual',
}
const sexLabel = { feminino: 'Feminino', masculino: 'Masculino', 'nao-informar': 'Preferiu não informar' }
const sustainLabel = Object.fromEntries([
  ...SUSTAIN_OPTIONS.map((row) => [row.id, row.label]),
  ['indeciso', 'Outro motivo ou ainda estou decidindo'],
  ['proposta', 'Tenho contrato ou proposta de uma empresa em Portugal'],
  ['aposentadoria', 'Vou viver de aposentadoria ou rendimentos próprios'],
])
const whenLabel = {
  '6m': 'Até 6 meses',
  '12m': '6 a 12 meses',
  '2a': '1 a 2 anos',
  data: 'Data específica',
  'sem-data': 'Ainda sem data',
}
const partyLabel = {
  so: 'Só a pessoa',
  conjuge: 'Com cônjuge ou companheiro(a)',
  filhos: 'Com filhos',
  ambos: 'Com cônjuge e filhos',
}
const cdamLabel = { tenho: 'Já tem', nao: 'Ainda não', 'nao-sei': 'Não sabe o que é' }
const descentLabel = {
  pais: 'Pai ou mãe',
  avos: 'Avô ou avó',
  distante: 'Só bisavô ou alguém mais distante',
  nao: 'Não',
  'nao-sei': 'Não sabe',
}
const levelLabel = {
  medio: 'Médio',
  tecnico: 'Técnico',
  superior: 'Superior completo',
  pos: 'Pós, mestrado ou doutorado',
}
const ventureKnownLabel = { sim: 'Já sabe', nao: 'Ainda não' }
const ventureExploreLabel = {
  servicos: 'Serviços locais',
  comida: 'Comida e bebida',
  comercio: 'Comércio ou loja',
  digital: 'Negócio digital ou online',
  descobrir: 'Descobrir do zero',
}

function ventureExploreLabels(list) {
  if (!Array.isArray(list)) return []
  return list.map((id) => ventureExploreLabel[id]).filter(Boolean)
}

function dateLabel(iso) {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return ''
  const [year, month, day] = iso.split('-')
  return `${day}/${month}/${year}`
}

export function intakeFacts(answers = {}) {
  if (!answers || typeof answers !== 'object') return []
  const facts = []
  const add = (label, value) => {
    if (value) facts.push({ label, value })
  }
  add('Passaporte', passportLabel[answers.passport])
  const state = stateName[answers.state]
  add('Onde mora', [answers.city, state].filter(Boolean).join(', '))
  add('Nome completo', String(answers.name || '').trim())
  add('Estado civil', civilLabel[answers.civil])
  add('Mudança de nome', nameChangeLabel[answers.nameChange])
  add('Documento com o nome', nameDocLabel[answers.nameDoc])
  add('Nascimento', dateLabel(answers.birth))
  add('Sexo no documento', sexLabel[answers.sex])
  add('Como vai se sustentar', sustainLabel[answers.sustain])
  add(
    answers.sustain === 'emprego' ? 'Área de emprego' : 'Profissão',
    answers.jobKnown === 'nao' ? 'Ainda não sabe' : String(answers.job || '').trim(),
  )
  add('Já sabe o que empreender', ventureKnownLabel[answers.ventureKnown])
  add('Negócio', String(answers.venture || '').trim())
  add('Quer estudar', ventureExploreLabels(answers.ventureExplore).join(', '))
  add(
    'Reserva de emergência',
    { tenho: 'Já tem', pretendo: 'Pretende juntar', nao: 'Ainda não' }[answers.reserve],
  )
  add('Renda mensal', answers.income === 'pular' ? 'Preferiu não dizer' : incomeLabel[answers.income])
  add(
    'Consegue guardar no mês',
    { sim: 'Sim', 'as-vezes': 'Às vezes', nao: 'Ainda não' }[answers.saveMonth],
  )
  add(
    'Formação',
    [levelLabel[answers.education], String(answers.area || '').trim(), answers.years ? `${answers.years} anos` : '']
      .filter(Boolean)
      .join(' · '),
  )
  add('Passagem aérea', { sim: 'Já comprou', nao: 'Ainda não' }[answers.ticket])
  add(
    answers.ticket === 'sim' ? 'Data da ida' : 'Quando quer se mudar',
    answers.when === 'data' || answers.ticket === 'sim'
      ? dateLabel(answers.moveDate) || 'Data específica'
      : whenLabel[answers.when],
  )
  if (Array.isArray(answers.have) && answers.have.length && !answers.have.includes('nada')) {
    const portugal = Boolean(answers.cdam || answers.descent || answers.party || answers.have.includes('antecedentes'))
    const owned = haveOptions({ code: portugal ? 'PT' : '' }, answers)
      .filter((item) => answers.have.includes(item.id) && item.id !== 'nada')
      .map((item) => item.label)
    add('Já tem em mãos', owned.join(', '))
  } else if (answers.have?.includes('nada')) {
    add('Já tem em mãos', 'Nada disso')
  }
  add('Quem vai', partyLabel[answers.party])
  if (answers.kids) add('Filhos', String(answers.kids))
  add(
    'Passaporte de quem vai junto',
    {
      nao: 'Não tem',
      curto: 'Vence em menos de 1 ano',
      valido: 'Válido por mais de 1 ano',
    }[answers.partnerPassport],
  )
  add(
    'Nome de quem vai junto',
    {
      ok: 'Correto',
      diferente: 'Diferente ou desatualizado',
      'nao-sei': 'Ainda não conferiu',
    }[answers.partnerName],
  )
  add(
    'Passaporte dos filhos',
    {
      todos: 'Todos têm',
      alguns: 'Alguns têm',
      nenhum: 'Nenhum tem',
    }[answers.kidsPassport],
  )
  add(
    'Nome dos filhos',
    {
      ok: 'Correto',
      diferente: 'Há divergência',
      'nao-sei': 'Ainda não conferiu',
    }[answers.kidsName],
  )
  add('Pet', answers.pet === 'sim' ? 'Sim' : answers.pet === 'nao' ? 'Não' : '')
  add(
    'Levar o pet',
    {
      sim: 'Pretende levar',
      nao: 'Não',
      ainda: 'Ainda não sabe',
    }[answers.petTake],
  )
  add('CDAM', cdamLabel[answers.cdam])
  add('Descendência portuguesa', descentLabel[answers.descent])
  add('Certidão do ascendente', answers.certificate === 'tenho' ? 'Já tem' : answers.certificate === 'nao' ? 'Ainda não' : '')
  return facts
}
