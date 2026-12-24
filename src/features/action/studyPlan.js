import { STUDY_COSTS, STUDY_FACULTIES, STUDY_PAY_OPTIONS, studyLevelLabel } from '../../data/portugal/estudo'
import { facultyById } from './facultyCompare'

function has(answers, id) {
  return Array.isArray(answers.have) && answers.have.includes(id)
}

function enemSummary(answers) {
  if (answers.enem !== 'sim') return ''
  const parts = [
    answers.enemYear ? `ENEM ${answers.enemYear}` : '',
    answers.enemL ? `Linguagens ${answers.enemL}` : '',
    answers.enemH ? `Humanas ${answers.enemH}` : '',
    answers.enemN ? `Natureza ${answers.enemN}` : '',
    answers.enemM ? `Matemática ${answers.enemM}` : '',
    answers.enemR ? `Redação ${answers.enemR}` : '',
  ].filter(Boolean)
  return parts.join(' · ')
}

function facultyLines() {
  return STUDY_FACULTIES.map(
    (item) => `${item.name}, em ${item.city}. ${item.deadline} ${item.tuition}`,
  ).join(' ')
}

function costLines() {
  return STUDY_COSTS.map((item) => `${item.city}: ${item.month} por mês no custo básico`).join('. ')
}

/**
 * Plano de quem escolheu estudar. Reaproveita os passos de documento do plano de mudança
 * e troca a parte da rota, do dinheiro e do visto.
 */
export function buildStudyPlan(country, answers, base) {
  const steps = []
  const notes = []
  const keep = new Set([
    'certidao',
    'nome',
    'militar',
    'passaporte',
    'antecedentes',
    'cdam',
    'cidadania',
    'conjuge',
    'filhos',
    'pet',
    'passagem',
    'aima',
    'morada',
    'numeros',
    'banco',
  ])
  for (const step of base.steps || []) {
    if (keep.has(step.id)) steps.push(step)
  }

  const level = studyLevelLabel(answers.studyLevel) || 'o curso'
  const area = String(answers.studyArea || '').trim()
  const accepted = answers.studyAccepted === 'sim'
  const higher = ['faculdade', 'tecnico', 'mestrado', 'doutorado', 'nao-sei'].includes(answers.studyLevel)
  const otherCitizenship = answers.citizenship === 'portuguesa' || answers.citizenship === 'europeia'
  const frame = Array.isArray(answers.studyFrame) ? answers.studyFrame.filter((id) => id !== 'nenhum') : []

  if (!accepted && answers.schoolDone === 'nao') {
    steps.push({
      id: 'estudo-escola',
      title: answers.studyLevel === 'mestrado' || answers.studyLevel === 'doutorado'
        ? 'Terminar a faculdade antes da candidatura'
        : 'Terminar o ensino médio antes de contar com a candidatura',
      detail:
        'A faculdade diz se aceita quem ainda está terminando. Confira no edital antes de pagar a inscrição. O Rumo não promete que a candidatura será aceita.',
      done: false,
    })
  }

  if (!accepted && (answers.studyLevel === 'faculdade' || answers.studyLevel === 'nao-sei')) {
    const scores = enemSummary(answers)
    steps.push({
      id: 'estudo-enem',
      title: answers.enem === 'sim' ? 'Conferir se este ENEM serve para o curso' : 'Ver como entrar sem a nota do ENEM',
      detail:
        answers.enem === 'sim'
          ? `${scores || 'As notas ficaram no formulário.'} A comparação abaixo mostra se a edição e as notas passam no mínimo publicado de cada faculdade. Isso não garante a vaga.`
          : 'Sem ENEM, algumas faculdades aceitam prova própria, online ou presencial. A regra muda de instituição para instituição. Confira no edital antes de escolher.',
      done: false,
    })
  }

  if (otherCitizenship || frame.length) {
    steps.push({
      id: 'estudo-via',
      title: 'Confirmar se a entrada é pelo concurso internacional',
      detail: otherCitizenship
        ? 'Com cidadania portuguesa ou europeia, a entrada pode ser por outro concurso. A cidadania não dispensa a escolaridade nem as provas que o curso pedir.'
        : 'Morar em Portugal, ter familiar europeu nas condições da lei ou ter estatuto de igualdade pode tirar você do concurso de estudante internacional. Confirme com a faculdade antes de usar o ENEM.',
      done: false,
    })
  }

  if (accepted) {
    const deadlines = String(answers.studyDeadlines || '').trim()
    steps.push({
      id: 'rota',
      title: 'Cumprir a matrícula no prazo do aceite',
      detail: deadlines
        ? `Prazos que você anotou: ${deadlines}. Perder a matrícula pode fazer perder a vaga. Guarde o comprovante do aceite.`
        : 'Peça à instituição a data da matrícula, do pagamento e da chegada. Perder a matrícula pode fazer perder a vaga.',
      done: false,
    })
  } else if (answers.studyLevel === 'faculdade' || answers.studyLevel === 'nao-sei') {
    const chosen = facultyById(answers.studyFaculty)
    steps.push({
      id: 'rota',
      title: chosen ? `Seguir com ${chosen.name}` : area ? `Escolher faculdade para ${area}` : 'Escolher o curso e a faculdade',
      detail: chosen
        ? `${chosen.deadline} ${chosen.tuition} Confira o edital antes de pagar a candidatura.`
        : `Compare as quatro faculdades nesta página. Prazos e preços conferidos em 23/12/2026. ${facultyLines()}`,
      done: Boolean(chosen),
    })
  } else {
    steps.push({
      id: 'rota',
      title: `Conferir os requisitos de ${level.toLowerCase()}`,
      detail:
        'Esta versão organiza primeiro a faculdade. Para este nível, abra a página da instituição, anote requisitos, preço e prazo, e só depois avance o visto. Curso de idioma e intercâmbio não garantem o visto de estudo.',
      done: false,
    })
  }

  steps.push({
    id: 'estudo-docs',
    title: 'Separar os documentos do curso',
    detail:
      'Na candidatura costumam pedir identificação, conclusão do ensino médio, histórico e a nota do ENEM ou da prova. A apostila às vezes é pedida já na candidatura e às vezes só na matrícula. Pergunte à faculdade escolhida antes de apostilar tudo.',
    done: has(answers, 'historico') && has(answers, 'certificado'),
  })

  if (!accepted) {
    const chosen = facultyById(answers.studyFaculty)
    steps.push({
      id: 'estudo-candidatura',
      title: chosen ? `Enviar a candidatura para ${chosen.name}` : 'Enviar a candidatura dentro do prazo',
      detail: chosen
        ? `${chosen.deadline} A taxa de ${chosen.feeEur} euros costuma não ser devolvida. Guarde o comprovante. Nota mínima não garante a vaga.`
        : 'Escolha a faculdade na comparação. A taxa costuma não ser devolvida. Guarde o comprovante e acompanhe pedido de correção.',
      done: false,
    })
    steps.push({
      id: 'estudo-matricula',
      title: 'Fazer a matrícula se for aprovado',
      detail:
        'A vaga só fica garantida depois da matrícula no prazo. Castelo Branco pede a apostila de quem foi colocado antes da matrícula. Coimbra e o ISEG pedem originais ou apostila na matrícula. Confirme na faculdade escolhida.',
      done: false,
    })
  }

  const pay = STUDY_PAY_OPTIONS.find((item) => item.id === answers.studyPay)
  steps.push({
    id: 'estudo-pagamento',
    title: pay ? `Organizar o pagamento: ${pay.label.toLowerCase()}` : 'Dizer como pretende pagar o curso',
    detail:
      answers.studyPay === 'juntar'
        ? 'Use a Reserva para uma meta com a anuidade e o custo básico da cidade. O visto de estudo para brasileiro no ensino superior dispensa a prova de dinheiro, e isso não paga a faculdade.'
        : answers.studyPay === 'bolsa'
          ? 'Bolsa só entra no plano depois da concessão por escrito. Até lá, não conte com esse valor para a matrícula.'
          : answers.studyPay === 'familia'
            ? 'Combine quem paga a candidatura, a primeira prestação e os primeiros meses. Guarde o comprovante de cada pagamento.'
            : answers.studyPay === 'tenho'
              ? 'Separe a taxa de candidatura, a primeira prestação e o dinheiro do primeiro mês, com a caução do quarto.'
              : 'Depois de escolher a faculdade, diga se o valor já está separado, se vai juntar, se a família ajuda ou se depende de bolsa.',
    done: Boolean(pay),
  })

  const passportIndex = steps.findIndex((step) => step.id === 'passaporte')
  const studyBlock = steps.filter((step) => String(step.id).startsWith('estudo-') || step.id === 'rota')
  const withoutStudy = steps.filter((step) => !(String(step.id).startsWith('estudo-') || step.id === 'rota'))
  const insertAt = passportIndex >= 0 ? passportIndex + 1 : withoutStudy.length
  const ordered = [...withoutStudy.slice(0, insertAt), ...studyBlock, ...withoutStudy.slice(insertAt)]

  const visa = {
    id: 'consulado',
    title: 'Preparar o visto de estudo',
    detail: higher
      ? 'O visto de estudo começa depois do aceite. Separe passaporte, foto, antecedentes da Polícia Federal com apostila e o comprovante de matrícula ou aceite. Brasileiro admitido no ensino superior fica dispensado de comprovar dinheiro para o visto. Isso não paga a faculdade nem a vida lá. A análise publicada pela VFS é de cerca de 60 dias úteis e pode demorar mais. O Rumo não promete o visto.'
      : 'Curso de idioma e intercâmbio não garantem enquadramento no visto de estudo. Confira a instituição, a duração e a lista oficial antes de pedir.',
    done: false,
  }
  const passagemAt = ordered.findIndex((step) => step.id === 'passagem')
  if (passagemAt >= 0) ordered.splice(passagemAt, 0, visa)
  else ordered.push(visa)

  const money = {
    id: 'estudo-custo',
    title: 'Ver o custo básico do primeiro ano',
    detail: `Estimativa de 23/12/2026, com quarto, contas, comida, transporte gratuito para quem tem até 24 anos e sem gastos pessoais. ${costLines()}. Some a anuidade do curso. Passagem, visto, residência, higiene e imprevistos ficam de fora. A residência da faculdade pode sair mais barata, sem vaga garantida.`,
    done: false,
  }
  const moneyAt = ordered.findIndex((step) => step.id === 'passagem')
  if (moneyAt >= 0) ordered.splice(moneyAt, 0, money)
  else ordered.push(money)

  const aima = ordered.find((step) => step.id === 'aima')
  if (aima) {
    aima.detail =
      'Depois de chegar, o estudante pede a autorização de residência. Em 2026, brasileiro paga 99,80 euros de análise e 59,40 euros do título, total de 159,20 euros. Esse valor é atualizado todo dia 1º de março. Confirme a tabela da AIMA antes de pagar.'
  }

  const consulado = ordered.find((step) => step.id === 'consulado')
  if (consulado && answers.citizenship === 'portuguesa') {
    consulado.title = 'Confirmar se ainda precisa de visto'
    consulado.detail =
      'Com cidadania portuguesa, a entrada e a matrícula seguem outra regra. Confirme com a instituição e com o consulado antes de pedir visto de estudo.'
  }

  notes.push('Valores e prazos foram conferidos em 23/12/2026. Antes de pagar, abra o edital do ano da sua candidatura.')
  if (country?.code !== 'PT') notes.push('Este caminho de estudo foi montado para Portugal.')

  return {
    steps: ordered,
    notes,
    alert: base.alert || '',
  }
}
