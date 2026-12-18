/**
 * Cidades de Portugal para a ferramenta de escolha do Rumo.
 * Revisar a cada trimestre: índice de arrendamento do Idealista (preço pedido em anúncio)
 * e Inquérito ao Emprego do INE (desemprego por região).
 */

function t1(aluguelM2) {
  if (aluguelM2 == null || !Number.isFinite(aluguelM2)) return null
  return Math.round(aluguelM2 * 50 * 10) / 10
}

export const CIDADES_PT = [
  {
    id: 'braga',
    nome: 'Braga',
    regiao: 'Norte',
    aeroporto_mais_proximo: 'OPO',
    aluguel_m2_anuncio: 10.3,
    quarto_mes: 355,
    t1_50m2_estimado: t1(10.3),
    desemprego_regiao: 6.0,
    comunidade_brasileira: 'grande',
    pontos_fortes: [
      'Bom custo-benefício em média no Norte',
      'Polo de tecnologia (ex.: Bosch) e universidade',
    ],
    pontos_de_atencao: ['Aluguel pedido em anúncio vem subindo'],
    bom_para: ['emprego em tecnologia', 'remoto com orçamento moderado', 'família'],
    evitar_se: [],
    fontes: [
      {
        nome: 'Idealista — índice de arrendamento (preço pedido)',
        url: 'https://www.idealista.pt/media/artigos/mercado-imobiliario/',
        data: '2026-03',
      },
      {
        nome: 'INE — Inquérito ao Emprego (1.º tri 2026)',
        url: 'https://www.ine.pt/',
        data: '2026-Q1',
      },
    ],
    atualizado_em: '2026-03',
  },
  {
    id: 'porto',
    nome: 'Porto',
    regiao: 'Norte',
    aeroporto_mais_proximo: 'OPO',
    aluguel_m2_anuncio: 16.8,
    quarto_mes: 450,
    t1_50m2_estimado: t1(16.8),
    desemprego_regiao: 6.0,
    comunidade_brasileira: 'grande',
    pontos_fortes: ['Costuma ter mais vagas anunciadas', 'Aeroporto Francisco Sá Carneiro (OPO) perto'],
    pontos_de_atencao: ['Procura por aluguel +146% no 2.º tri 2026 (em anúncios)'],
    bom_para: ['emprego', 'empreender', 'remoto com renda maior'],
    evitar_se: ['orçamento muito apertado no primeiro trimestre'],
    fontes: [
      {
        nome: 'Idealista — índice de arrendamento (preço pedido)',
        url: 'https://www.idealista.pt/media/artigos/mercado-imobiliario/',
        data: '2026-03',
      },
      {
        nome: 'INE — Inquérito ao Emprego (1.º tri 2026)',
        url: 'https://www.ine.pt/',
        data: '2026-Q1',
      },
    ],
    atualizado_em: '2026-03',
  },
  {
    id: 'aveiro',
    nome: 'Aveiro',
    regiao: 'Centro',
    aeroporto_mais_proximo: 'OPO',
    aluguel_m2_anuncio: 10.4,
    quarto_mes: 360,
    t1_50m2_estimado: t1(10.4),
    desemprego_regiao: null,
    comunidade_brasileira: 'média',
    pontos_fortes: [
      'Indústria com falta de técnicos em várias áreas',
      'Universidade e ligação de trem para Porto e Lisboa',
    ],
    pontos_de_atencao: ['Cidade menor: menos variedade de vagas e serviços'],
    bom_para: ['indústria e ofícios', 'família', 'emprego técnico'],
    evitar_se: ['quem precisa de mercado muito grande no dia 1'],
    fontes: [
      {
        nome: 'Idealista — índice de arrendamento (preço pedido)',
        url: 'https://www.idealista.pt/media/artigos/mercado-imobiliario/',
        data: '2026-03',
      },
    ],
    atualizado_em: '2026-03',
  },
  {
    id: 'leiria',
    nome: 'Leiria',
    regiao: 'Centro',
    aeroporto_mais_proximo: 'LIS',
    aluguel_m2_anuncio: 10,
    quarto_mes: null,
    t1_50m2_estimado: t1(10),
    desemprego_regiao: null,
    comunidade_brasileira: 'média',
    pontos_fortes: ['Indústria e ofícios', 'Desemprego costuma ser baixo na região'],
    pontos_de_atencao: ['Alta pressão de procura por aluguel em anúncios'],
    bom_para: ['indústria', 'construção', 'logística'],
    evitar_se: [],
    fontes: [
      {
        nome: 'Idealista — índice de arrendamento (preço pedido)',
        url: 'https://www.idealista.pt/media/artigos/mercado-imobiliario/',
        data: '2026-03',
      },
    ],
    atualizado_em: '2026-03',
  },
  {
    id: 'coimbra',
    nome: 'Coimbra',
    regiao: 'Centro',
    aeroporto_mais_proximo: 'LIS',
    aluguel_m2_anuncio: 12.1,
    quarto_mes: 335,
    t1_50m2_estimado: t1(12.1),
    desemprego_regiao: null,
    comunidade_brasileira: 'média',
    pontos_fortes: ['Universidade e área de saúde', 'Também dá para chegar via OPO e trem'],
    pontos_de_atencao: ['Procura +153% e oferta de quartos −48% (em anúncios): costuma ser difícil achar casa'],
    bom_para: ['estudo', 'saúde', 'remoto'],
    evitar_se: ['quem precisa de muita oferta imediata de quartos'],
    fontes: [
      {
        nome: 'Idealista — índice de arrendamento (preço pedido)',
        url: 'https://www.idealista.pt/media/artigos/mercado-imobiliario/',
        data: '2026-03',
      },
    ],
    atualizado_em: '2026-03',
  },
  {
    id: 'lisboa',
    nome: 'Lisboa',
    regiao: 'Grande Lisboa',
    aeroporto_mais_proximo: 'LIS',
    aluguel_m2_anuncio: 22,
    quarto_mes: 550,
    t1_50m2_estimado: t1(22),
    desemprego_regiao: 7.4,
    comunidade_brasileira: 'grande',
    pontos_fortes: ['Mais multinacionais e startups em média', 'Aeroporto Humberto Delgado (LIS)'],
    pontos_de_atencao: ['Costuma ser o aluguel mais caro da lista', 'Desemprego da região acima da média nacional'],
    bom_para: ['empreender', 'remoto com renda maior', 'emprego em escritório'],
    evitar_se: ['orçamento apertado nos primeiros meses'],
    fontes: [
      {
        nome: 'Idealista — índice de arrendamento (preço pedido)',
        url: 'https://www.idealista.pt/media/artigos/mercado-imobiliario/',
        data: '2026-03',
      },
      {
        nome: 'INE — Inquérito ao Emprego (1.º tri 2026)',
        url: 'https://www.ine.pt/',
        data: '2026-Q1',
      },
    ],
    atualizado_em: '2026-03',
  },
  {
    id: 'setubal',
    nome: 'Setúbal',
    regiao: 'Península de Setúbal',
    aeroporto_mais_proximo: 'LIS',
    aluguel_m2_anuncio: 13.7,
    quarto_mes: null,
    t1_50m2_estimado: t1(13.7),
    desemprego_regiao: 6.8,
    comunidade_brasileira: 'grande',
    pontos_fortes: ['Alternativa em média mais barata perto de Lisboa'],
    pontos_de_atencao: ['Deslocamento até Lisboa pode pesar no dia a dia'],
    bom_para: ['quem trabalha em Lisboa com aluguel mais baixo'],
    evitar_se: ['quem não quer depender de deslocamento'],
    fontes: [
      {
        nome: 'Idealista — índice de arrendamento (preço pedido)',
        url: 'https://www.idealista.pt/media/artigos/mercado-imobiliario/',
        data: '2026-03',
      },
      {
        nome: 'INE — Inquérito ao Emprego (1.º tri 2026)',
        url: 'https://www.ine.pt/',
        data: '2026-Q1',
      },
    ],
    atualizado_em: '2026-03',
  },
  {
    id: 'faro',
    nome: 'Faro',
    regiao: 'Algarve',
    aeroporto_mais_proximo: 'FAO',
    aluguel_m2_anuncio: 14.7,
    quarto_mes: null,
    t1_50m2_estimado: t1(14.7),
    desemprego_regiao: 6.7,
    comunidade_brasileira: 'grande',
    pontos_fortes: ['Clima e turismo', 'Aeroporto de Faro (FAO)'],
    pontos_de_atencao: ['Emprego costuma ser mais sazonal', 'Aluguel pedido no distrito (~15,2 €/m²) também pesa'],
    bom_para: ['turismo', 'clima'],
    evitar_se: ['quem precisa de emprego estável o ano todo'],
    fontes: [
      {
        nome: 'Idealista — índice de arrendamento (preço pedido)',
        url: 'https://www.idealista.pt/media/artigos/mercado-imobiliario/',
        data: '2026-03',
      },
      {
        nome: 'INE — Inquérito ao Emprego (1.º tri 2026)',
        url: 'https://www.ine.pt/',
        data: '2026-Q1',
      },
    ],
    atualizado_em: '2026-03',
  },
  {
    id: 'viseu',
    nome: 'Viseu',
    regiao: 'Centro',
    aeroporto_mais_proximo: 'OPO',
    aluguel_m2_anuncio: 7.7,
    quarto_mes: null,
    t1_50m2_estimado: t1(7.7),
    desemprego_regiao: null,
    comunidade_brasileira: 'pequena',
    pontos_fortes: ['Aluguel pedido em média mais baixo', 'Bom para trabalho remoto com orçamento curto'],
    pontos_de_atencao: ['Poucas vagas locais em média'],
    bom_para: ['remoto com renda até R$ 5 mil'],
    evitar_se: ['quem depende de muitas vagas presenciais'],
    fontes: [
      {
        nome: 'Idealista — índice de arrendamento (preço pedido)',
        url: 'https://www.idealista.pt/media/artigos/mercado-imobiliario/',
        data: '2026-03',
      },
    ],
    atualizado_em: '2026-03',
  },
]

export const AEROPORTO_LABEL = {
  OPO: 'Porto (OPO)',
  LIS: 'Lisboa (LIS)',
  FAO: 'Faro (FAO)',
}

export function cidadePtById(id) {
  if (!id) return null
  return CIDADES_PT.find((city) => city.id === id) || null
}

export function cidadesPtSorted() {
  return [...CIDADES_PT].sort((a, b) => a.nome.localeCompare(b.nome, 'pt'))
}
