import { CIDADES_PT } from '../../data/cidades-pt'

export function helpCards(country) {
  const place = country?.name || 'o destino'
  return [
    {
      id: 'trabalho',
      title: 'Trabalho',
      text: 'Busca, remoto ou estudo.',
      to: '/trabalho',
      kind: 'link',
    },
    {
      id: 'reserva',
      title: 'Reserva',
      text: 'Meta e quanto falta.',
      to: '/reserva',
      kind: 'link',
    },
    {
      id: 'renda',
      title: 'Juntar mais para a viagem',
      text: 'Vender, bicos e renda extra',
      to: '/ajuda/renda',
      kind: 'topic',
    },
    {
      id: 'documentos',
      title: 'Documentos',
      text: 'Lista do seu plano.',
      to: '/documentos',
      kind: 'link',
    },
    {
      id: 'cidade',
      title: `Cidade em ${place}`,
      text: 'Comparar e definir onde começar.',
      to: '/ajuda/cidade',
      kind: 'topic',
    },
    {
      id: 'passagens',
      title: 'Passagens',
      text: 'Roteiro de compra e pré-embarque.',
      to: '/ajuda/passagens',
      kind: 'topic',
    },
  ]
}

function placeNames(country) {
  if (country?.code === 'PT') {
    return CIDADES_PT.slice(0, 5).map((city) => city.nome)
  }
  const section = country?.portrait?.sections?.find((item) => item.id === 'gente' || Array.isArray(item.places))
  const places = section?.places || []
  return places
    .filter((place) => place?.name)
    .slice(0, 5)
    .map((place) => place.name)
}

export function cityHelp(country) {
  const name = country?.name || 'o destino'
  const places = placeNames(country)

  return {
    title: `Decidir uma cidade em ${name}`,
    lead: `A cidade muda aluguel, deslocamento e o tipo de vaga. Use o plano para chegar; use esta lista para escolher onde começar.`,
    sections: [
      {
        title: 'O que comparar primeiro',
        paragraphs: [
          `Liste 2 ou 3 cidades em ${name} e compare: aluguel de um quarto, tempo até o centro, e se a sua área de trabalho existe ali.`,
          'Não comece pela cidade “mais famosa”. Comece pela que cabe no seu orçamento nos primeiros 3 meses.',
        ],
      },
      {
        title: 'Sinais de que a cidade encaixa',
        paragraphs: [
          'Dá para chegar do aeroporto sem carro no primeiro dia.',
          'Há opções de quarto ou kitnet na faixa da sua reserva.',
          'Existe demanda (ou clientes) para a sua área, mesmo que seja remoto.',
        ],
      },
      ...(places.length
        ? [
            {
              title: `Cidades para olhar em ${name}`,
              paragraphs: [
                `No Rumo, ${name} já destaca: ${places.join(', ')}. Abra a página do destino e leia cada uma com calma.`,
              ],
            },
          ]
        : []),
      {
        title: 'Próximo passo',
        paragraphs: [
          `Anote uma cidade principal e uma reserva. No plano de ação, a etapa de visto e chegada fica mais clara quando o destino dentro de ${name} já tem nome.`,
        ],
      },
    ],
    actions: [
      `Abrir a página de ${name} e ler as regiões`,
      'Anotar 2 cidades e o aluguel médio de um quarto',
      'Escolher uma cidade principal e uma alternativa',
    ],
    links: country?.code
      ? [{ label: `Conhecer ${name}`, url: `/paises/${country.code}/sobre`, internal: true }]
      : [],
  }
}

export function flightsHelp(country, destinationCity = null) {
  const name = country?.name || 'o destino'
  const airport = destinationCity?.aeroporto_mais_proximo || ''
  const airportLabel = { OPO: 'Porto (OPO)', LIS: 'Lisboa (LIS)', FAO: 'Faro (FAO)' }[airport]
  const cityName = destinationCity?.nome || ''

  return {
    title: 'Passagens aéreas mais baratas',
    lead: airportLabel
      ? `Com a cidade ${cityName} no plano, o destino sugerido para pesquisar é ${airportLabel}. Flexibilidade de data e aeroporto vizinho costuma baixar o preço.`
      : `Comprar cedo ajuda, mas flexibilidade de data e aeroporto costuma baixar mais o preço até ${name}.`,
    sections: [
      {
        title: 'Como pesquisar sem se perder',
        paragraphs: [
          'Use um comparador (Google Flights, Skyscanner ou Kayak) só para achar o preço. Confirme sempre no site da companhia antes de pagar.',
          'Pesquise ida e volta separado se a volta ainda for incerta. Em alguns destinos, duas idas simples saem mais baratas.',
          airportLabel
            ? `Comece pesquisando chegada em ${airportLabel}. Compare também o hub vizinho se o preço compensar o deslocamento.`
            : null,
        ].filter(Boolean),
      },
      {
        title: 'O que realmente muda o preço',
        paragraphs: [
          'Flexibilidade de ±3 dias: terça e quarta costumam ser mais baratas que sexta e domingo.',
          'Aeroportos vizinhos: às vezes voar para um hub próximo e completar de trem ou ônibus compensa.',
          'Bagagem: uma mala despachada pode apagar a “economia” da tarifa light. Some tudo antes de clicar.',
        ],
      },
      {
        title: 'Quando comprar',
        paragraphs: [
          `Para ${name}, comece a olhar com 2 a 4 meses de antecedência se a data for flexível. Se a mudança já tem mês fechado, ative alerta de preço e revise 1 vez por semana.`,
          'Evite comprar no impulso depois de uma promoção de 24 horas sem conferir regras de remarcação e documentos do passaporte.',
        ],
      },
      {
        title: 'Antes de fechar',
        paragraphs: [
          'Nome igual ao do passaporte.',
          'Bagagem e assento no preço final.',
          'Política de remarcação se o visto atrasar.',
        ],
      },
    ],
    actions: [
      airportLabel ? `Pesquisar voos com destino ${airportLabel}` : 'Criar alerta de preço no comparador',
      'Testar ±3 dias e aeroportos próximos',
      'Conferir o valor final no site da companhia',
      'Só comprar com passaporte válido e nome conferido',
    ],
    links: [
      { label: 'Google Flights', url: 'https://www.google.com/travel/flights' },
      { label: 'Skyscanner', url: 'https://www.skyscanner.com.br/' },
      { label: 'Escolher cidade (Rumo)', url: '/ajuda/cidade', internal: true },
    ],
  }
}

export function topicOf(id, country, destinationCity = null) {
  if (id === 'cidade') return cityHelp(country)
  if (id === 'passagens') return flightsHelp(country, destinationCity)
  return null
}
