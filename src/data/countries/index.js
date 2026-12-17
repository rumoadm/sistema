import { eua } from './eua'
import { italia } from './italia'
import { paraguai } from './paraguai'
import { portugal } from './portugal'

export const countries = [portugal, eua, italia, paraguai]

export function countryOf(code) {
  return countries.find((country) => country.code === code) || null
}

export function pathOf(plan) {
  const country = countryOf(plan?.countryCode)
  if (!country || !plan?.pathId) return null
  return country.paths.find((path) => path.id === plan.pathId) || null
}

export function createPlan(countryCode, pathId) {
  const country = countryOf(countryCode)
  if (!country) return null
  const path = pathId ? country.paths.find((item) => item.id === pathId) : null
  if (path) {
    return {
      countryCode: country.code,
      pathId: path.id,
      tasks: path.tasks.map((task) => ({ id: task.id, done: false })),
      documents: path.documents.map((document) => ({ id: document.id, status: 'pendente' })),
    }
  }
  return {
    countryCode: country.code,
    pathId: null,
    tasks: [],
    documents: [],
  }
}
