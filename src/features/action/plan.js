import { getPassportPostForCity } from '../../data/passportPosts'
import {
  SUSTAIN_OPTIONS,
  migrateSustainId,
  buscaEmpregoAjuda,
  canalEntregaTexto,
  prazoDecisaoTexto,
  parametro,
  formatAtualizadoEm,
  centrosVfsParaUf,
  VFS_LOCALIZADOR_URL,
  EMB_BRASILIA_VISTOS_URL,
  fonteById,
} from '../../data/portugal'
import { taskVideoById, videosForTask } from '../../data/taskVideos'
import { buildStudyPlan } from './studyPlan'
import {
  ENEM_AREAS,
  GOAL_OPTIONS,
  STUDY_FRAME_OPTIONS,
  STUDY_LEVELS,
  STUDY_PATH_ON,
  studyLevelLabel,
} from '../../data/portugal/estudo'

export { STUDY_PATH_ON }

/** Quem já tinha formulário antes desta pergunta continua no plano de morar. */
export function resolvedGoal(country, answers = {}) {
  if (!STUDY_PATH_ON || country?.code !== 'PT') return 'morar'
  if (GOAL_OPTIONS.some((item) => item.id === answers.goal)) return answers.goal
  if (answers.goal === '') return ''
  if (answers.sustain || answers.passport || answers.city) return 'morar'
  return ''
}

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
  if (answers.goal === 'estudo') {
    options.push({ id: 'historico', label: 'Histórico escolar' })
    options.push({ id: 'certificado', label: 'Certificado de conclusão do ensino médio' })
  } else {
    options.push({ id: 'diploma', label: 'Diploma em mãos' })
  }
  if (country.code === 'PT') {
    options.push({ id: 'antecedentes', label: 'Certidão de antecedentes da Polícia Federal' })
  }
  options.push({ id: 'nada', label: 'Nada disso' })
  return options
}

function personalSteps(country, answers) {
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

  if (answers.civil === 'casado') {
    steps.push(...nameChangeSteps(answers, 'O seu nome mudou depois do casamento?'))
  }

  if (country.code === 'PT' && answers.civil) {
    steps.push(...partySteps(answers))
  }

  if (answers.civil === 'divorciado' || answers.civil === 'viuvo') {
    const nameChangeTitle = {
      divorciado: 'O seu nome mudou depois do divórcio?',
      viuvo: 'O seu nome mudou depois de ficar viúvo(a)?',
    }[answers.civil]
    steps.push(...nameChangeSteps(answers, nameChangeTitle))
  }

  steps.push(
    {
      id: 'identity',
      kind: 'identity',
      title: 'Data de nascimento e sexo no documento',
      hint: 'A idade e o sexo do documento definem a quitação militar na lista do passaporte.',
    },
  )

  return steps
}

function nameChangeSteps(answers, title) {
  const steps = [
    choice('nameChange', title, 'Se mudou, o plano confere se o documento já está no nome atual.', [
      { id: 'sim', label: 'Sim, o nome mudou' },
      { id: 'nao', label: 'Não, o nome não mudou' },
    ]),
  ]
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
  return steps
}

function partySteps(answers) {
  const steps = [
    {
      id: 'party',
      kind: 'party',
      title: 'Quem vai com você?',
      hint: 'Marque se alguma dessas pessoas vai com você. Filho que não viaja com os dois pais precisa de autorização.',
    },
  ]

  if (partyHas(answers, 'conjuge')) {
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
          { id: 'nao-sei', label: 'Ainda não conferi' },
        ],
      ),
    )
  }

  if (partyHas(answers, 'filhos')) {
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

  return steps
}

function closingSteps(country, answers, goal) {
  const studying = goal === 'estudo'
  const steps = []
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
      title: studying ? 'Quando você quer começar?' : 'Quando você quer se mudar?',
      hint: studying
        ? 'O prazo ordena a candidatura e o visto. Sem data, o plano não aperta o calendário. Se já tiver o dia, informe.'
        : 'O prazo ordena a lista. Sem data, o plano não aperta o calendário. Se já tiver o dia, informe.',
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
    choice(
      'pet',
      'Você pretende levar algum animal de estimação?',
      'Algumas etapas precisam começar meses antes do voo. Se a resposta for sim, montamos um plano só do pet em paralelo ao passaporte.',
      [
        { id: 'sim', label: 'Sim' },
        { id: 'nao', label: 'Não' },
      ],
    ),
  )
  if (answers.pet === 'sim') {
    steps.push(
      choice(
        'petTake',
        studying ? 'O pet vai com você nesta viagem?' : 'O pet vai com você nesta mudança?',
        'Se ainda não souber, você pode simular o caminho sem tarefas obrigatórias. Se mudar para Não, o plano do pet fica arquivado sem apagar o histórico.',
        [
          { id: 'sim', label: 'Sim' },
          { id: 'nao', label: 'Não' },
          { id: 'ainda', label: 'Ainda não sei' },
        ],
      ),
    )
    if (answers.petTake === 'ainda') {
      steps.push({
        id: 'petSim',
        kind: 'pet-intro',
        title: 'Você pode simular o plano do pet',
        hint: 'Nenhuma tarefa fica obrigatória enquanto a resposta for “Ainda não sei”. No plano de ação, abra a seção Viagem com meu pet para estudar o caminho.',
      })
    }
  }

  if (country.code === 'PT') {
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

function studyQuestions(answers) {
  const steps = [
    choice('studyLevel', 'O que você quer estudar?', 'A primeira versão do plano organiza a faculdade. Os outros níveis entram com o que já dá para conferir.', STUDY_LEVELS),
    choice(
      'studyAccepted',
      'Você já tem aceite de uma instituição?',
      'Com o aceite, o plano pula a escolha do curso e vai para matrícula, documentos e visto.',
      [
        { id: 'sim', label: 'Sim, já fui aceito' },
        { id: 'nao', label: 'Ainda não' },
      ],
    ),
  ]

  if (answers.studyAccepted === 'sim') {
    steps.push(
      choice('studyDeadlinesKnown', 'Você já sabe os prazos de matrícula, pagamento e chegada?', 'Essas datas passam a organizar o plano.', [
        { id: 'sim', label: 'Sim' },
        { id: 'nao', label: 'Ainda não' },
      ]),
    )
    if (answers.studyDeadlinesKnown === 'sim') {
      steps.push({
        id: 'studyDeadlines',
        kind: 'text',
        field: 'studyDeadlines',
        title: 'Quais são esses prazos?',
        hint: 'Pode escrever a data da matrícula, do pagamento e da chegada, do jeito que a instituição enviou.',
        label: 'Prazos',
      })
    }
    steps.push(
      choice(
        'citizenship',
        'Além da brasileira, você tem cidadania portuguesa ou de outro país da União Europeia?',
        'A cidadania pode mudar o visto e a forma de entrar no curso.',
        [
          { id: 'so-brasileira', label: 'Não, só a brasileira' },
          { id: 'portuguesa', label: 'Sim, portuguesa' },
          { id: 'europeia', label: 'Sim, de outro país da União Europeia ou do Espaço Econômico Europeu' },
          { id: 'nao-sei', label: 'Não sei' },
        ],
      ),
    )
    return steps
  }

  if (answers.studyAccepted !== 'nao') return steps

  const level = answers.studyLevel
  if (level === 'mestrado' || level === 'doutorado') {
    steps.push(
      choice('schoolDone', 'Você já terminou a faculdade?', 'Mestrado e doutorado pedem a formação anterior.', [
        { id: 'sim', label: 'Sim' },
        { id: 'nao', label: 'Ainda não' },
      ]),
    )
  } else if (level && level !== 'idioma' && level !== 'intercambio') {
    steps.push(
      choice('schoolDone', 'Você já terminou o ensino médio?', 'Sem a conclusão, a candidatura à faculdade ainda não começa.', [
        { id: 'sim', label: 'Sim' },
        { id: 'nao', label: 'Ainda não' },
      ]),
    )
    if (answers.schoolDone === 'nao') {
      steps.push(
        choice('schoolWhen', 'Quando você termina o ensino médio?', 'A faculdade diz se aceita quem ainda está terminando. Confira no edital antes de se candidatar.', [
          { id: 'este-ano', label: 'Neste ano' },
          { id: 'depois', label: 'Daqui a mais de um ano' },
          { id: 'nao-sei', label: 'Ainda não sei' },
        ]),
      )
    }
  }

  steps.push(
    choice(
      'citizenship',
      'Além da brasileira, você tem cidadania portuguesa ou de outro país da União Europeia?',
      'Quem tem essa cidadania pode entrar por outro concurso, sem usar o ENEM do mesmo jeito.',
      [
        { id: 'so-brasileira', label: 'Não, só a brasileira' },
        { id: 'portuguesa', label: 'Sim, portuguesa' },
        { id: 'europeia', label: 'Sim, de outro país da União Europeia ou do Espaço Econômico Europeu' },
        { id: 'nao-sei', label: 'Não sei' },
      ],
    ),
  )

  if (answers.citizenship !== 'portuguesa' && (level === 'faculdade' || level === 'nao-sei' || level === 'tecnico')) {
    steps.push({
      id: 'studyFrame',
      kind: 'picks',
      field: 'studyFrame',
      title: 'Alguma destas situações é a sua?',
      hint: 'Elas podem tirar você do concurso de estudante internacional. Filho só conta se tiver menos de 21 anos ou depender de você. Pai ou mãe só conta se depender de você.',
      options: STUDY_FRAME_OPTIONS,
    })
  }

  steps.push(
    choice('studyAreaKnown', 'Você já sabe o curso ou a área?', 'Se ainda não souber, o plano começa pela escolha.', [
      { id: 'sim', label: 'Sim' },
      { id: 'nao', label: 'Ainda não sei' },
    ]),
  )
  if (answers.studyAreaKnown === 'sim') {
    steps.push({
      id: 'studyArea',
      kind: 'text',
      field: 'studyArea',
      title: 'Qual curso ou área?',
      hint: 'Pode ser o nome do curso ou só a área, como saúde, direito ou informática.',
      label: 'Curso ou área',
    })
  }

  if (level === 'faculdade' || level === 'nao-sei') {
    steps.push(
      choice('enem', 'Você fez o ENEM?', 'Cada faculdade escolhe as edições, a nota mínima e o peso de cada prova.', [
        { id: 'sim', label: 'Sim' },
        { id: 'nao', label: 'Não' },
        { id: 'nao-sei', label: 'Não lembro a nota' },
      ]),
    )
    if (answers.enem === 'sim') {
      steps.push({
        id: 'enemScores',
        kind: 'enem',
        title: 'De qual ano é o ENEM e quais foram as notas?',
        hint: 'Use a edição que você quer apresentar. Se fez mais de uma, informe a que tiver as notas que pretende usar.',
      })
    }
  }

  return steps
}

export function stepsFor(country, answers) {
  const portugal = country.code === 'PT'
  const goal = resolvedGoal(country, answers)
  if (portugal && STUDY_PATH_ON) {
    const goalStep = choice(
      'goal',
      'O que você quer fazer em Portugal?',
      'A resposta muda as perguntas. Morar segue o plano de mudança. Estudar monta o caminho do curso.',
      GOAL_OPTIONS,
    )
    if (!goal) return [goalStep]
    if (goal === 'visitar' || goal === 'indeciso') {
      return [
        goalStep,
        {
          id: 'goal-hold',
          kind: 'hold',
          title: goal === 'visitar' ? 'O plano de visita ainda está sendo preparado' : 'Vamos separar os caminhos quando o plano estiver pronto',
          hint:
            goal === 'visitar'
              ? 'Por enquanto, o Rumo monta o plano de quem vai morar ou estudar. Você pode voltar e escolher outra opção.'
              : 'Quando o plano de visita estiver pronto, esta opção compara morar, estudar e visitar. Por enquanto, escolha morar ou estudar.',
        },
      ]
    }
    if (goal === 'estudo') {
      return [goalStep, ...personalSteps(country, answers), ...studyQuestions(answers), ...closingSteps(country, answers, 'estudo')]
    }
  }

  const steps = personalSteps(country, answers)
  if (portugal && STUDY_PATH_ON) {
    steps.unshift(
      choice(
        'goal',
        'O que você quer fazer em Portugal?',
        'A resposta muda as perguntas. Morar segue o plano de mudança. Estudar monta o caminho do curso.',
        GOAL_OPTIONS,
      ),
    )
  }

  steps.push(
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

  steps.push(...closingSteps(country, answers, 'morar'))
  return steps
}

export const PARTY_WHO_OPTIONS = [
  { id: 'conjuge', label: 'Cônjuge' },
  { id: 'filhos', label: 'Filhos' },
  { id: 'pai', label: 'Pai' },
  { id: 'mae', label: 'Mãe' },
]

const PARTY_WHO_IDS = PARTY_WHO_OPTIONS.map((row) => row.id)

/** Quem vai junto. Planos antigos só têm `party`; a lista nova fica em `partyWho`. */
export function partyWhoOf(answers) {
  if (Array.isArray(answers?.partyWho)) {
    return PARTY_WHO_IDS.filter((id) => answers.partyWho.includes(id))
  }
  if (answers?.party === 'conjuge') return ['conjuge']
  if (answers?.party === 'filhos') return ['filhos']
  if (answers?.party === 'ambos') return ['conjuge', 'filhos']
  return []
}

export function partyHas(answers, id) {
  return partyWhoOf(answers).includes(id)
}

export function partyCodeOf(who) {
  const spouse = who.includes('conjuge')
  const kids = who.includes('filhos')
  if (spouse && kids) return 'ambos'
  if (spouse) return 'conjuge'
  if (kids) return 'filhos'
  if (who.length) return 'familia'
  return 'so'
}

export function partyAnswerLabel(answers) {
  const who = partyWhoOf(answers)
  if (!who.length) return answers?.party || Array.isArray(answers?.partyWho) ? 'Só eu' : ''
  return who.map((id) => PARTY_WHO_OPTIONS.find((row) => row.id === id)?.label).filter(Boolean).join(', ')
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
  if (step.kind === 'pet-intro' || step.kind === 'hold') return step.kind === 'pet-intro'
  if (step.kind === 'enem') {
    const year = Number(answers.enemYear)
    if (!Number.isInteger(year) || year < 2009 || year > now.getFullYear()) return false
    return ENEM_AREAS.every((area) => {
      const score = Number(String(answers[area.id] || '').replace(',', '.'))
      return String(answers[area.id] || '').trim() !== '' && Number.isFinite(score) && score >= 0 && score <= 1000
    })
  }
  if (step.kind === 'picks') {
    return Array.isArray(answers[step.field]) && answers[step.field].length > 0
  }
  if (step.kind === 'party') {
    if (!partyHas(answers, 'filhos')) return true
    const kids = Number(answers.kids)
    return kids >= 1 && kids <= 8
  }
  return false
}

function knowsVisaDelivery(answers) {
  const v = answers?.visaDeliveryDate
  if (!v) return false
  if (v === 'sim') return true
  return /^\d{4}-\d{2}-\d{2}$/.test(String(v))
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
    title: 'Descobrir se preciso da certidão de nascimento ou de casamento',
    detail:
      'Uma certidão é um documento oficial que confirma uma informação. Por exemplo, a de nascimento mostra quando e onde você nasceu. Vamos conferir se você precisa apresentar alguma certidão para tirar o passaporte.',
    done: has(answers, 'certidao'),
  })

  steps.push({
    id: 'nome',
    title: 'Comparar meu nome nos documentos',
    detail: name
      ? `Seu nome completo é o nome junto com todos os sobrenomes. Vamos conferir se os documentos mostram o mesmo nome que você informou ao Rumo, ${name}, ou se existe uma explicação para a diferença.`
      : 'Seu nome completo é o nome junto com todos os sobrenomes. Vamos conferir se os documentos mostram o mesmo nome ou se existe uma explicação para a diferença.',
    done: !oldName && has(answers, 'certidao') && answers.passport === 'valido',
  })

  if (needsMilitary) {
    steps.push({
      id: 'militar',
      title: 'Conferir se tenho alguma pendência com o serviço militar',
      detail:
        'Alistamento é quando você informa seus dados às Forças Armadas. Estar em dia significa que você cumpriu o que precisava no seu caso. Quem foi dispensado de servir também pode estar em dia.',
      done: false,
    })
  }

  if (answers.passport === 'nao' && oldName) {
    steps.push({
      id: 'passaporte',
      title: 'Tirar meu passaporte já no nome atual',
      detail: `O passaporte é o documento que identifica você quando viaja para outro país. Com certidão e nome conferidos, escolha dia e horário do atendimento em ${place}.`,
      done: false,
    })
  } else if (oldName) {
    steps.push({
      id: 'passaporte',
      title: 'Atualizar o passaporte para o nome atual',
      detail: `O passaporte é o documento que identifica você quando viaja para outro país. Leve a ${cert.toLowerCase()} ao atendimento em ${place}. Enquanto o passaporte estiver no nome antigo, tradução e pedido de visto ficam para depois.`,
      done: false,
    })
  } else if (answers.passport === 'nao') {
    steps.push({
      id: 'passaporte',
      title: 'Tirar meu passaporte',
      detail: `O passaporte é o documento que identifica você quando viaja para outro país. Separe os documentos da lista e escolha dia e horário do atendimento em ${place}.`,
      done: false,
    })
  } else if (answers.passport === 'curto') {
    steps.push({
      id: 'passaporte',
      title: 'Renovar o passaporte antes do pedido',
      detail: portugal
        ? `O passaporte identifica você na viagem. No visto, a regra costuma ser validade de mais de 3 meses além da estada. Escolha dia e horário em ${place}.`
        : `O passaporte identifica você na viagem. Escolha dia e horário da renovação em ${place}.`,
      done: false,
    })
  } else {
    steps.push({
      id: 'passaporte',
      title: 'Já tenho passaporte válido',
      detail: portugal
        ? 'Válido por mais de 1 ano. No visto, a regra costuma ser mais de 3 meses além da estada prevista. Confira a validade antes de qualquer novo pedido.'
        : 'Válido por mais de 1 ano. Confira a validade antes de qualquer novo pedido.',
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
      title: 'Guardar o documento que comprova que terminei meu curso',
      detail: markedDiploma
        ? 'O diploma é o documento que a escola ou faculdade entrega para mostrar que você terminou um curso. Guarde o original e uma cópia legível. Antes de gastar, pergunte o que a empresa ou faculdade em Portugal precisa.'
        : [
            area,
            years,
            'O diploma mostra que você terminou um curso. Antes de gastar com tradução ou reconhecimento, confirme o que o destino realmente pede.',
          ]
            .filter(Boolean)
            .join('. '),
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
  } else     if (sustain === 'emprego') {
    const job = String(answers.job || '').trim()
    const busca = buscaEmpregoAjuda()
    steps.push({
      id: 'rota',
      title: 'Procurar trabalho enquanto ainda estou no Brasil',
      detail: job
        ? `Uma vaga é um trabalho para o qual uma empresa quer contratar alguém. Comece pelo currículo e procure uma vaga de ${job}. ${busca.texto}`
        : `Uma vaga é um trabalho para o qual uma empresa quer contratar alguém. Comece pelo currículo e pelas candidaturas. ${busca.texto}`,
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
      title: 'Escolher onde começar a morar',
      detail:
        'Quando você vir “quarto para alugar”, normalmente vai usar um quarto e pode dividir cozinha ou banheiro. Já “T1” quer dizer um imóvel com um quarto. Compare o mesmo tipo de moradia em duas cidades.',
      done: false,
    })
  }

  if (portugal) {
    if (age == null || age >= 16) {
      const knowsDelivery = knowsVisaDelivery(answers)
      steps.push({
        id: 'antecedentes',
        title: knowsDelivery
          ? 'Pedir a certidão de antecedentes criminais'
          : 'Entender a certidão de antecedentes criminais',
        detail: knowsDelivery
          ? 'É um documento da Polícia Federal que informa se aparecem registros criminais em seu nome. Peça perto do dia em que vai apresentar os documentos do visto.'
          : 'É um documento da Polícia Federal que informa se aparecem registros criminais em seu nome. Ele pode fazer parte do pedido de visto. Espere até saber em que dia vai apresentar os documentos do visto para não pedir cedo demais.',
        done: has(answers, 'antecedentes'),
      })
    }

    if (answers.cdam === 'tenho') {
      steps.push({
        id: 'cdam',
        title: 'Entender como buscar atendimento médico em Portugal',
        detail:
          'Você já tem o Certificado de Direito à Assistência Médica, também chamado de CDAM ou PB4. Guarde-o e confira o que a lista do visto pede.',
        done: true,
      })
    } else {
      steps.push({
        id: 'cdam',
        title: 'Entender como buscar atendimento médico em Portugal',
        detail:
          'Existe um documento gratuito do governo brasileiro, o Certificado de Direito à Assistência Médica (CDAM ou PB4), que em alguns casos permite usar a rede pública em Portugal. Confira o que a lista do seu visto aceita.',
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

    if (partyHas(answers, 'conjuge')) {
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
    if (partyHas(answers, 'filhos')) {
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
      title: 'Descobrir como pedir permissão para ir morar em Portugal',
      detail: `O visto é uma autorização que um país dá para você viajar até lá por um motivo específico, como estudar ou trabalhar. O passaporte mostra quem você é. O visto indica para qual finalidade e em quais condições você pode viajar. ${vfs.texto}`,
      done: false,
    })
  }

  if (answers.pet === 'sim' && answers.petTake === 'ainda') {
    steps.push({
      id: 'pet',
      title: 'Decidir se o pet vai junto',
      detail:
        'Você pode estudar o plano do pet sem tarefas obrigatórias. Se decidir levar, mude a resposta para Sim e monte a ficha do animal.',
      done: false,
    })
  } else if (answers.pet === 'sim' && answers.petTake === 'sim') {
    const petName =
      Array.isArray(answers.pets) && answers.pets.find((row) => !row.archived && row.name)?.name
    steps.push({
      id: 'pet',
      title: petName ? `Seguir o plano de viagem com ${petName}` : 'Seguir o plano de viagem com meu pet',
      detail:
        'A seção Viagem com o pet corre em paralelo ao passaporte e à procura de trabalho. Não espere a aprovação do visto do tutor para começar.',
      done: false,
    })
  }

  if (answers.reserve === 'tenho') {
    steps.push({
      id: 'reserva-saldo',
      title: 'Anotar quanto já tenho separado',
      detail:
        'Reserva é o dinheiro que você separa para usar enquanto se organiza. Saber o valor de hoje ajuda a ver o que ainda falta.',
      done: false,
    })
    steps.push({
      id: 'reserva-meta',
      title: 'Calcular quanto quero levar',
      detail:
        'Meta é quanto você quer ter guardado. Imagine que chegou hoje e ainda não recebeu o primeiro salário. Como pagaria a comida e a moradia até lá?',
      done: false,
    })
  } else {
    steps.push({
      id: 'reserva-meta',
      title: 'Calcular quanto quero levar',
      detail:
        'Reserva é o dinheiro que você separa para usar enquanto se organiza. Meta é quanto você quer ter guardado para os primeiros meses.',
      done: false,
    })
  }

  if (answers.reserve === 'tenho' && answers.saveMonth && answers.saveMonth !== 'nao') {
    steps.push({
      id: 'reserva-mensal',
      title: 'Escolher quanto consigo guardar por mês',
      detail:
        'Pense no próximo dinheiro que vai receber. Depois de pagar moradia, comida e outras contas essenciais, quanto dá para separar para a mudança?',
      done: false,
    })
  } else if (answers.reserve !== 'tenho') {
    if (answers.saveMonth === 'sim') {
      steps.push({
        id: 'reserva-mensal',
        title: 'Escolher quanto consigo guardar por mês',
        detail:
          'Você já consegue guardar depois das contas. Escolha um valor por mês até chegar na meta. Escolher quanto pretende guardar não muda o saldo.',
        done: false,
      })
    } else if (answers.saveMonth === 'as-vezes') {
      steps.push({
        id: 'reserva-mensal',
        title: 'Escolher quanto consigo guardar por mês',
        detail:
          'Você guarda às vezes. Um valor baixo e constante costuma funcionar melhor do que esperar sobrar muito.',
        done: false,
      })
    } else if (answers.saveMonth === 'nao') {
      steps.push({
        id: 'reserva-mensal',
        title: 'Escolher quanto consigo guardar por mês',
        detail:
          'Ainda não sobra no mês. Antes de apertar a meta da mudança, veja o que dá para ajustar nas contas.',
        done: false,
      })
    } else {
      steps.push({
        id: 'reserva-mensal',
        title: 'Escolher quanto consigo guardar por mês',
        detail:
          'Com a meta na mão, escolha um valor mensal que caiba na sua renda até a mudança.',
        done: false,
      })
    }
  }

  if (finance) {
    const pace = financePace(finance, answers, now)
    if (pace?.tight) {
      steps.push({
        id: 'juntar-mais',
        title: 'Ver o que posso fazer se faltar dinheiro',
        detail:
          'Pelo que você contou, na data escolhida talvez ainda falte dinheiro para chegar à sua meta. Dá para testar outra data, rever gastos ou ideias para juntar mais — sem mudar nada até você confirmar.',
        done: false,
      })
    }
  }

  if (portugal) {
    steps.push({
      id: 'meios',
      title: 'Entender como mostrar que tenho dinheiro para viver em Portugal',
      detail:
        'Quem analisa o visto pode pedir uma prova de como você vai pagar moradia, comida e outras despesas. Nos sites oficiais isso aparece como “meios de subsistência”. O que serve como prova depende do motivo da mudança.',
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
          title: 'Conferir meu voo',
          detail: `Passagem é a compra da viagem de avião. Sua confirmação${answers.moveDate ? ` para ${dateLabel(answers.moveDate)}` : ''} deve mostrar data, aeroportos, nomes e o código da reserva (também chamado de localizador).`,
          done: false,
        }
      : {
          id: 'passagem',
          title: 'Conferir meu voo',
          detail: soon
            ? 'Passagem é a compra da viagem de avião. Você já pode pesquisar preços. Se precisar de visto, a VFS recomenda esperar ter o visto em mãos antes de comprar.'
            : 'Passagem é a compra da viagem de avião. Você já pode pesquisar preços. Se precisar de visto, a VFS recomenda esperar ter o visto em mãos antes de comprar.',
          done: false,
        },
  )

  if (portugal) {
    steps.push(
      {
        id: 'aima',
        title: 'Ver se já tenho dia marcado para cuidar da minha residência',
        detail:
          '“Residência” aqui fala da autorização para viver em Portugal. A agência que cuida desse atendimento se chama Agência para a Integração, Migrações e Asilo (AIMA).',
        done: false,
      },
      {
        id: 'morada',
        title: 'Guardar uma prova de onde vou morar',
        detail:
          'Em Portugal, “morada” quer dizer endereço. Quando alguém pede um comprovante de morada, está pedindo um documento que ajude a mostrar onde você vive.',
        done: false,
      },
      {
        id: 'numeros',
        title: 'Entender os três números que posso precisar em Portugal',
        detail:
          'São três números usados por serviços diferentes: o NIF (impostos), o NISS (Segurança Social) e o número de utente (saúde). Você pode já ter algum deles.',
        done: false,
      },
      {
        id: 'banco',
        title: 'Descobrir como abrir uma conta no banco',
        detail:
          'Uma conta bancária permite receber e movimentar dinheiro. Antes de escolher o banco, descubra o que ele pede e quanto cobra para manter a conta.',
        done: false,
      },
    )
  }

  if (answers.income && answers.income !== 'pular') {
    notes.push(`Renda informada: ${incomeLabel[answers.income]}. Use a aba Reserva para organizar a meta com o que cabe no mês.`)
  } else if (answers.income === 'pular') {
    notes.push('Renda não informada. Na aba Reserva você ainda organiza a meta pelo valor mensal que quiser guardar.')
  }

  const plan = {
    steps,
    notes,
    alert: bottleneckAlert({ answers, soon, oldName, steps }),
  }
  if (STUDY_PATH_ON && country.code === 'PT' && answers.goal === 'estudo') {
    return buildStudyPlan(country, answers, plan)
  }
  return plan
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
  if (answers.goal === 'estudo') return 'estudo'
  const sustain = migrateSustainId(answers.sustain)
  if (sustain === 'remoto' || sustain === 'estudo') return sustain
  if (sustain === 'contrato' || sustain === 'emprego') return 'emprego'
  return null
}

/** Formulário concluído o bastante para montar o plano (recupera rascunho sobrescrito por engano). */
function looksLikeFinishedIntake(answers) {
  if (answers?.goal === 'estudo') {
    return Boolean(answers.passport && answers.city && answers.state && answers.studyLevel && answers.studyAccepted && answers.when)
  }
  if (answers?.goal === 'visitar' || answers?.goal === 'indeciso') return false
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
  'estudo-escola': 'rota',
  'estudo-enem': 'rota',
  'estudo-via': 'rota',
  'estudo-docs': 'rota',
  'estudo-candidatura': 'rota',
  'estudo-matricula': 'rota',
  'estudo-pagamento': 'reserva',
  'estudo-custo': 'reserva',
  aima: 'chegada',
  morada: 'chegada',
  numeros: 'chegada',
  banco: 'chegada',
}

/** Passos que podem seguir enquanto documentos ou visto ainda andam. */
const ADVANCE_IDS = new Set([
  'rota',
  'estudo-escola',
  'estudo-enem',
  'estudo-via',
  'estudo-docs',
  'estudo-candidatura',
  'estudo-matricula',
  'estudo-pagamento',
  'estudo-custo',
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
  if (step.id === 'consulado' && answers.goal === 'estudo' && answers.studyAccepted !== 'sim') {
    return {
      until: 'ter o aceite da instituição',
      how: 'O visto de estudo começa depois do aceite. Enquanto isso, escolha o curso e separe os documentos.',
    }
  }
  if (step.id === 'antecedentes' && !knowsVisaDelivery(answers)) {
    return {
      until: 'saber o dia em que vai apresentar os documentos do visto',
      how: 'Espere até conhecer essa data para não pedir a certidão cedo demais e ter de pagar outra apostila.',
    }
  }
  if (step.id === 'passagem' && answers.ticket !== 'sim' && answers.passport !== 'valido') {
    return {
      until: 'ter o passaporte com o visto, se o seu caso pedir visto',
      how: 'Você já pode pesquisar preços. A orientação da VFS é esperar o visto em mãos antes de comprar.',
    }
  }
  if (step.id === 'cdam' && answers.passport === 'nao') {
    return {
      until: 'ter o passaporte atualizado',
      how: 'Você já pode ler a orientação agora. O pedido do certificado pede passaporte válido.',
    }
  }
  if ((step.id === 'numeros' || step.id === 'banco') && answers.arrived !== 'sim') {
    return {
      until: 'estar em Portugal com um endereço',
      how: 'Você pode ler as orientações agora. O pedido em si costuma depender de endereço e documentos locais.',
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
  const hasVisaAnswer = answers.hasVisa === 'sim' || answers.hasVisa === 'nao'
  if (!passportPending && answers.hasVisa === 'sim') return null
  const date = dateLabel(answers.moveDate) || 'a data informada'
  const parts = []
  if (passportPending) parts.push('do passaporte')
  // Só fala em visto depois da pessoa responder “Não”.
  if (answers.hasVisa === 'nao') parts.push('de uma forma de pedir o visto')
  const text = parts.length
    ? `Você já comprou a passagem para ${date}, mas ainda precisa ${parts.join(' e ')}. Confira se dá para mudar a data do voo.`
    : `Você já comprou a passagem para ${date}. Confira se dá para mudar a data do voo, se precisar.`
  return {
    text,
    askVisa: !hasVisaAnswer,
  }
}

export function planStages(plan, answers = {}) {
  const buckets = Object.fromEntries(stageOrder.map((stage) => [stage.id, []]))
  for (const step of plan?.steps || []) {
    const stageId = stageByStep[step.id] || 'rota'
    if (!buckets[stageId]) buckets[stageId] = []
    buckets[stageId].push(step)
  }
  const jobHunt = migrateSustainId(answers.sustain) === 'emprego'
  return stageOrder
    .map((stage) => {
      let title = stage.title
      if (stage.id === 'rota' && answers.goal === 'estudo') title = 'Estudo'
      else if (stage.id === 'rota' && jobHunt) title = 'Trabalho e cidade'
      return { ...stage, title, steps: buckets[stage.id] || [] }
    })
    .filter((stage) => stage.steps.length > 0)
}

/** Primeira tarefa pendente do plano de ação (para atalhos na Ajuda). */
export function nextActionStep(plan, answers = {}, actionChecks = {}) {
  const checked = withActionChecks(plan, actionChecks)
  const buckets = planBuckets(checked, answers)
  const step = buckets.now[0] || (checked.steps || []).find((row) => !row.done)
  if (!step) return null
  const stage = planStages(checked, answers).find((item) => item.steps.some((row) => row.id === step.id))
  return { step, stageId: stage?.id || '', stageTitle: stage?.title || '' }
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
const CDAM_GOV_URL =
  'https://www.gov.br/pt-br/servicos/obter-certificado-de-direito-a-assistencia-medica'
const CDAM_EXPLANATION =
  'Este documento também é chamado de CDAM ou PB4. Abra o serviço, confira os documentos do seu caso e acompanhe o pedido no próprio site.'
const GOV_NIF_NISS_UTENTE_JOINT =
  'https://www.gov.pt/servicos/pedir-os-numeros-de-identificacao-fiscal-seguranca-social-e-nacional-de-utente-saude-para-estrangeiros'
const GOV_NIF_URL =
  'https://www.gov.pt/servicos/pedir-o-numero-de-identificacao-fiscal-para-pessoa-singular'
const GOV_NISS_URL =
  'https://www.gov.pt/servicos/pedir-o-numero-de-identificacao-da-seguranca-social-niss-'
const GOV_UTENTE_URL = 'https://www.gov.pt/servicos/pedir-o-numero-de-utente-do-sns'
const RECONHECIMENTO_SUPERIOR_URL =
  'https://www.gov.pt/servicos/pedir-o-reconhecimento-de-graus-academicos-estrangeiros-de-nivel-superior'
const BDP_ABRIR_CONTA_URL = 'https://clientebancario.bportugal.pt/faqs/abrir-uma-conta-bancaria'

export function stepHelp(step, answers = {}, country = null, context = {}) {
  if (!step) return null
  const destinationCity = context.destinationCity || null
  const finance = context.finance || null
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
        whatIs: [
          'O passaporte é um documento que identifica você quando viaja para outro país. O brasileiro comum parece um livrinho. Dentro dele há uma página com sua foto, seu nome e as datas de emissão e validade.',
          'Emissão é o dia em que ele foi feito. Validade indica até quando ele vale.',
        ],
        whyHere: oldName
          ? `Você vai precisar dele para se identificar na viagem. No seu caso, o passaporte precisa sair já no nome atual (${name}). Sem isso, tradução, apostila e visto ficam para depois. O passaporte sozinho não dá permissão para morar ou trabalhar em Portugal.`
          : 'Você vai precisar dele para se identificar na viagem. O passaporte sozinho não dá permissão para morar ou trabalhar em Portugal.',
        example:
          'Primeiro, confira a lista de documentos. Depois preencha o pedido na internet e guarde o protocolo, que é o número para encontrar seu pedido outra vez. Pague a taxa, escolha onde e quando será atendido (agendar significa escolher dia e horário), leve os originais e volte ao posto para buscar o passaporte.',
        primaryAction: {
          label:
            answers.passport === 'pedido'
              ? 'Acompanhar pedido'
              : answers.passport === 'valido'
                ? 'Conferir a validade'
                : 'Ver os documentos necessários',
          url:
            answers.passport === 'pedido'
              ? passportSchedule.url
              : answers.passport === 'valido'
                ? passport.url
                : passportDocs.url,
        },
        doneLabel: 'Já estou com meu passaporte',
        linkKind: 'Serviço do governo',
        office: officePayload,
        secondaryActions:
          answers.passport === 'valido'
            ? []
            : [
                {
                  label: 'Começar o pedido',
                  url: passportForm.url,
                },
              ],
        videos: videosForTask('passaporte'),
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
        tip: 'Ignore sites que prometem “furar fila”. Só o gov.br e a Polícia Federal emitem. O vídeo é opcional e não conclui a tarefa.',
      }
    },
    certidao: () => ({
      whatIs: [
        'Quando você nasceu, alguém da sua família ou outra pessoa responsável informou seu nascimento a um cartório. O cartório é um lugar autorizado a guardar informações oficiais, como nascimentos e casamentos.',
        'A informação que fica guardada lá é o registro. A certidão é o documento que você recebe com as informações desse registro. É por isso que, se perder o papel, você pode pedir outro.',
      ],
      whyHere: [
        'A Polícia Federal é o órgão que faz o passaporte brasileiro. Em alguns casos, ela precisa entender por que o nome de uma pessoa aparece de maneiras diferentes nos documentos.',
      ],
      example:
        'Imagine que Ana nasceu com o nome Ana Lima. Depois de se casar, passou a se chamar Ana Lima Souza. A certidão de casamento pode mostrar que esses dois nomes são da mesma pessoa.',
      primaryAction: {
        label: 'Descobrir qual documento procurar',
        url: '#descobrir-documento',
        internal: true,
        action: 'discover-doc',
      },
      secondaryActions: [
        {
          label: 'Ver a lista da Polícia Federal',
          url: passportDocs.url,
        },
      ],
      helpBranch: [
        { id: 'qual', label: 'Não sei qual certidão procurar', faqId: 'agora' },
        { id: 'perdi', label: 'Perdi minha certidão', faqId: 'nao-encontrei' },
        { id: 'nome', label: 'Meu nome mudou', faqId: 'agora' },
        { id: 'registro', label: 'Não sei onde fui registrado', faqId: 'nao-encontrei' },
      ],
      linkKind: 'Serviço do governo',
      doneChoices: [
        { id: 'lista-nao-pede', label: 'A lista não pede certidão no meu caso', completes: true },
        { id: 'tenho', label: 'Tenho a certidão que a lista pede', completes: true },
        { id: 'ajuda', label: 'Ainda preciso de ajuda', completes: false },
      ],
      faqs: [
        {
          id: 'reconheco',
          title: 'Como reconheço a minha?',
          paragraphs: [
            'Procure na pasta onde você ou sua família guarda documentos importantes. Leia o título no alto da folha ou do arquivo.',
            '“Certidão de Nascimento” — procure seu nome, a data e o lugar onde nasceu. Se aparecer a palavra “filiação”, é o campo com os nomes das pessoas registradas como seus pais.',
            '“Certidão de Casamento” — procure os nomes das duas pessoas que se casaram e a data do casamento. Se alguém mudou de sobrenome, confira como o nome ficou depois do casamento.',
            'Se só achou sua carteira de identidade, guarde-a por perto. É outro documento. Vamos conferir se ela e os demais documentos que você já tem bastam para o seu pedido.',
          ],
        },
        {
          id: 'agora',
          title: 'O que faço agora?',
          paragraphs: [
            'Seu nome mudou depois de casar, divorciar ou por outro motivo? A certidão precisa mostrar essa mudança — muitas vezes é a de casamento ou averbação no registro.',
            oldName
              ? 'Pelos dados que você já informou, houve mudança de nome. Veja na orientação da Polícia Federal qual documento mostra a mudança. Se mudou de nome mais de uma vez, confira se consegue mostrar cada mudança.'
              : 'Confira a lista da Polícia Federal para o seu caso. Se ela não pedir uma certidão e você já tiver os documentos necessários, pode seguir sem pedir uma cópia nova.',
            'Já encontrou a certidão pedida? Confira se dá para ler os dados e se ela mostra a informação que a Polícia Federal precisa.',
          ],
        },
        {
          id: 'nao-encontrei',
          title: 'Não encontrei minha certidão e preciso de outra',
          paragraphs: [
            'Primeiro confirme se vão pedir esse documento. Se precisar dele, entre em contato com o cartório que registrou o nascimento ou o casamento. Pedir uma “segunda via” significa pedir outra cópia oficial. Você não precisa registrar seu nascimento de novo.',
            'Se você não sabe qual foi o cartório, pergunte à família se tem uma cópia antiga ou procure orientação em um cartório de registro civil. Antes de pagar, confira o formato solicitado. Se pedirem “inteiro teor”, estão pedindo uma versão mais completa do que está guardado no registro.',
          ],
          copyModel:
            'Olá! Preciso de outra cópia da minha certidão de [nascimento ou casamento]. Como descubro se o registro está aí? Quais dados preciso informar, quanto custa e quando fica pronta?',
          videos: videosForTask('certidao', { condicao: 'nao-encontrei' }),
        },
        {
          id: 'terminei',
          title: 'Quando termino?',
          paragraphs: [
            'Escolha uma das respostas abaixo. As duas primeiras concluem a conferência. “Ainda preciso de ajuda” mantém a tarefa aberta.',
          ],
        },
      ],
      links: [passportDocs],
      tip: 'Casamento, por si só, não responde se o nome mudou. Confirme na lista o que o seu caso pede antes de pagar por uma cópia nova.',
    }),
    nome: () => ({
      whatIs:
        'Seu nome completo é o nome junto com todos os sobrenomes. Vamos conferir se os documentos mostram o mesmo nome ou se existe uma explicação para a diferença.',
      whyHere:
        'Uma diferença de sobrenome ou data de nascimento precisa ser resolvida antes do pedido de passaporte. Isso evita refazer tradução, apostila ou atendimento.',
      example:
        'Se em um documento está “Souza” e no outro “Sousa”, descubra se houve erro de escrita. Se você ganhou um sobrenome ao se casar, veja se a certidão mostra essa mudança.',
      primaryAction: name
        ? {
            label: 'Corrigir meu nome no Rumo',
            // Ajustar respostas no fluxo do país; campo nome é o passo `name` do formulário.
            url: country?.code ? `/paises/${country.code}?editar=1&campo=nome` : '/plano',
            internal: true,
          }
        : null,
      doneChoices: [
        { id: 'conferem', label: 'Meus dados conferem', completes: true },
        { id: 'mudou', label: 'Meu nome mudou', completes: false },
        { id: 'erro', label: 'Pode haver um erro', completes: false },
      ],
      faqs: [
        {
          id: 'como',
          title: 'Como reconheço e comparo?',
          paragraphs: [
            'Pegue a carteira de identidade. Pode ser a que você conhece como RG. Procure o campo “Nome”.',
            name
              ? `Compare com o nome que você informou ao Rumo, ${name}. Se o erro estiver aqui no aplicativo, toque em “Corrigir meu nome no Rumo”.`
              : 'Compare o nome escrito no documento com o nome que você usa no dia a dia.',
            'Se tiver a certidão ou o passaporte, leia também o nome nesses documentos. Compare uma palavra por vez. Depois confira o dia, o mês e o ano de nascimento.',
          ],
        },
        {
          id: 'errado',
          title: 'Pode haver um erro',
          paragraphs: [
            'Se o documento tem um erro de escrita, fale com quem o emitiu antes de pagar por uma correção.',
            'Não exija uma certidão que a tarefa anterior dispensou. Distinga erro de digitação, mudança legal e dúvida.',
          ],
        },
      ],
      links: [],
      tip: 'Não conclua só porque os nomes “parecem iguais”. Compare uma palavra por vez.',
    }),
    militar: () => ({
      whatIs:
        'Alistamento é quando você informa seus dados às Forças Armadas para que elas avaliem se você vai prestar serviço militar. Estar em dia significa que você cumpriu o que precisava fazer no seu caso. Quem foi dispensado de servir também pode estar em dia.',
      whyHere:
        'Esta tarefa apareceu por causa dos dados que você informou para pedir o passaporte. A Polícia Federal costuma conferir sua situação pelo computador.',
      example:
        'Se você não sabe se está em dia, toque em “Ver como consultar”. Na página da Polícia Federal, procure “Não sei se estou regular”.',
      primaryAction: {
        label: 'Ver como consultar na Polícia Federal',
        url: fonteById('MIL')?.url || 'https://www.gov.br/pf/pt-br/assuntos/passaporte',
      },
      linkKind: 'Serviço do governo',
      doneLabel: 'Confirmei que estou em dia',
      faqs: [
        {
          id: 'como',
          title: 'Como fazer',
          paragraphs: [
            'Se houver uma pendência, procure a Junta de Serviço Militar, o lugar que atende dúvidas sobre alistamento na sua cidade.',
            'Se só faltar a confirmação no sistema, veja quais comprovantes a Polícia Federal aceita.',
          ],
        },
      ],
      links: [
        {
          label: 'Passaporte e regularidade (Polícia Federal)',
          url: fonteById('MIL')?.url || 'https://www.gov.br/pf/pt-br/assuntos/passaporte',
        },
      ],
      tip: 'A Polícia Federal costuma consultar sua situação automaticamente. Se você não sabe se está em dia, procure “Não sei se estou regular” na página da Polícia Federal.',
    }),
    diploma: () => ({
      whatIs: [
        'O diploma é o documento que a escola ou faculdade entrega para mostrar que você terminou um curso. Procure seu nome, o nome do curso e o da instituição.',
        'O histórico escolar é outro documento. Ele mostra as matérias que você cursou e as notas.',
      ],
      whyHere:
        'Se uma empresa ou faculdade em Portugal pedir seus estudos, pergunte o que precisa enviar antes de gastar. Reconhecer um diploma significa pedir que uma instituição avalie oficialmente o curso que você fez fora de Portugal.',
      example:
        'Mensagem pronta: “Meu diploma é brasileiro e está em português. Para o meu caso, vocês precisam do diploma, do histórico ou de algum procedimento adicional?”',
      primaryAction: {
        label: 'Ver quando preciso de reconhecimento',
        url: '#quem-recebe',
        internal: true,
        action: 'open-faq',
        faqId: 'quem-recebe',
      },
      doneLabel: 'Já tenho meu diploma',
      faqs: [
        {
          id: 'quem-recebe',
          title: 'Quem pede reconhecimento e quando?',
          paragraphs: [
            'Ter o diploma em mãos não obriga você a pedir reconhecimento agora. Escolas, empresas e serviços públicos pedem coisas diferentes. Antes de pagar tradução ou reconhecimento, pergunte o que o destino precisa no seu caso.',
            'Reconhecimento oficial avalia se o curso que você fez fora de Portugal equivale a um grau superior português. Isso é distinto de apostilar ou traduzir o documento.',
          ],
          links: [
            {
              label: 'Pedir reconhecimento de grau superior (gov.pt)',
              url: RECONHECIMENTO_SUPERIOR_URL,
            },
          ],
        },
        {
          id: 'como',
          title: 'Como conseguir ou guardar',
          paragraphs: [
            'Se perdeu o diploma, procure a secretaria da instituição onde estudou.',
            'Se pedirem apostila, abra a ajuda da tarefa de antecedentes para entender o que é Apostila de Haia.',
          ],
        },
        {
          id: 'apostila',
          title: 'O que é apostilar?',
          paragraphs: [
            'É obter uma confirmação oficial da origem de um documento para uso em outro país. Ela não traduz o conteúdo nem reconhece seu curso. Confirme qual documento precisa dessa confirmação antes de pagar.',
          ],
          videos: [taskVideoById('apostilaHaia')].filter(Boolean),
        },
      ],
      links: [apostila],
      tip: 'Não contrate tradução para português por rotina. Só avance apostila, reconhecimento ou tradução se forem pedidos.',
      copyModel:
        'Meu diploma é brasileiro e está em português. Para o meu caso, vocês precisam do diploma, do histórico ou de algum procedimento adicional?',
    }),
    antecedentes: () => {
      const pfParam = parametro('antecedentesValidadePfDias')
      const vfsParam = parametro('antecedentesJanelaVfsDias')
      const pfDias = pfParam?.valor ?? 90
      const vfsDias = vfsParam?.valor ?? 30
      const pf = fonteById('PF')
      const knowsDelivery = knowsVisaDelivery(answers)
      const atualizado =
        formatAtualizadoEm(vfsParam?.atualizadoEm) ||
        formatAtualizadoEm(pfParam?.atualizadoEm) ||
        '18/12/2026'
      return {
        whatIs: [
          'A palavra “antecedentes” fala de algo que aconteceu antes. Aqui, a pergunta é se a Polícia Federal tem, nos sistemas que consulta, registros relacionados a crimes em seu nome.',
          'Para responder a essa pergunta, a Polícia Federal fornece um documento chamado “Certidão de Antecedentes Criminais”. É esse documento que você vai procurar no site.',
          'Se pediram essa certidão, isso não quer dizer que acham que você cometeu um crime. Ela pode fazer parte da lista de documentos para quem quer morar em outro país.',
        ],
        whyHere: knowsDelivery
          ? 'Você já indicou que sabe o dia de apresentar os documentos do visto. Agora dá para pedir a certidão perto dessa data.'
          : 'Esse documento pode fazer parte do pedido de visto. Espere até saber em que dia vai apresentar os documentos para não pedir cedo demais.',
        example: [
          '“Entregar” significa apresentar os documentos para que seu pedido de visto seja analisado. No Brasil, a empresa que recebe esses documentos se chama VFS Global. O dia de apresentar o pedido pode ser bem antes do voo.',
          'Por exemplo, imagine que você vai apresentar seus documentos em maio e viajar em agosto. Para saber quando pedir a certidão, olhe para a data de maio.',
          `A Polícia Federal informa que a certidão vale ${pfDias} dias. Já a página da VFS para os vistos de longa duração orienta entregar uma certidão feita nos últimos ${vfsDias} dias e com apostila. São duas perguntas diferentes: o documento ainda vale no Brasil? E ele é recente o bastante para este pedido?`,
          `Imagine que você tirou a certidão há 45 dias e vai apresentar o pedido hoje. Ela ainda está dentro dos ${pfDias} dias da Polícia Federal, mas já passou dos ${vfsDias} dias indicados pela VFS.`,
        ],
        primaryAction: {
          label: knowsDelivery ? 'Abrir a página da Polícia Federal' : 'Ir ao site da Polícia Federal',
          url: antecedentes.url,
        },
        needsDeliveryDate: !knowsDelivery,
        linkKind: 'Serviço do governo',
        doneChoices: [
          { id: 'sem-data', label: 'Ainda não sei a data', completes: false },
          {
            id: 'sei-data',
            label: 'Já sei o dia de entregar os documentos',
            completes: false,
            action: 'ask-delivery-date',
          },
          { id: 'baixei', label: 'Já baixei', completes: false },
          { id: 'apostila', label: 'Falta a apostila', completes: false },
          { id: 'pronta', label: 'Está pronta para o dia da entrega', completes: true },
        ],
        faqs: [
          {
            id: 'visto',
            title: 'E o que é visto?',
            paragraphs: [
              'O visto é uma autorização que um país dá para você viajar até lá por um motivo específico, como estudar ou trabalhar. O passaporte mostra quem você é. O visto indica para qual finalidade e em quais condições você pode viajar.',
            ],
          },
          {
            id: 'como',
            title: 'Quando chegar a hora, como faço?',
            paragraphs: [
              'Abra a página da Polícia Federal pelo botão. Escolha “Emitir Certidão de Antecedentes Criminais”. Emitir quer dizer gerar o documento.',
              'Preencha os campos pedidos. Copie os dados do documento de identidade com calma. Se aparecer “filiação”, confira os nomes dos seus pais como estão escritos no documento.',
              'Quando a certidão aparecer, salve o arquivo no celular ou computador. Confira seu nome e a data em que ela foi feita. Se não achar o arquivo depois, procure na pasta “Downloads”, onde costumam ficar os arquivos baixados.',
              'Volte à página da Polícia Federal e escolha “Validar Certidão de Antecedentes Criminais”. Validar é conferir no site se o documento é verdadeiro.',
              'Abra a lista do seu visto. Se ela pedir a Apostila de Haia, veja a explicação abaixo e procure um cartório autorizado.',
            ],
            links: [
              antecedentes,
              {
                label: 'Validar certidão no site da Polícia Federal',
                url: 'https://servicos.pf.gov.br/epol/externo/documentos/validar',
              },
            ],
          },
          {
            id: 'apostila',
            title: 'O que é uma apostila? Preciso comprar um livro?',
            paragraphs: [
              'Aqui, apostila é uma confirmação oficial da origem de um documento. Ela ajuda quem recebe o papel em Portugal a conferir de onde ele veio. O nome completo é “Apostila de Haia”. Quando alguém pede para “apostilar a certidão”, quer que você providencie essa confirmação para aquela certidão.',
              'Pense em duas etapas. Primeiro a Polícia Federal faz a certidão. Depois, se for exigido, um cartório autorizado faz a apostila. A apostila acompanha a certidão. Guarde as duas juntas.',
            ],
            links: [apostila],
            copyModel:
              'Olá! Tenho uma certidão de antecedentes da Polícia Federal em arquivo digital e vou usá-la em Portugal. Vocês fazem a Apostila de Haia para esse documento? Posso enviar o arquivo ou preciso levar uma impressão? Qual é o preço e quando fica pronta?',
            videos: [taskVideoById('apostilaHaia')].filter(Boolean),
          },
          {
            id: 'custo',
            title: 'Quanto custa?',
            paragraphs: [
              'Pedir a certidão no site da Polícia Federal é gratuito. A apostila é outro serviço. Pergunte o preço e o prazo ao cartório antes de autorizar.',
            ],
          },
          {
            id: 'erro',
            title: 'Não consegui baixar. Isso quer dizer que tenho antecedentes?',
            paragraphs: [
              'Um erro no site, por si só, não diz o resultado da consulta. Confira se digitou seus dados corretamente. Se continuar aparecendo um erro, use o atendimento indicado na página oficial da Polícia Federal.',
            ],
          },
          {
            id: 'remarquei',
            title: 'Mudou o dia de apresentar os documentos?',
            paragraphs: [
              'Informe o novo dia. Compare essa data com o dia em que a certidão foi feita. Se ela ficar antiga demais, confira com a VFS se precisa de outra antes de pagar novamente ao cartório.',
            ],
          },
          {
            id: 'terminei',
            title: 'Quando termino?',
            paragraphs: [
              'Você já tem o arquivo, conferiu seus dados e verificou se ele estará dentro do prazo no dia de apresentar o pedido? Se a lista exigir apostila, confira também se ela está junto da certidão.',
            ],
          },
        ],
        videos: videosForTask('antecedentes').map((video) =>
          !knowsDelivery && video.faixaAntesDaHora
            ? video
            : { ...video, faixaAntesDaHora: knowsDelivery ? '' : video.faixaAntesDaHora },
        ),
        links: [
          antecedentes,
          {
            label: 'Validar certidão no site da Polícia Federal',
            url: 'https://servicos.pf.gov.br/epol/externo/documentos/validar',
          },
          apostila,
          pf?.url ? { label: pf.nome, url: pf.url } : null,
        ].filter(Boolean),
        tip: 'A certidão precisa estar recente no dia de apresentar os documentos. Se o atendimento mudar, vamos conferir o prazo de novo.',
        updatedAt: atualizado,
      }
    },
    cdam: () => ({
      whatIs: [
        'Se você ficar doente em Portugal, como vai procurar atendimento? Existe um documento gratuito do governo brasileiro que, quando se aplica ao seu caso, permite usar a rede pública de saúde nas condições dos moradores locais.',
        'Ele se chama Certificado de Direito à Assistência Médica. Você pode encontrar os nomes CDAM e PB4 para Portugal.',
        CDAM_EXPLANATION,
      ],
      whyHere:
        'Isso não quer dizer que tudo será de graça. Um seguro de viagem é um serviço contratado para cobrir as situações que estiverem no contrato. Por exemplo, alguns cobrem o transporte de volta ao Brasil por motivo médico. Esse transporte pode aparecer com o nome “repatriamento”.',
      example:
        'Confira o que a lista do seu visto aceita. Se for pedir o certificado, abra o serviço do governo, confira a lista para o seu caso e separe o passaporte atualizado e os documentos pedidos. Se escolher um seguro, confira o que ele paga e até qual dia vale.',
      primaryAction: {
        label: 'Pedir o certificado no gov.br',
        url: CDAM_GOV_URL,
      },
      secondaryActions: [
        {
          label: 'Conferir a lista do visto (VFS)',
          url: 'https://www.vfsglobal.com/portugal/brazil/',
        },
      ],
      linkKind: 'Serviço do governo',
      faqs: [
        {
          id: 'passaporte',
          title: 'Ainda não tenho passaporte',
          paragraphs: [
            answers.passport === 'nao'
              ? 'Você já pode aprender agora. O pedido do certificado pede passaporte válido.'
              : 'Com passaporte em mãos, o pedido fica mais direto.',
          ],
        },
      ],
      links: [
        {
          label: 'Pedir o certificado no gov.br (Serviço do governo)',
          url: CDAM_GOV_URL,
        },
      ],
      tip: 'Não assuma que certificado e seguro são equivalentes em qualquer categoria de visto. Confira a lista do seu caso.',
      doneLabel: 'Tenho a prova pedida pelo meu visto',
    }),
    rota: () => {
      const sustainNow = migrateSustainId(answers.sustain)
      if (sustainNow === 'emprego') {
        const busca = buscaEmpregoAjuda()
        const iefpUrl =
          fonteById('IE')?.url ||
          'https://iefponline.iefp.pt/IEFP/ofertas/emprego/recrutamento-internacional/estados-terceiros.jsp'
        const area = job || 'sua área'
        const cityName = destinationCity?.nome || ''
        const searchPrimaryLabel = cityName
          ? `Pesquise vagas de ${area} em ${cityName} e nas cidades próximas`
          : `Pesquise vagas de ${area} em Portugal`
        return {
          whatIs: [
            'Uma vaga é um trabalho para o qual uma empresa quer contratar alguém. Candidatar-se é avisar que você tem interesse e enviar as informações que a empresa pediu.',
            'Comece pelo currículo. É um resumo que ajuda a empresa a conhecer você. Escreva seu contato, o que sabe fazer, onde trabalhou e o que estudou. Se aparecer “CV”, é esse mesmo documento.',
          ],
          whyHere: `Você pode começar do Brasil, mesmo enquanto espera o passaporte. ${busca.texto}`,
          example: `Procure uma vaga de ${area}. Veja em que cidade fica e pergunte se a empresa conversa com quem ainda mora no Brasil.`,
          primaryAction: { label: searchPrimaryLabel, url: iefpUrl },
          doneLabel: 'Enviei minha primeira candidatura',
          videos: videosForTask('rota', { sustain: 'emprego' }),
          faqs: [
            {
              id: 'como',
              title: 'Como fazer',
              paragraphs: [
                `Monte um currículo com experiências, datas, contato e exemplos de trabalhos que você já fez (campanhas com permissão para mostrar, se for marketing).`,
                cityName
                  ? `Pesquise vagas de ${area} em ${cityName} e nas cidades próximas — comece pelo IEFP e pelos sites das empresas.`
                  : `Pesquise vagas de ${area} em Portugal — comece pelo IEFP e pelos sites das empresas.`,
                'No LinkedIn, mantenha sua cidade atual e marque interesse em Portugal. Anote a que vagas você se candidatou.',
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
                '“Enviei minha primeira candidatura” conclui apenas o início da busca. Uma promessa de contrato é um compromisso formal de contratar alguém no futuro. Um convite para entrevista só quer dizer que a empresa quer conversar. Não garantimos concessão de visto.',
              ],
            },
          ],
          links: [
            {
              label: 'Vagas para não residentes — IEFP (Serviço do governo)',
              url: iefpUrl,
            },
            {
              label: 'Informações VFS Portugal no Brasil',
              url: 'https://www.vfsglobal.com/portugal/brazil/',
            },
          ],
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
      whatIs: 'Reserva é o dinheiro que você separa para usar enquanto se organiza.',
      whyHere: 'Sem o valor de hoje, a meta da reserva vira chute.',
      example:
        'Some contas, aplicações e dinheiro separado só para a mudança. Ignore o que você não pode mexer.',
      primaryAction: { label: 'Abrir a reserva', url: '/reserva', internal: true },
      actions: [
        'Some contas, aplicações e dinheiro separado só para a mudança.',
        'Anote o total no card Reserva do plano.',
        'Ignore o que você não pode mexer (emergência da família, por exemplo).',
      ],
      links: [],
      tip: 'Use o botão do card Reserva: o formulário já sugere meta a partir das suas respostas.',
    }),
    'reserva-meta': () => ({
      whatIs:
        'Reserva é o dinheiro que você separa para usar enquanto se organiza. Meta é quanto você quer ter guardado — não é o mesmo que o valor que você soma mês a mês na reserva.',
      whyHere:
        'Imagine que você chegou hoje, mas ainda não recebeu o primeiro salário. Como pagaria a comida e a moradia até lá?',
      example:
        'Primeiro anote as despesas que vai pagar uma vez, como a viagem se ainda não pagou. Depois, as que se repetem todo mês, como aluguel e comida. Escolha por quantos meses quer se preparar. Se aparecer “caução”, é um dinheiro que o dono do imóvel pode pedir como garantia.',
      primaryAction: {
        label: finance?.goal ? 'Ajustar minha meta' : 'Fazer a conta comigo',
        url: '/reserva',
        internal: true,
      },
      doneLabel: 'Confirmei a meta',
      faqs: [
        {
          id: 'como',
          title: 'Como fazer',
          paragraphs: [
            'Abra o card Reserva e defina meta total, o que já tem e o valor por mês. Não some novamente o que já foi pago.',
          ],
        },
      ],
      links: [],
      tip: 'Comece com uma meta possível. Aumentar depois é melhor do que travar agora.',
    }),
    'reserva-mensal': () => ({
      whatIs:
        'Escolher quanto pretende guardar por mês é um plano. Saldo é o que você já tem de verdade.',
      whyHere:
        'Pense no próximo dinheiro que vai receber. Depois de pagar moradia, comida e outras contas essenciais, quanto dá para separar para a mudança?',
      example:
        'Exemplo: se faltam três meses até a ida, divida o que ainda falta pelo número de meses. Se o valor mensal ficar pesado, revise a data da viagem ou os gastos da meta.',
      primaryAction: { label: 'Abrir a reserva', url: '/reserva', internal: true },
      doneLabel: 'Salvei o valor planejado',
      faqs: [
        {
          id: 'como',
          title: 'Como fazer',
          paragraphs: [
            answers.saveMonth === 'nao'
              ? 'Liste gastos do mês e marque o que dá para cortar ou adiar.'
              : 'Escolha um valor fixo que caiba depois das contas.',
            'Quando tiver guardado de verdade, escreva o valor em “Guardei este mês” e toque em “Somar”.',
          ],
        },
      ],
      links: [],
      tip: 'O valor por mês é o seu plano de guardar; só aumenta o saldo quando você registrar o que entrou de verdade.',
    }),
    'juntar-mais': () => ({
      whatIs:
        'Pelo que você contou, na data escolhida talvez ainda falte dinheiro para chegar à sua meta.',
      whyHere: 'Dá para experimentar uma mudança por vez, sem alterar nada até você confirmar.',
      example:
        'Se decidir vender uma mesa, coloque a mesa na sua lista. Só some o dinheiro depois que receber. Assim você sabe o que já tem e o que ainda espera receber.',
      primaryAction: {
        label: 'Ver ideias para juntar mais',
        url: '/ajuda/renda',
        internal: true,
      },
      secondaryActions: [
        { label: 'Testar outra data', url: '/ajuda/renda?simular=data', internal: true },
        { label: 'Rever o que vou gastar', url: '/reserva#meta', internal: true },
      ],
      doneLabel: 'Escolhi uma ação',
      faqs: [],
      links: [
        {
          label: 'Juntar mais para a viagem (Rumo)',
          url: '/ajuda/renda',
          internal: true,
        },
      ],
      tip: 'Sem estimativas de ganho inventadas. Guarde a simulação separada do saldo.',
    }),
    meios: () => {
      const sustainNow = migrateSustainId(answers.sustain)
      const jobHunting = sustainNow === 'emprego'
      return {
        whatIs:
          'Quem analisa o visto pode pedir uma prova de como você vai pagar moradia, comida e outras despesas. Nos sites oficiais isso aparece como “meios de subsistência”. O que serve como prova depende do motivo da mudança.',
        whyHere:
          'Sua reserva é o que você quer guardar para pagar as despesas da mudança. Para pedir o visto, podem solicitar documentos que mostrem como você vai se manter. O que apresentar depende do motivo da viagem.',
        example:
          'Por exemplo, se uma empresa vai contratar você, o contrato pode mostrar quanto ela vai pagar. Se pedirem um extrato bancário, procure no aplicativo do banco o documento que mostra o dinheiro que entrou e saiu da sua conta durante um período.',
        primaryAction: jobHunting
          ? {
              label: 'Entender minhas opções de visto',
              url: '/acao?etapa=visto',
              internal: true,
            }
          : {
              label: answers.sustain ? 'Ver a lista para o meu caso' : 'Entender qual visto procurar',
              url: answers.sustain ? vistos.url : '/acao?etapa=visto',
              internal: !answers.sustain,
            },
        faqs: [
          {
            id: 'como',
            title: 'Como fazer',
            paragraphs: [
              answers.sustain
                ? 'Antes de separar os papéis, confira a lista do seu pedido. A reserva no Rumo é planejamento; a prova de sustento é o que a lista do visto aceita no seu caso.'
                : 'Primeiro, vamos descobrir qual lista vale para você. Sem categoria confirmada, não use um valor genérico em euros.',
            ],
          },
          {
            id: 'terminei',
            title: 'Quando termino?',
            paragraphs: [
              'Quando identificar as provas correspondentes ao seu caso. Se o ano mudar sem fonte atual, confirme no site oficial.',
            ],
          },
        ],
        links: [vistos],
        tip: 'Sua reserva é o que você quer guardar para pagar as despesas da mudança. Para pedir o visto, podem solicitar documentos que mostrem como você vai se manter. O que apresentar depende do motivo da viagem.',
      }
    },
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
      whatIs:
        'O tutor é a pessoa responsável pelo animal. A viagem do pet tem etapas próprias — microchip, vacina, exame de sangue, certificado oficial e aviso ao aeroporto — que podem começar meses antes do voo.',
      whyHere:
        answers.petTake === 'ainda'
          ? 'Você ainda não decidiu se o pet vai. Use a seção “Viagem com meu pet” como simulação, sem tarefas obrigatórias.'
          : 'A preparação do pet corre em paralelo ao passaporte e à procura de trabalho. Não espere o visto do tutor para começar.',
      example:
        'Abra a seção “Viagem com meu pet” no plano de ação. Lá você monta a ficha, vê a linha do tempo e as tarefas uma a uma.',
      primaryAction: { label: 'Abrir o plano do pet', url: '/acao#pet', internal: true },
      doneLabel: answers.petTake === 'ainda' ? 'Decidi e atualizei a resposta' : 'Estou acompanhando o plano do pet',
      tip: 'Nunca declaramos embarque garantido. Confirme vaga na companhia e regras oficiais.',
    }),
    consulado: () => {
      const vfs = centrosVfsParaUf(answers.state)
      const prazo = parametro('prazoDecisaoResidenciaDias')
      const jobHunt = migrateSustainId(answers.sustain) === 'emprego'
      const localHint = /Curitiba/i.test(String(vfs.texto || ''))
        ? ' Há uma unidade em Curitiba.'
        : ''
      return {
        whatIs: [
          'O visto é uma autorização que um país dá para você viajar até lá por um motivo específico, como estudar ou trabalhar. O passaporte mostra quem você é. O visto indica para qual finalidade e em quais condições você pode viajar.',
          'Depois de chegar, pode haver outra etapa para ter autorização de morar no país.',
        ],
        whyHere: `No Brasil, a VFS Global recebe os documentos e encaminha para análise. Você pode escolher o centro de atendimento mais conveniente.${localHint}`,
        example: jobHunt
          ? 'Você recebeu uma mensagem chamando para uma entrevista. Isso é um convite para conversar. Se a empresa enviar uma proposta formal, confira qual documento recebeu e o que a lista do visto pede.'
          : 'Imagine que você foi aceito por uma faculdade em Portugal. A faculdade pode dar uma carta confirmando a vaga. Essa carta ajuda a explicar por que você quer ir. Quem decide sobre o visto é a autoridade portuguesa.',
        intro: vfs.texto,
        primaryAction: {
          label: 'Ver procedimento na VFS Brasil',
          url: 'https://www.vfsglobal.com/portugal/brazil/',
        },
        secondaryActions: [
          {
            label: 'Listas oficiais de visto (MNE)',
            url: vistos.url,
          },
        ],
        doneChoices: [
          { id: 'busco', label: 'Ainda procuro emprego', completes: false },
          { id: 'doc-empresa', label: 'Recebi um documento da empresa', completes: false },
          { id: 'entreguei', label: 'Entreguei meu pedido', completes: false },
          { id: 'decisao', label: 'Recebi a decisão', completes: true },
        ],
        faqs: [
          {
            id: 'como',
            title: 'Como fazer',
            paragraphs: [
              canalEntregaTexto(),
              'Escolha o motivo da sua mudança. Vamos mostrar o nome que você deve procurar no site oficial. Sempre escreva a atividade antes do código.',
              'Confira a lista daquele pedido. Ao lado de cada documento, procure entender o que é e como conseguir.',
              'No dia de apresentar os documentos, guarde o comprovante de entrega. Ele serve para acompanhar o pedido. Entregar os documentos ainda não significa que o visto foi aprovado.',
              'Ao receber o passaporte de volta, confira a decisão, o nome e as datas.',
            ],
            steps: [
              'Descobrir qual pedido fazer',
              'Conferir documentos',
              'Ver onde entregar',
              'Acompanhar meu pedido',
              'Já recebi o passaporte com o visto',
            ],
          },
          {
            id: 'formulario',
            title: 'Preencher o formulário',
            paragraphs: [
              'Só depois de identificar o pedido. Abra o formulário e acompanhe o vídeo. Pause a cada campo que precisar conferir. Não é tutorial de aprovação ou agendamento.',
            ],
            videos: videosForTask('consulado', { condicao: 'preencher-formulario' }),
            links: [
              {
                label: 'Instruções da VFS Brasil (alternativa se o YouTube falhar)',
                url: 'https://www.vfsglobal.com/portugal/brazil/longstay-visa.html',
              },
            ],
          },
          {
            id: 'onde',
            title: 'Onde resolver',
            paragraphs: [
              'A escolha do centro não fica limitada ao seu estado. Confirme endereço e se precisa marcar dia e hora na VFS.',
            ],
            links: [
              { label: 'Localizar centro da VFS', url: VFS_LOCALIZADOR_URL },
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
            title: 'Quando termino?',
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
      whatIs: [
        'Quando você vir “quarto para alugar”, normalmente vai usar um quarto e pode dividir cozinha ou banheiro com outras pessoas.',
        'Já “T1” quer dizer um imóvel com um quarto. Confira se o anúncio oferece o imóvel inteiro ou só uma parte.',
      ],
      whyHere:
        'Escolher onde começar a morar ajuda a estimar custos e deslocamento. Se ainda não tem emprego, pode escolher por enquanto e mudar depois.',
      example:
        'Para comparar, escolha o mesmo tipo de moradia em duas cidades. Veja quanto custa por mês, se água e luz estão incluídas e como você iria de casa até o trabalho.',
      primaryAction: { label: 'Comparar cidades', url: '/ajuda/cidade', internal: true },
      secondaryActions: [
        {
          label: 'Guardar como segunda opção',
          url: '/ajuda/cidade',
          internal: true,
        },
      ],
      faqs: [
        {
          id: 'como',
          title: 'Como fazer',
          paragraphs: [
            'Veja o aluguel anunciado, o que está incluído, o caminho até possíveis locais de trabalho e o acesso ao transporte. O preço do anúncio pode mudar.',
            'Compare com calma: a escolha ajuda a estimar custos, não garante emprego numa cidade.',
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
      tip: 'Salvar a cidade conclui esta tarefa. A escolha pode alterar as estimativas de custo.',
      doneLabel: 'Já escolhi a cidade para começar',
    }),
    passagem: () =>
      answers.ticket === 'sim'
        ? {
            whatIs:
              'Passagem é a compra da viagem de avião. A companhia costuma enviar uma confirmação por e-mail. Nela, procure a data, os aeroportos, os nomes dos passageiros e o código da reserva. Esse código também pode se chamar “localizador” e serve para encontrar sua viagem no site da companhia.',
            whyHere:
              'Abra a confirmação. Confira seu nome com o passaporte, quais malas estão incluídas e se é possível mudar a data. Se você ainda não tiver o passaporte, deixe a conferência do nome para quando o receber.',
            example:
              'Se aparecer “embarque”, é a hora de entrar no avião. Você já comprou a passagem. Agora confira o nome, a data e a bagagem de cada passageiro.',
            primaryAction: {
              label: 'Ver o que conferir antes do voo',
              url: '/ajuda/passagens',
              internal: true,
            },
            faqs: [
              {
                id: 'franquia',
                title: 'Franquia de bagagem',
                paragraphs: [
                  'Franquia é o que a tarifa inclui sem custo extra — pode ser só mochila, mala de mão ou também mala despachada. Confira na confirmação da compra.',
                ],
              },
              {
                id: 'checkin',
                title: 'Check-in',
                paragraphs: [
                  'Confira quando a companhia libera o check-in do seu voo — isso varia por empresa e pode ser dias ou poucas horas antes.',
                ],
              },
              {
                id: 'errado',
                title: 'Se o visto atrasar',
                paragraphs: [
                  'Confira a regra de remarcação antes de qualquer mudança de data.',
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
            tip: 'Você já comprou a passagem. Agora confira o nome, a data e a bagagem de cada passageiro.',
            doneLabel: 'Conferi os dados do meu voo',
          }
        : {
            whatIs:
              'Passagem é a compra da viagem de avião. A companhia costuma enviar uma confirmação por e-mail com data, aeroportos, nomes e o código da reserva (também chamado de localizador).',
            whyHere: `Você já pode pesquisar preços para ${countryName}. A VFS recomenda esperar ter o visto em mãos antes de comprar, se o seu caso pedir visto.`,
            example:
              'Se aparecer “embarque”, é a hora de entrar no avião. Depois de comprar, confira o nome, a data e a bagagem de cada passageiro.',
            primaryAction: {
              label: 'Ver o que conferir antes do voo',
              url: '/ajuda/passagens',
              internal: true,
            },
            actions: [
              'Confirme se o passaporte de quem viaja está válido.',
              'Pesquise com datas flexíveis e, se fizer sentido, aeroportos próximos.',
              'Some bagagem e remarcação no preço final.',
              'Só compre com o nome idêntico ao do passaporte e com o visto em mãos, se o seu caso pedir.',
            ],
            faqs: [
              {
                id: 'franquia',
                title: 'Franquia de bagagem',
                paragraphs: [
                  'Franquia é o que a tarifa inclui sem custo extra. Some malas extras antes de fechar a compra.',
                ],
              },
              {
                id: 'checkin',
                title: 'Check-in',
                paragraphs: [
                  'Confira quando a companhia libera o check-in do seu voo — isso varia por empresa.',
                ],
              },
            ],
            links: [
              {
                label: 'Como comprar passagens (Ajuda do Rumo)',
                url: '/ajuda/passagens',
                internal: true,
              },
            ],
            tip: 'Comprar a passagem não substitui passaporte, visto ou conferência dos nomes dos passageiros.',
          },
    aima: () => ({
      whatIs:
        '“Residência” aqui fala da autorização para viver em Portugal. A agência portuguesa que cuida desse atendimento se chama Agência para a Integração, Migrações e Asilo. Nos documentos, procure a sigla AIMA.',
      whyHere:
        'Se você recebeu um visto de residência, procure a parte chamada “Observações”. Veja se há um endereço de internet para consultar o atendimento. Ao abrir, procure dia, hora, lugar e documentos pedidos.',
      example:
        'Um atendimento marcado ainda não é a autorização. Guarde a confirmação. Sem visto emitido, você pode ler agora e voltar quando receber o visto.',
      primaryAction: {
        label: 'Consultar orientação da AIMA',
        url: 'https://aima.gov.pt/',
      },
      linkKind: 'Serviço do governo',
      faqs: [
        {
          id: 'como',
          title: 'Se o link falhar',
          paragraphs: [
            'Use o formulário indicado pela AIMA. Separe agendamento, comparecimento e documento recebido.',
          ],
        },
      ],
      links: [{ label: 'Orientação da AIMA (Serviço do governo)', url: 'https://aima.gov.pt/' }],
      tip:
        answers.hasVisa === 'sim'
          ? 'Quando receber o visto, veja se já existe uma data de atendimento.'
          : 'Você já pode entender o atendimento. Quando o visto chegar, vamos conferir se há data marcada.',
    }),
    morada: () => ({
      whatIs:
        'Em Portugal, “morada” quer dizer endereço. Quando alguém pede um comprovante de morada, está pedindo um documento que ajude a mostrar onde você vive.',
      whyHere:
        'Se alugou uma casa, guarde o contrato e os recibos. O contrato mostra o combinado com quem alugou. O recibo mostra que você pagou.',
      example:
        'Se estiver na casa de alguém, explique isso ao serviço e pergunte o que pode apresentar. Separe local provisório, moradia definitiva e prova aceita.',
      primaryAction: {
        label: 'Ver o que já tenho',
        action: 'open-faq',
        faqId: 'tenho',
        internal: true,
      },
      secondaryActions: [
        {
          label: 'Comparar cidades',
          url: '/ajuda/cidade',
          internal: true,
        },
      ],
      faqs: [
        {
          id: 'tenho',
          title: 'O que já tenho serve?',
          paragraphs: [
            'Você já tem contrato de arrendamento (aluguel) assinado?',
            'Tem recibos de renda recentes no seu nome?',
            'Está em estadia na casa de alguém, com autorização por escrito?',
            'Ainda está em hotel ou alojamento temporário — o que a receção pode fornecer?',
          ],
        },
        {
          id: 'como',
          title: 'Como fazer',
          paragraphs: [
            'Pergunte ao serviço que pediu a prova qual documento aceita. Antes de transferir dinheiro, confirme o imóvel e quem pode alugá-lo.',
          ],
        },
      ],
      links: [{ label: 'Guia de cidade e aluguel (Ajuda do Rumo)', url: '/ajuda/cidade', internal: true }],
      tip: 'Desconfie de quem pede transferência sem contrato claro.',
    }),
    numeros: () => {
      const numerosHave = answers.numerosHave || {}
      return {
        whatIs: [
          'São três números usados por serviços diferentes. Você pode já ter algum deles.',
          'Para assuntos de impostos — o Número de Identificação Fiscal, ou NIF, identifica você nas Finanças, o serviço que cuida dos impostos em Portugal.',
          'Para a Segurança Social — o Número de Identificação da Segurança Social, ou NISS, identifica você no sistema que acompanha contribuições e benefícios sociais. É o número que uma empresa pode pedir quando você começa a trabalhar.',
          'Para atendimento de saúde — em Portugal, “utente” é a pessoa que usa um serviço. O número de utente identifica você no sistema público de saúde. Ter esse número, por si só, não diz quem vai pagar cada atendimento.',
        ],
        whyHere:
          'Já tem algum desses números? Marque qual, sem digitar o número aqui. Se já tem endereço em Portugal, confira se pode pedir os três juntos.',
        example:
          'O pedido conjunto não bloqueia pedidos individuais. Conclusão fica separada por pessoa e por número.',
        primaryAction: {
          label: 'Ver se posso pedir juntos',
          url: GOV_NIF_NISS_UTENTE_JOINT,
        },
        secondaryActions: [
          {
            label: 'Número fiscal (NIF)',
            url: GOV_NIF_URL,
          },
          {
            label: 'Número da Segurança Social (NISS)',
            url: GOV_NISS_URL,
          },
          {
            label: 'Número do serviço público de saúde (utente)',
            url: GOV_UTENTE_URL,
          },
        ],
        linkKind: 'Serviço do governo',
        doneChoices: [
          {
            id: 'nif',
            label: numerosHave.nif ? 'NIF: já marquei como resolvido' : 'Já tenho o NIF (sem informar o número)',
            completes: false,
            action: 'numeros-mark',
            key: 'nif',
          },
          {
            id: 'niss',
            label: numerosHave.niss ? 'NISS: já marquei como resolvido' : 'Já tenho o NISS (sem informar o número)',
            completes: false,
            action: 'numeros-mark',
            key: 'niss',
          },
          {
            id: 'utente',
            label: numerosHave.utente
              ? 'Utente: já marquei como resolvido'
              : 'Já tenho o número de utente (sem informar o número)',
            completes: false,
            action: 'numeros-mark',
            key: 'utente',
          },
        ],
        faqs: [
          {
            id: 'como',
            title: 'Como fazer',
            paragraphs: [
              'Se possuir morada em Portugal, confira as condições do pedido conjunto, inclusive situação de residência. Marque cada número recebido individualmente, sem informar o número em si.',
            ],
            links: [
              { label: 'Pedir NIF', url: GOV_NIF_URL },
              { label: 'Pedir NISS', url: GOV_NISS_URL },
              { label: 'Pedir número de utente', url: GOV_UTENTE_URL },
            ],
          },
        ],
        links: [
          {
            label: 'Pedido conjunto NIF, NISS e utente (Serviço do governo)',
            url: GOV_NIF_NISS_UTENTE_JOINT,
          },
        ],
        tip: 'Você pode consultar antes de sair do Brasil.',
      }
    },
    banco: () => ({
      whatIs:
        'Uma conta bancária permite receber e movimentar dinheiro. Antes de escolher o banco, descubra o que ele pede e quanto cobra para manter a conta.',
      whyHere:
        'Se perguntarem pela sua “ocupação”, querem saber se você trabalha, estuda ou tem outra situação. “Tarifa” ou “comissão” é um valor que o banco cobra por um serviço.',
      example:
        'Você pode pesquisar antecipadamente. Não condicionamos toda consulta a já ter morada nem prometemos abertura.',
      primaryAction: {
        label: 'Ver orientação do Banco de Portugal',
        url: BDP_ABRIR_CONTA_URL,
      },
      linkKind: 'Serviço do governo',
      doneChoices: [
        { id: 'sei', label: 'Já sei o que o banco pede', completes: true },
        { id: 'tenho', label: 'Já tenho conta', completes: true },
      ],
      faqs: [
        {
          id: 'como',
          title: 'Como fazer',
          paragraphs: ['Se já tem conta, confirme o acesso. Compare tarifas antes de assinar.'],
        },
      ],
      links: [
        {
          label: 'Abrir conta bancária — orientação (Banco de Portugal)',
          url: BDP_ABRIR_CONTA_URL,
        },
      ],
      copyModel:
        'Olá! Estou me mudando do Brasil. Quais documentos vocês aceitam para confirmar minha identidade, meu endereço e minha situação de trabalho? Quanto custa manter a conta? Posso começar o pedido antes de chegar?',
      tip: 'Cada banco pede documentos diferentes — confirme na instituição antes de viajar.',
    }),
  }

  const build = byId[step.id]
  const help = build ? build() : null
  if (!help) {
    return {
      whatIs: '',
      whyHere: step.detail || 'Siga este passo na ordem do seu plano.',
      why: step.detail || 'Siga este passo na ordem do seu plano.',
      example: '',
      intro: '',
      office: null,
      sections: [],
      faqs: [],
      actions: [],
      videos: [],
      links: [],
      tip: '',
      secondaryActions: [],
      doneChoices: [],
      updatedAt: '',
      headline: '',
    }
  }
  return {
    whatIs: help.whatIs || '',
    whyHere: help.whyHere || help.why || step.detail || '',
    why: help.why || help.whyHere || step.detail || '',
    example: help.example || '',
    headline: help.headline || '',
    intro: help.intro || '',
    office: help.office || null,
    primaryAction: help.primaryAction || null,
    secondaryActions: help.secondaryActions || [],
    doneLabel: help.doneLabel || '',
    doneChoices: help.doneChoices || [],
    linkKind: help.linkKind || '',
    copyModel: help.copyModel || '',
    sections: help.sections || [],
    faqs: help.faqs || [],
    actions: help.actions || [],
    videos: help.videos || [],
    links: help.links || [],
    tip: help.tip || '',
    updatedAt: help.updatedAt || '',
    needsDeliveryDate: Boolean(help.needsDeliveryDate),
    helpBranch: help.helpBranch || [],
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

/** Linhas separadas: tarefas da etapa Dinheiro vs progresso da meta guardada. */
export function financeReservaStageLines(plan, finance) {
  const steps = (plan?.steps || []).filter((step) => (stageByStep[step.id] || '') === 'reserva')
  const done = steps.filter((step) => step.done).length
  const total = steps.length
  const lines = []
  if (total) {
    lines.push({
      id: 'tasks',
      label: 'Planejamento financeiro',
      text: `${done} de ${total} tarefas`,
    })
  }
  if (finance?.goal) {
    const pct = Math.min(100, Math.round(((finance.saved || 0) / finance.goal) * 100))
    lines.push({ id: 'saved', label: 'Dinheiro guardado', text: `${pct}% da meta` })
  }
  return lines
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
      ? `Sugerimos uma meta com base na faixa de renda que você informou (${incomeLabel[answers.income]}).`
      : answers.goal === 'estudo'
        ? 'Ponto de partida para juntar o custo do curso e dos primeiros meses. A meta fica mais certa depois de escolher a faculdade.'
        : 'Ponto de partida para juntar o que você vai precisar nas despesas da mudança.'

  let lead = `${whyGoal} A meta serve para planejar quanto guardar — não é automaticamente a prova que o consulado pede.`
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
  'estudo-docs',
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
  add('O que quer fazer', { morar: 'Morar', estudo: 'Estudar', visitar: 'Visitar', indeciso: 'Ainda não sabe' }[answers.goal])
  add('Passaporte', passportLabel[answers.passport])
  const state = stateName[answers.state]
  add('Onde mora', [answers.city, state].filter(Boolean).join(', '))
  add('Nome completo', String(answers.name || '').trim())
  add('Estado civil', civilLabel[answers.civil])
  add('Mudança de nome', nameChangeLabel[answers.nameChange])
  add('Documento com o nome', nameDocLabel[answers.nameDoc])
  add('Nascimento', dateLabel(answers.birth))
  add('Sexo no documento', sexLabel[answers.sex])
  add('Como vai se sustentar', answers.goal === 'estudo' ? '' : sustainLabel[answers.sustain])
  add('O que quer estudar', studyLevelLabel(answers.studyLevel))
  add('Aceite da instituição', { sim: 'Já tem', nao: 'Ainda não' }[answers.studyAccepted])
  add('Curso ou área', answers.studyAreaKnown === 'nao' ? 'Ainda não sabe' : String(answers.studyArea || '').trim())
  add(
    'ENEM',
    answers.enem === 'sim'
      ? [answers.enemYear, answers.enemM ? `Matemática ${answers.enemM}` : '', answers.enemR ? `Redação ${answers.enemR}` : '']
          .filter(Boolean)
          .join(' · ')
      : { nao: 'Não fez', 'nao-sei': 'Não lembra a nota' }[answers.enem],
  )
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
    answers.ticket === 'sim' ? 'Data da ida' : answers.goal === 'estudo' ? 'Quando quer começar' : 'Quando quer se mudar',
    answers.when === 'data' || answers.ticket === 'sim'
      ? dateLabel(answers.moveDate) || 'Data específica'
      : whenLabel[answers.when],
  )
  if (Array.isArray(answers.have) && answers.have.length && !answers.have.includes('nada')) {
    const portugal = Boolean(answers.cdam || answers.descent || answers.party || answers.partyWho || answers.have.includes('antecedentes'))
    const owned = haveOptions({ code: portugal ? 'PT' : '' }, answers)
      .filter((item) => answers.have.includes(item.id) && item.id !== 'nada')
      .map((item) => item.label)
    add('Já tem em mãos', owned.join(', '))
  } else if (answers.have?.includes('nada')) {
    add('Já tem em mãos', 'Nada disso')
  }
  add('Quem vai', partyAnswerLabel(answers))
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
