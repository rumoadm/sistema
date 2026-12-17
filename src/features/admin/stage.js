import { pathOf } from '../../data/countries'
import { planStats } from '../../lib/session'

export function planStage(user) {
  if (!user.plan?.countryCode && user.intake?.status !== 'done') return { id: 'sem-plano', label: 'Sem plano' }
  const path = pathOf(user.plan)
  if (!path) {
    return user.intake?.status === 'done'
      ? { id: 'acao', label: 'Plano de ação montado' }
      : { id: 'sem-plano', label: 'Sem plano' }
  }
  const stats = planStats(user.plan, path)
  const done = stats.tasks.filter((task) => task.done).length
  if (stats.tasksReady) return { id: 'concluido', label: `Checklist concluído (${done} de ${stats.tasks.length})` }
  return { id: 'andamento', label: `${done} de ${stats.tasks.length} passos` }
}
