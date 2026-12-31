import { CENARIO_IDS } from '../../features/work/cenarioTrabalho'

const STATUS_BASE = {
  titulo: 'pendente',
  resumo: 'pendente',
  passos: 'pendente',
  visto: 'pendente',
  ondeProcurar: 'pendente',
  custos: 'pendente',
  atencao: 'pendente',
  fontes: 'pendente',
}

/**
 * Formato de um cenário. Blocos vazios e pendentes até a pesquisa.
 *
 * titulo, resumo
 * passos: { titulo, texto, link? }
 * visto: { nome, paraQuem, exigencias, link }
 * ondeProcurar: { nome, paraQue, url }
 * custos: { nome, valor, apoio }
 * atencao: string[]
 * setores: { nome, percentual, vagas } — só emprego-sem-area
 * fontes: { nome, url, dataConsulta }
 * status: pendente | revisado, por bloco
 */
export function cenarioVazio(id) {
  const cenario = {
    titulo: '',
    resumo: '',
    passos: [],
    visto: null,
    ondeProcurar: [],
    custos: [],
    atencao: [],
    fontes: [],
    status: { ...STATUS_BASE },
  }
  if (id === 'emprego-sem-area') {
    cenario.setores = []
    cenario.status = { ...cenario.status, setores: 'pendente' }
  }
  return cenario
}

export function cenariosVazios() {
  return Object.fromEntries(CENARIO_IDS.map((id) => [id, cenarioVazio(id)]))
}
