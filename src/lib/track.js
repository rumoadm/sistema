import { addDoc, collection, serverTimestamp } from 'firebase/firestore'
import { auth, db } from './firebase'

const VISITOR_KEY = 'rumo.visitor.v1'
const recent = new Map()
let memo = null

export const pathForm = {
  id: 'caminho',
  version: 'v1',
  questions: [{ id: 'caminho', label: 'Qual caminho combina com a sua vida?' }],
}

export function visitorId() {
  if (memo) return memo
  try {
    memo = localStorage.getItem(VISITOR_KEY)
  } catch {
    memo = null
  }
  if (!memo) {
    memo = crypto.randomUUID().replace(/-/g, '')
    try {
      localStorage.setItem(VISITOR_KEY, memo)
    } catch {
      /* sem armazenamento, o identificador vale só nesta aba */
    }
  }
  return memo
}

export function deviceType() {
  return window.matchMedia?.('(max-width: 800px)').matches ? 'celular' : 'computador'
}

export function track(type, fields = {}) {
  const key = `${type}|${JSON.stringify(fields)}`
  const now = Date.now()
  if (now - (recent.get(key) || 0) < 2000) return
  recent.set(key, now)

  const event = { type, at: serverTimestamp(), visitorId: visitorId(), device: deviceType(), ...fields }
  const uid = auth.currentUser?.uid
  if (uid) event.uid = uid
  addDoc(collection(db, 'events'), event).catch(() => {})
}

export function trackForm(type, country, question) {
  track(type, { country, form: pathForm.id, formVersion: pathForm.version, question })
}
