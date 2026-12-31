import { Timestamp, collection, doc, getDoc, getDocs, limit, orderBy, query, where } from 'firebase/firestore'
import { db } from '../../lib/firebase'

function rows(snap) {
  return snap.docs.map((item) => ({ id: item.id, ...item.data() }))
}

export async function isAdmin(uid) {
  try {
    const snap = await getDoc(doc(db, 'admins', uid))
    return snap.exists()
  } catch {
    return false
  }
}

export async function loadUsers() {
  return rows(await getDocs(collection(db, 'users')))
}

export async function loadBilling() {
  try {
    return rows(await getDocs(collection(db, 'billing')))
  } catch {
    return []
  }
}

export function billingByUser(records) {
  return Object.fromEntries(records.map((item) => [item.id, item]))
}

export async function loadEvents(start, end) {
  const range = query(
    collection(db, 'events'),
    where('at', '>=', Timestamp.fromDate(start)),
    where('at', '<', Timestamp.fromDate(end)),
  )
  return rows(await getDocs(range))
}

export async function loadCoverage() {
  const snap = await getDocs(query(collection(db, 'events'), orderBy('at'), limit(1)))
  return snap.empty ? null : snap.docs[0].data().at?.toMillis() ?? null
}

export async function loadPerson(uid) {
  const [user, events, billing] = await Promise.all([
    getDoc(doc(db, 'users', uid)),
    getDocs(query(collection(db, 'events'), where('uid', '==', uid))),
    getDoc(doc(db, 'billing', uid)).catch(() => null),
  ])
  return {
    user: user.exists() ? { id: user.id, ...user.data() } : null,
    events: rows(events),
    billing: billing?.exists() ? { id: billing.id, ...billing.data() } : null,
  }
}

export function errorText(error) {
  if (error?.code === 'permission-denied') {
    return 'O banco recusou a consulta. Confira se as regras novas do Firestore estão publicadas e se esta conta é administradora.'
  }
  return 'Não foi possível carregar os dados agora. Tente de novo.'
}
