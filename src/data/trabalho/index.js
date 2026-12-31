import { trabalhoEua } from './eua'
import { trabalhoItalia } from './italia'
import { trabalhoParaguai } from './paraguai'
import { trabalhoPortugal } from './portugal'

const POR_PAIS = {
  PT: trabalhoPortugal,
  IT: trabalhoItalia,
  US: trabalhoEua,
  PY: trabalhoParaguai,
}

export function trabalhoDoPais(code) {
  return POR_PAIS[code] || null
}

export function conteudoDoCenario(code, cenarioId) {
  return trabalhoDoPais(code)?.cenarios?.[cenarioId] || null
}
