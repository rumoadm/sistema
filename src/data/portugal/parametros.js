/**
 * Parâmetros editoriais variáveis — nunca literais nos componentes.
 * status: confirmado | divergente | pendente | vencido | abertura_nao_confirmada
 */

export const PARAMETROS_PT = {
  fimProcuraAnterior: {
    id: 'fimProcuraAnterior',
    valor: '2025-10-23',
    unidade: 'data',
    jurisdicao: 'BR',
    categoria: 'visto',
    fonteId: 'L57',
    atualizadoEm: '2026-12-18',
    vigenciaInicio: '2025-10-23',
    vigenciaFim: null,
    status: 'confirmado',
    label: '23/10/2025',
  },
  procuraQualificada: {
    id: 'procuraQualificada',
    valor: null,
    unidade: 'status',
    jurisdicao: 'PT-BR',
    categoria: 'visto',
    fonteId: 'L57',
    atualizadoEm: '2026-12-18',
    vigenciaInicio: null,
    vigenciaFim: null,
    status: 'abertura_nao_confirmada',
    obs: 'Não chamar de D3. Não liberar “Solicitar visto de procura” até regulamentação e canal BR confirmados.',
  },
  rmmgContinental2026: {
    id: 'rmmgContinental2026',
    valor: 920,
    unidade: 'EUR',
    jurisdicao: 'PT-continente',
    categoria: 'subsistencia',
    fonteId: 'S',
    atualizadoEm: '2026-12-18',
    vigenciaInicio: '2026-01-01',
    vigenciaFim: '2026-12-31',
    status: 'confirmado',
  },
  d8MesesComprovacao: {
    id: 'd8MesesComprovacao',
    valor: 3,
    unidade: 'meses',
    jurisdicao: 'PT',
    categoria: 'D8',
    fonteId: 'F8',
    atualizadoEm: '2026-12-18',
    status: 'confirmado',
  },
  d8MultiplicadorRmmg: {
    id: 'd8MultiplicadorRmmg',
    valor: 4,
    unidade: 'x_rmmg',
    jurisdicao: 'PT',
    categoria: 'D8',
    fonteId: 'F8',
    atualizadoEm: '2026-12-18',
    status: 'confirmado',
  },
  d8LimiteMensal2026: {
    id: 'd8LimiteMensal2026',
    valor: 3680,
    unidade: 'EUR',
    jurisdicao: 'PT',
    categoria: 'D8',
    fonteId: 'F8',
    atualizadoEm: '2026-12-18',
    vigenciaInicio: '2026-01-01',
    vigenciaFim: '2026-12-31',
    status: 'confirmado',
    obs: '4 × RMMG continental 2026 (€920).',
  },
  reservaCenario3Meses2026: {
    id: 'reservaCenario3Meses2026',
    valor: 2760,
    unidade: 'EUR',
    jurisdicao: 'PT',
    categoria: 'reserva',
    fonteId: 'P',
    atualizadoEm: '2026-12-18',
    vigenciaInicio: '2026-01-01',
    vigenciaFim: '2026-12-31',
    status: 'confirmado',
    obs: 'Apenas cenário editorial 920×3 — nunca mínimo geral nem custo real.',
  },
  pesoAdulto1: {
    id: 'pesoAdulto1',
    valor: 1,
    unidade: 'fracao',
    jurisdicao: 'PT',
    categoria: 'subsistencia',
    fonteId: 'P',
    atualizadoEm: '2026-12-18',
    status: 'confirmado',
  },
  pesoAdultoExtra: {
    id: 'pesoAdultoExtra',
    valor: 0.5,
    unidade: 'fracao',
    jurisdicao: 'PT',
    categoria: 'subsistencia',
    fonteId: 'P',
    atualizadoEm: '2026-12-18',
    status: 'confirmado',
  },
  pesoMenor: {
    id: 'pesoMenor',
    valor: 0.3,
    unidade: 'fracao',
    jurisdicao: 'PT',
    categoria: 'subsistencia',
    fonteId: 'P',
    atualizadoEm: '2026-12-18',
    status: 'confirmado',
  },
  prazoDecisaoResidenciaDias: {
    id: 'prazoDecisaoResidenciaDias',
    valor: 60,
    unidade: 'dias',
    jurisdicao: 'PT',
    categoria: 'visto',
    fonteId: 'V',
    atualizadoEm: '2026-12-18',
    status: 'confirmado',
  },
  prazoDecisaoAltaQualificacaoDias: {
    id: 'prazoDecisaoAltaQualificacaoDias',
    valor: 30,
    unidade: 'dias',
    jurisdicao: 'PT',
    categoria: 'visto',
    fonteId: 'Q30',
    atualizadoEm: '2026-12-18',
    status: 'pendente',
  },
  antecedentesValidadePfDias: {
    id: 'antecedentesValidadePfDias',
    valor: 90,
    unidade: 'dias',
    jurisdicao: 'BR',
    categoria: 'documento',
    fonteId: 'PF',
    atualizadoEm: '2026-12-18',
    status: 'confirmado',
  },
  antecedentesJanelaVfsDias: {
    id: 'antecedentesJanelaVfsDias',
    valor: 30,
    unidade: 'dias',
    jurisdicao: 'BR-PT',
    categoria: 'documento',
    fonteId: 'V',
    atualizadoEm: '2026-12-18',
    status: 'confirmado',
    obs: 'Orientação VFS: emitir nos últimos 30 dias e apostilar. Planejar pela janela mais curta.',
  },
  passaportePrazoPosAtendimentoDiasUteis: {
    id: 'passaportePrazoPosAtendimentoDiasUteis',
    valor: 6,
    unidade: 'dias_uteis',
    jurisdicao: 'BR',
    categoria: 'passaporte',
    fonteId: 'PP',
    atualizadoEm: '2026-12-18',
    status: 'confirmado',
    obs: 'Referência após atendimento — não inclui fila.',
  },
  vfsPresencialDesde: {
    id: 'vfsPresencialDesde',
    valor: '2026-04-17',
    unidade: 'data',
    jurisdicao: 'BR',
    categoria: 'canal',
    fonteId: 'E',
    atualizadoEm: '2026-12-18',
    vigenciaInicio: '2026-04-17',
    vigenciaFim: null,
    status: 'confirmado',
  },
}

export function parametro(id) {
  return PARAMETROS_PT[id] || null
}

export function parametroVigente(id, refDate = new Date()) {
  const row = parametro(id)
  if (!row) return null
  if (row.status === 'vencido') return { ...row, bloqueado: true, motivo: 'vencido' }
  const iso = (d) => {
    if (!d) return null
    const x = new Date(`${String(d).slice(0, 10)}T12:00:00`)
    return Number.isNaN(x.getTime()) ? null : x
  }
  const start = iso(row.vigenciaInicio)
  const end = iso(row.vigenciaFim)
  const ref = new Date(refDate.getFullYear(), refDate.getMonth(), refDate.getDate())
  if (start && ref < start) return { ...row, bloqueado: true, motivo: 'ainda_nao_vigente' }
  if (end && ref > end) {
    return {
      ...row,
      bloqueado: true,
      motivo: 'fora_vigencia',
      mensagem: `Confira a regra para ${ref.getFullYear()}`,
    }
  }
  return { ...row, bloqueado: false }
}

export function formatAtualizadoEm(iso) {
  if (!iso) return ''
  const [y, m, d] = String(iso).split('-').map(Number)
  if (!y || !m || !d) return iso
  return new Date(y, m - 1, d).toLocaleDateString('pt-BR')
}
