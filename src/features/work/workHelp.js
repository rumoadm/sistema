const sustainTitle = {
  emprego: 'Busca de emprego',
  contrato: 'Contrato ou proposta',
  remoto: 'Trabalho remoto',
  independente: 'Serviços por conta própria',
  empreender: 'Empreender',
  estudo: 'Estudo',
  rendimentos: 'Rendimentos próprios',
  familia: 'Família',
  outro: 'Ainda decidindo a rota',
  indeciso: 'Ainda decidindo a rota',
}

function link(label, url) {
  return { label, url }
}

/** Ajuda de trabalho personalizada com base nas respostas do formulário. */
export function workHelp(answers = {}, country = null, destinationCity = null) {
  const sustain = answers.sustain || ''
  const countryName = country?.name || 'o destino'
  const portugal = country?.code === 'PT'
  const job = String(answers.job || '').trim()
  const venture = String(answers.venture || '').trim()
  const area = String(answers.area || '').trim()
  const years = answers.years
  const cityName = destinationCity?.nome || ''
  const cityHint = cityName ? `Procure vagas em ${cityName} e região.` : ''

  const base = {
    route: sustainTitle[sustain] || 'Sua rota de sustento',
    focus: job || venture || area || '',
  }

  if (sustain === 'emprego') {
    return {
      ...base,
      headline: job
        ? `Busca de emprego em ${countryName}: ${job}`
        : `Montar a busca de emprego em ${countryName}`,
      lead: job
        ? `Comece as candidaturas no Brasil na área de ${job}. Pergunte se a empresa aceita candidatos que ainda moram fora e qual documento poderá emitir. Uma oferta não garante o visto.`
        : `Comece as candidaturas no Brasil. Pergunte se a empresa aceita candidatos que ainda moram fora de ${countryName} e qual documento poderá emitir. Uma oferta não garante o visto.`,
      sections: [
        {
          title: 'Por onde começar',
          paragraphs: [
            job ? `Escolher funções em ${job}.` : 'Escolher funções na sua área.',
            'Atualizar currículo com exemplos de trabalhos que você já fez.',
            cityName ? `Procurar vagas em ${cityName} e arredores.` : 'Procurar vagas e arredores.',
            'Registrar candidatura e retorno.',
            'Conferir a proposta — sem tratar oferta como garantia de visto.',
          ].filter(Boolean),
        },
        {
          title: 'Currículo e perfil',
          paragraphs: [
            'Currículo curto (1–2 páginas), com datas claras e resultados. Em Portugal, foto é opcional; o importante é legibilidade.',
            'LinkedIn com localização do destino (ou “Open to work” para o país) e resumo em português europeu se possível.',
            'Guarde o PDF do currículo e uma versão em inglês se a área for internacional.',
          ],
        },
        {
          title: 'Onde procurar',
          paragraphs: portugal
            ? [
                cityHint,
                'IEFP (vagas para países terceiros): ofertas de empresas em Portugal que aceitam candidatura de quem ainda mora fora.',
                'EURES: rede europeia de emprego — útil para ver o mercado e condições de vida/trabalho.',
                'LinkedIn, Indeed.pt e sites das empresas. Prefira vagas com contrato ou promessa — e confirme a empresa por um canal independente antes de enviar documentos.',
              ].filter(Boolean)
            : [
                `Use portais locais de ${countryName} e LinkedIn.`,
                'Priorize vagas que aceitem candidato no exterior e peça orientação sobre o visto da sua rota.',
                cityHint,
              ].filter(Boolean),
        },
        {
          title: 'Ritmo semanal',
          paragraphs: [
            'Segunda: 5 vagas novas alinhadas à área.',
            'Meio da semana: 3 candidaturas com carta curta personalizada.',
            'Sexta: anote respostas e ajuste o currículo se ninguém responder.',
          ],
        },
      ],
      actions: [
        job ? `Reescreva o currículo destacando experiência em ${job}.` : 'Defina a área-alvo em uma frase.',
        'Crie ou atualize o LinkedIn com o destino no perfil.',
        portugal
          ? 'Abra as vagas do IEFP para países terceiros e candidate-se às que couberem.'
          : `Liste 10 empresas em ${countryName} na sua área.`,
        'Anote candidaturas e respostas — alguns processos pedem prova de busca.',
      ],
      links: portugal
        ? [
            link(
              'IEFP — vagas para não residentes (países terceiros)',
              'https://iefponline.iefp.pt/IEFP/ofertas/emprego/recrutamento-internacional/estados-terceiros.jsp',
            ),
            link('EURES — emprego na Europa', 'https://eures.europa.eu/index_pt'),
            link('EURES Portugal (IEFP)', 'https://www.iefp.pt/eures'),
            link(
              'Visto de residência para trabalho dependente (gov.pt)',
              'https://www.gov.pt/servicos/pedir-um-visto-de-residencia-para-trabalho-dependente',
            ),
          ]
        : [link('EURES — emprego na Europa', 'https://eures.europa.eu/index_pt')],
      tip: 'Contrato ou promessa de contrato costuma ser o gatilho do visto de trabalho. Documentos em dia aceleram quando a oferta aparecer.',
    }
  }

  if (sustain === 'remoto') {
    return {
      ...base,
      headline: `Prova de trabalho remoto para ${countryName}`,
      lead: job
        ? `Você trabalha como ${job} para clientes de fora. O plano precisa de prova de renda e de vínculo — não só de “trabalho online”.`
        : `Este caminho é para quem já fatura com clientes fora de ${countryName}. Organize a pasta de provas agora.`,
      sections: [
        {
          title: 'O que reunir',
          paragraphs: [
            'Contratos ou propostas com clientes/empresas fora do destino.',
            'Extratos e recibos que mostrem renda recorrente nos últimos meses.',
            'Nota fiscal / invoice / recibo — o que você já usa no Brasil.',
            area || years
              ? `Contexto útil no seu perfil: ${[area && `área ${area}`, years && `${years} anos de experiência`].filter(Boolean).join(', ')}.`
              : 'Anote há quanto tempo fatura remoto e para quais países.',
            cityHint,
          ].filter(Boolean),
        },
        {
          title: 'Como organizar',
          paragraphs: [
            'Pasta no Drive: contratos, extratos, invoices, print do perfil profissional.',
            'Tabela simples: mês → valor → cliente → país do cliente.',
            'Confira no tipo de visto (ex.: nômade digital / remoto) quais provas o consulado lista — a lista oficial manda.',
          ],
        },
      ],
      actions: [
        'Monte a pasta com os últimos 3–6 meses de comprovantes.',
        'Padronize invoices com seu nome igual ao do passaporte.',
        'Leia a documentação oficial do visto da sua rota no destino.',
        cityHint,
      ].filter(Boolean),
      links: portugal
        ? [link('Vistos de Portugal (MNE)', 'https://vistos.mne.gov.pt/pt/')]
        : [],
      tip: 'Renda irregular pede mais meses de comprovante. Comece a arquivar toda semana.',
    }
  }

  if (sustain === 'empreender') {
    return {
      ...base,
      headline: venture
        ? `Preparar o negócio: ${venture}`
        : `Estudar o caminho de empreender em ${countryName}`,
      lead: venture
        ? `Você já tem a ideia (${venture}). Enquanto a rota específica abre no Rumo, feche o essencial: o que vende, para quem e como cobra.`
        : `Você quer empreender em ${countryName}. Antes de papéis de empresa, feche o problema que o negócio resolve.`,
      sections: [
        {
          title: 'Clareza do negócio',
          paragraphs: [
            'Uma página: produto/serviço, cliente, preço, canal de venda.',
            'O que já existe (clientes, protótipo, capital) e o que falta.',
            'Se ainda está explorando opções, escolha uma para aprofundar por 30 dias.',
          ],
        },
        {
          title: 'Em paralelo',
          paragraphs: [
            'Passaporte e certidões não esperam o CNPJ do destino.',
            'Anote dúvidas para quando a rota de empreender no Rumo detalhar o visto.',
            cityHint,
          ].filter(Boolean),
        },
      ],
      actions: [
        venture ? `Escreva o pitch de uma página para “${venture}”.` : 'Escolha uma ideia e descreva em 5 linhas.',
        'Liste custos dos primeiros 3 meses no destino.',
        'Siga com documentos pessoais enquanto a rota abre.',
        cityHint,
      ].filter(Boolean),
      links: portugal
        ? [link('Vistos de Portugal (MNE)', 'https://vistos.mne.gov.pt/pt/')]
        : [],
      tip: 'Negócio vago atrasa visto. Feche o “para quem” antes do “sociedade”.',
    }
  }

  if (sustain === 'estudo') {
    return {
      ...base,
      headline: `Estudo em ${countryName} (e trabalho depois)`,
      lead: 'O gatilho é o aceite da instituição. Trabalho estudantil ou pós-estudo só entram depois — não inverta a ordem.',
      sections: [
        {
          title: 'Foco agora',
          paragraphs: [
            'Liste cursos/instituições e prazos de inscrição.',
            'Separe diploma, histórico e comprovante de idioma se pedirem.',
            area ? `Sua área no formulário: ${area}. Use isso na busca de cursos.` : null,
            'Só com aceite avance o pedido de visto de estudo.',
          ].filter(Boolean),
        },
        {
          title: 'Trabalho ligado ao estudo',
          paragraphs: [
            'Regras de quantas horas o estudante pode trabalhar variam — confira no visto e na lei do destino.',
            'Não conte com emprego como plano A antes do aceite.',
          ],
        },
      ],
      actions: [
        'Monte lista de 5 cursos com prazo e custo.',
        'Separe documentos acadêmicos com nome igual ao do passaporte.',
        'Acompanhe o passo “aceite” no plano de ação.',
      ],
      links: portugal
        ? [link('Vistos de Portugal (MNE)', 'https://vistos.mne.gov.pt/pt/')]
        : [],
      tip: 'O Rumo não promete visto: o aceite é o gatilho.',
    }
  }

  return {
    ...base,
    headline: job
      ? `Sua área hoje: ${job} — rota ainda em aberto`
      : `Definir como se sustentar em ${countryName}`,
    lead: 'No formulário a rota ainda não está fechada. Enquanto isso, documentos seguem e você pode explorar emprego, remoto ou empreender sem travar o plano.',
    sections: [
      {
        title: 'Como destravar',
        paragraphs: [
          'Volte em Ajustar respostas e escolha: emprego, remoto, empreender ou estudo.',
          job ? `Você já apontou que atua como ${job} — isso ajuda quando a rota abrir.` : 'Anote a área em que você atua hoje.',
          'Esta aba ganha guia completo assim que a rota estiver marcada.',
          cityHint,
        ].filter(Boolean),
      },
    ],
    actions: [
      'Abra Ajustar respostas e escolha como vai se sustentar.',
      'Mantenha passaporte e certidões em dia.',
    ],
    links: [],
    tip: 'Sem rota, o plano não inventa visto. Escolher o caminho libera a ajuda certa.',
  }
}
