import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth'
import { Timestamp, doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore'
import { createPlan } from '../data/countries'
import { isMoveDate, pathIdFor } from '../features/action/plan'
import { auth, db } from './firebase'
import { track, visitorId } from './track'

const listeners = new Set()
let current = null
let ready = false

function emit() {
  listeners.forEach((listener) => listener(current))
}

function userRef(uid) {
  return doc(db, 'users', uid)
}

function authMessage(error) {
  const code = error?.code || ''
  if (code === 'auth/email-already-in-use') return 'Este e-mail já tem conta. Entre com ele.'
  if (code === 'auth/invalid-email') return 'Confira o e-mail digitado.'
  if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
    return 'E-mail ou senha incorretos.'
  }
  if (code === 'auth/too-many-requests') return 'Muitas tentativas. Espere um pouco e tente de novo.'
  if (code === 'auth/network-request-failed') return 'Sem conexão. Tente de novo.'
  if (code === 'auth/weak-password') return 'A senha precisa ter pelo menos 8 caracteres.'
  if (code === 'auth/invalid-api-key' || code === 'auth/api-key-not-valid.-please-pass-a-valid-api-key.') {
    return 'A chave do Firebase não foi aceita. Copie o firebaseConfig de novo.'
  }
  if (code === 'permission-denied') return 'O banco ainda está fechado. Publique as regras do Firestore e tente de novo.'
  return 'Não foi possível concluir agora. Tente de novo.'
}

async function toPublic(firebaseUser) {
  if (!firebaseUser) return null
  const snap = await getDoc(userRef(firebaseUser.uid))
  const data = snap.exists() ? snap.data() : {}
  if (snap.exists()) fillMissing(firebaseUser, data)
  return {
    id: firebaseUser.uid,
    name: data.name || '',
    firstName: data.firstName || '',
    lastName: data.lastName || '',
    phone: data.phone || '',
    email: firebaseUser.email || '',
    emailVerified: firebaseUser.emailVerified,
    plan: data.plan || null,
    intake: data.intake || null,
    finance: normalizeFinance(data.finance),
  }
}

function normalizeFinance(value) {
  if (!value || typeof value !== 'object') return null
  const goal = Number(value.goal)
  const saved = Number(value.saved)
  const monthly = Number(value.monthly)
  if (!Number.isFinite(goal) || goal <= 0) return null
  return {
    goal: Math.round(goal),
    saved: Number.isFinite(saved) && saved >= 0 ? Math.round(saved) : 0,
    monthly: Number.isFinite(monthly) && monthly >= 0 ? Math.round(monthly) : 0,
  }
}

function fillMissing(firebaseUser, data) {
  const missing = {}
  const created = firebaseUser.metadata?.creationTime
  if (!data.createdAt && created) missing.createdAt = Timestamp.fromDate(new Date(created))
  if (!data.visitorId) missing.visitorId = visitorId()
  if (Object.keys(missing).length) updateDoc(userRef(firebaseUser.uid), missing).catch(() => {})
}

onAuthStateChanged(auth, async (firebaseUser) => {
  try {
    current = await toPublic(firebaseUser)
  } catch {
    current = firebaseUser
      ? {
          id: firebaseUser.uid,
          name: '',
          firstName: '',
          lastName: '',
          phone: '',
          email: firebaseUser.email || '',
          emailVerified: firebaseUser.emailVerified,
          plan: null,
          intake: null,
          finance: null,
        }
      : null
  }
  ready = true
  emit()
})

export function subscribe(listener) {
  listeners.add(listener)
  if (ready) listener(current)
  return () => listeners.delete(listener)
}

export function getCurrentUser() {
  return current
}

export function sessionReady() {
  return ready
}

function validAccount({ firstName, lastName, phone, email, password }) {
  const cleanFirst = String(firstName || '').trim()
  const cleanLast = String(lastName || '').trim()
  const digits = String(phone || '').replace(/\D/g, '')
  const cleanEmail = String(email || '').trim().toLowerCase()
  if (cleanFirst.length < 2) return { ok: false, error: 'Escreva seu nome.' }
  if (cleanLast.length < 2) return { ok: false, error: 'Escreva seu sobrenome.' }
  if (digits.length < 10 || digits.length > 11) return { ok: false, error: 'Confira o telefone com DDD.' }
  if (!/^\S+@\S+\.\S+$/.test(cleanEmail)) return { ok: false, error: 'Confira o e-mail digitado.' }
  if (String(password || '').length < 8) return { ok: false, error: 'A senha precisa ter pelo menos 8 caracteres.' }
  return { ok: true, cleanFirst, cleanLast, digits, cleanEmail }
}

export async function signup({ firstName, lastName, phone, email, password }) {
  const check = validAccount({ firstName, lastName, phone, email, password })
  if (!check.ok) return check

  try {
    const credential = await createUserWithEmailAndPassword(auth, check.cleanEmail, password)
    const profile = {
      firstName: check.cleanFirst,
      lastName: check.cleanLast,
      name: `${check.cleanFirst} ${check.cleanLast}`,
      phone: check.digits,
      email: check.cleanEmail,
      plan: null,
    }
    try {
      await setDoc(userRef(credential.user.uid), { ...profile, createdAt: serverTimestamp(), visitorId: visitorId() })
    } catch (error) {
      await credential.user.delete().catch(() => {})
      throw error
    }
    track('signup')
    current = { id: credential.user.uid, ...profile, emailVerified: credential.user.emailVerified }
    emit()
    return { ok: true }
  } catch (error) {
    return { ok: false, error: authMessage(error) }
  }
}

export async function login({ email, password }) {
  const cleanEmail = String(email || '').trim().toLowerCase()
  if (!cleanEmail || !password) return { ok: false, error: 'Escreva o e-mail e a senha.' }
  try {
    await signInWithEmailAndPassword(auth, cleanEmail, password)
    return { ok: true }
  } catch (error) {
    return { ok: false, error: authMessage(error) }
  }
}

export async function logout() {
  await signOut(auth)
}

export async function requestPasswordReset(email) {
  const cleanEmail = String(email || '').trim().toLowerCase()
  if (!/^\S+@\S+\.\S+$/.test(cleanEmail)) return { ok: false, error: 'Confira o e-mail digitado.' }
  try {
    await sendPasswordResetEmail(auth, cleanEmail)
    return { ok: true }
  } catch (error) {
    if (error?.code === 'auth/user-not-found') return { ok: true }
    return { ok: false, error: authMessage(error) }
  }
}

async function withPlan(change) {
  if (!auth.currentUser || !current?.plan) return
  const plan = change(current.plan)
  current = { ...current, plan }
  emit()
  try {
    await updateDoc(userRef(auth.currentUser.uid), { plan })
  } catch (error) {
    current = await toPublic(auth.currentUser)
    emit()
    return authMessage(error)
  }
}

export async function saveIntake(intake) {
  if (!auth.currentUser || !current) return { ok: false, error: 'Entre de novo para guardar o plano.' }
  // Rascunho não pode apagar um formulário já concluído do mesmo destino
  // (ex.: pagehide/autosave depois do finish).
  if (
    intake?.status === 'draft' &&
    current.intake?.status === 'done' &&
    (!intake.countryCode || intake.countryCode === current.intake.countryCode)
  ) {
    return { ok: true }
  }
  try {
    await updateDoc(userRef(auth.currentUser.uid), { intake })
    current = { ...current, intake }
    emit()
    return { ok: true }
  } catch (error) {
    return { ok: false, error: authMessage(error) }
  }
}

export async function saveFinance({ goal, saved = 0, monthly = 0 }) {
  if (!auth.currentUser || !current) return { ok: false, error: 'Entre de novo para guardar a meta.' }
  const finance = normalizeFinance({ goal, saved, monthly })
  if (!finance) return { ok: false, error: 'Defina uma meta maior que zero.' }
  const previous = current
  current = { ...current, finance }
  emit()
  try {
    await updateDoc(userRef(auth.currentUser.uid), { finance })
    return { ok: true }
  } catch (error) {
    current = previous
    emit()
    return { ok: false, error: authMessage(error) }
  }
}

export async function saveFlightDate(moveDate) {
  if (!auth.currentUser || !current) return { ok: false, error: 'Entre de novo para guardar a data.' }
  if (!current.intake || current.intake.status !== 'done') {
    return { ok: false, error: 'Conclua o formulário do plano antes de informar a passagem.' }
  }
  if (!isMoveDate(moveDate, new Date())) {
    return { ok: false, error: 'Escolha uma data de hoje até 10 anos.' }
  }
  const intake = {
    ...current.intake,
    answers: {
      ...(current.intake.answers || {}),
      ticket: 'sim',
      when: 'data',
      moveDate,
    },
    updatedAt: new Date().toISOString(),
  }
  const plan = current.plan
    ? {
        ...current.plan,
        actionChecks: {
          ...(current.plan.actionChecks || {}),
          passagem: true,
        },
      }
    : current.plan
  const previous = current
  current = { ...current, intake, plan }
  emit()
  try {
    const payload = { intake }
    if (plan) payload.plan = plan
    await updateDoc(userRef(auth.currentUser.uid), payload)
    return { ok: true }
  } catch (error) {
    current = previous
    emit()
    return { ok: false, error: authMessage(error) }
  }
}

export async function choosePath(countryCode, pathId) {
  if (!auth.currentUser || !current) return { ok: false, error: 'Entre de novo para salvar o caminho.' }
  const created = createPlan(countryCode, pathId)
  if (!created) return { ok: false, error: 'Esse caminho ainda não está disponível.' }
  const plan = { ...created, createdAt: new Date().toISOString() }
  const previous = current
  current = { ...current, plan }
  emit()
  try {
    await updateDoc(userRef(auth.currentUser.uid), { plan })
    track('plan_created', { country: plan.countryCode })
    return { ok: true }
  } catch (error) {
    current = previous
    emit()
    return { ok: false, error: authMessage(error) }
  }
}

export async function startActionPlan(countryCode, answers = {}) {
  if (!auth.currentUser || !current) return { ok: false, error: 'Entre de novo para salvar o plano.' }
  const pathId = pathIdFor(answers)
  const created = createPlan(countryCode, pathId)
  if (!created) return { ok: false, error: 'Esse destino ainda não está disponível.' }
  const same =
    current.plan?.countryCode === created.countryCode && current.plan?.pathId === created.pathId
  if (same) return { ok: true }
  const plan = { ...created, createdAt: new Date().toISOString() }
  const previous = current
  current = { ...current, plan }
  emit()
  try {
    await updateDoc(userRef(auth.currentUser.uid), { plan })
    track('plan_created', { country: plan.countryCode })
    return { ok: true }
  } catch (error) {
    current = previous
    emit()
    return { ok: false, error: authMessage(error) }
  }
}

export function toggleTask(taskId) {
  return withPlan((plan) => ({
    ...plan,
    tasks: plan.tasks.map((task) => (task.id === taskId ? { ...task, done: !task.done } : task)),
  }))
}

export function cycleDocument(documentId) {
  const order = ['pendente', 'andamento', 'pronto']
  return withPlan((plan) => ({
    ...plan,
    documents: plan.documents.map((document) => {
      if (document.id !== documentId) return document
      const index = Math.max(0, order.indexOf(document.status))
      return { ...document, status: order[(index + 1) % order.length] }
    }),
  }))
}

export function toggleActionStep(stepId, currentlyDone) {
  return withPlan((plan) => ({
    ...plan,
    actionChecks: {
      ...(plan.actionChecks || {}),
      [stepId]: !currentlyDone,
    },
  }))
}

function customId(prefix) {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`
}

export function addCustomCheck({ title, stageId = 'geral' }) {
  const text = String(title || '').trim()
  if (!text) return Promise.resolve()
  return withPlan((plan) => ({
    ...plan,
    customChecks: [
      ...(plan.customChecks || []),
      {
        id: customId('custom'),
        title: text.slice(0, 120),
        stageId: stageId || 'geral',
        done: false,
        createdAt: new Date().toISOString(),
      },
    ],
  }))
}

export function toggleCustomCheck(checkId, currentlyDone) {
  return withPlan((plan) => ({
    ...plan,
    customChecks: (plan.customChecks || []).map((item) =>
      item.id === checkId ? { ...item, done: !currentlyDone } : item,
    ),
  }))
}

export function removeCustomCheck(checkId) {
  return withPlan((plan) => ({
    ...plan,
    customChecks: (plan.customChecks || []).filter((item) => item.id !== checkId),
  }))
}

export async function addCustomCategory(title) {
  const text = String(title || '').trim()
  if (!text) return null
  const id = customId('cat')
  await withPlan((plan) => ({
    ...plan,
    customCategories: [
      ...(plan.customCategories || []),
      {
        id,
        title: text.slice(0, 60),
        createdAt: new Date().toISOString(),
      },
    ],
  }))
  return id
}

export function removeCustomCategory(categoryId) {
  return withPlan((plan) => ({
    ...plan,
    customCategories: (plan.customCategories || []).filter((item) => item.id !== categoryId),
    customChecks: (plan.customChecks || []).filter((item) => item.stageId !== categoryId),
  }))
}

export function cycleActionDocument(documentId, currentStatus = 'pendente') {
  const order = ['pendente', 'andamento', 'pronto']
  return withPlan((plan) => {
    const docs = { ...(plan.actionDocs || {}) }
    const current = docs[documentId] || currentStatus
    const index = Math.max(0, order.indexOf(current))
    docs[documentId] = order[(index + 1) % order.length]
    return { ...plan, actionDocs: docs }
  })
}

export function planStats(plan, path) {
  if (!path) {
    return {
      tasks: [],
      documents: [],
      progress: 0,
      next: null,
      documentsReady: false,
      tasksReady: false,
    }
  }
  const tasks = path.tasks.map((task) => ({
    ...task,
    done: plan.tasks.find((item) => item.id === task.id)?.done ?? false,
  }))
  const documents = path.documents.map((document) => ({
    ...document,
    status: plan.documents.find((item) => item.id === document.id)?.status ?? 'pendente',
  }))
  const total = tasks.length + documents.length
  const done =
    tasks.filter((task) => task.done).length +
    documents.filter((document) => document.status === 'pronto').length
  return {
    tasks,
    documents,
    progress: total ? Math.round((done / total) * 100) : 0,
    next: tasks.find((task) => !task.done) || null,
    documentsReady: documents.length > 0 && documents.every((document) => document.status === 'pronto'),
    tasksReady: tasks.length > 0 && tasks.every((task) => task.done),
  }
}
