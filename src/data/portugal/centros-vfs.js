/**
 * Centros VFS Global no Brasil — 10 unidades (consulta 18/12/2026).
 * Todas as UFs usam a mesma lista; sugestão local quando houver unidade na UF.
 */

export const CENTROS_VFS_BR = [
  {
    id: 'belem',
    cidade: 'Belém',
    uf: 'PA',
    label: 'Belém (PA)',
    endereco: 'Rua Antônio Barreto, 366, sala 1907, Umarizal, Belém/PA, CEP 66055-050',
    fonteId: 'H',
    atualizadoEm: '2026-12-18',
    status: 'confirmado',
  },
  {
    id: 'brasilia',
    cidade: 'Brasília',
    uf: 'DF',
    label: 'Brasília (DF)',
    endereco: 'SIG Quadra 04, 1º andar, Sala 117, Bloco A, Brasília/DF, CEP 70.610-440',
    fonteId: 'H',
    atualizadoEm: '2026-12-18',
    status: 'confirmado',
  },
  {
    id: 'curitiba',
    cidade: 'Curitiba',
    uf: 'PR',
    label: 'Curitiba (PR)',
    endereco: 'Av. Sete de Setembro, 2775, Curitiba/PR, CEP 80230-010',
    fonteId: 'H',
    atualizadoEm: '2026-12-18',
    status: 'confirmado',
  },
  {
    id: 'fortaleza',
    cidade: 'Fortaleza',
    uf: 'CE',
    label: 'Fortaleza (CE)',
    endereco: 'Av. Jornalista Tomaz Coelho 408, Messejana, Fortaleza/CE, CEP 60842-021',
    fonteId: 'H',
    atualizadoEm: '2026-12-18',
    status: 'confirmado',
  },
  {
    id: 'nova-lima',
    cidade: 'Nova Lima',
    uf: 'MG',
    label: 'Nova Lima (MG) — região de Belo Horizonte',
    endereco: 'Alameda Oscar Niemeyer, 1033, sala 627, Vila da Serra, Nova Lima/MG, CEP 34006-065',
    fonteId: 'H',
    atualizadoEm: '2026-12-18',
    status: 'confirmado',
  },
  {
    id: 'porto-alegre',
    cidade: 'Porto Alegre',
    uf: 'RS',
    label: 'Porto Alegre (RS)',
    endereco: 'Rua André Puente 441, sala 503, Porto Alegre/RS',
    fonteId: 'H',
    atualizadoEm: '2026-12-18',
    status: 'confirmado',
  },
  {
    id: 'recife',
    cidade: 'Recife',
    uf: 'PE',
    label: 'Recife (PE)',
    endereco: 'Rua Padre Carapuceiro, 968, Torre Janete Costa, Sala 1505, Boa Viagem, Recife/PE, CEP 51020-280',
    fonteId: 'H',
    atualizadoEm: '2026-12-18',
    status: 'confirmado',
  },
  {
    id: 'rio',
    cidade: 'Rio de Janeiro',
    uf: 'RJ',
    label: 'Rio de Janeiro (RJ)',
    endereco: 'Rua da Assembléia, 10, 34º andar, Sala 3420, Rio de Janeiro/RJ, CEP 20011-901',
    fonteId: 'H',
    atualizadoEm: '2026-12-18',
    status: 'confirmado',
  },
  {
    id: 'salvador',
    cidade: 'Salvador',
    uf: 'BA',
    label: 'Salvador (BA)',
    endereco: 'Av. Tancredo Neves, 2227, sala 1007, Caminho das Árvores, Salvador/BA, CEP 41820-021',
    fonteId: 'H',
    atualizadoEm: '2026-12-18',
    status: 'confirmado',
  },
  {
    id: 'sao-paulo',
    cidade: 'São Paulo',
    uf: 'SP',
    label: 'São Paulo (SP)',
    endereco: 'Rua Butantã, 434, 1º andar, Pinheiros, São Paulo/SP, CEP 05424-000',
    fonteId: 'H',
    atualizadoEm: '2026-12-18',
    status: 'confirmado',
  },
]

const UFS_BRASIL = [
  'AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MT', 'MS', 'MG', 'PA', 'PB',
  'PR', 'PE', 'PI', 'RJ', 'RN', 'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO',
]

/** Todas as UFs usam a mesma lista completa de 10 centros. */
export function centrosVfsParaUf(uf) {
  const code = String(uf || '').toUpperCase()
  const lista = CENTROS_VFS_BR
  if (!code || !UFS_BRASIL.includes(code)) {
    return {
      modo: 'escolher',
      texto: 'Escolha onde prefere entregar',
      sugerido: null,
      centros: lista,
    }
  }
  const sugerido = lista.find((c) => c.uf === code) || null
  if (sugerido) {
    const texto =
      sugerido.id === 'curitiba'
        ? 'Há um centro da VFS em Curitiba. Você também pode escolher outra cidade.'
        : `Há um centro da VFS em ${sugerido.cidade}. Você também pode escolher outra cidade.`
    return { modo: 'sugestao_local', texto, sugerido, centros: lista }
  }
  return {
    modo: 'escolher',
    texto: 'Escolha onde prefere entregar',
    sugerido: null,
    centros: lista,
  }
}

export const VFS_LOCALIZADOR_URL = 'https://visa.vfsglobal.com/bra/pt/prt/attend-centre'
export const VFS_HOME_URL = 'https://www.vfsglobal.com/portugal/brazil/'
export const EMB_BRASILIA_VISTOS_URL =
  'https://brasilia.embaixadaportugal.mne.gov.pt/pt/seccao-consular/vistos'
