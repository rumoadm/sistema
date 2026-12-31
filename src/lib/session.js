import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth'
import { Timestamp, deleteField, doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore'
import { createPlan } from '../data/countries'
import { cidadePtById } from '../data/cidades-pt'
import { isMoveDate, pathIdFor } from '../features/action/plan'
import { emptyByOrigin, SELL_CATEGORIES } from '../features/help/extraIncomeData'
import { auth, db } from './firebase'
import { track, visitorId } from './track'

const ORIGIN_IDS = new Set(['salario', 'venda', 'bico', 'outro'])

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
    extraIncome: normalizeExtraIncome(data.extraIncome),
  }
}

function normalizeByOrigin(value) {
  const base = emptyByOrigin()
  if (!value || typeof value !== 'object') return base
  for (const key of Object.keys(base)) {
    const n = Number(value[key])
    base[key] = Number.isFinite(n) && n >= 0 ? Math.round(n) : 0
  }
  return base
}

function numeroNaoNegativo(value) {
  const n = Number(value)
  return Number.isFinite(n) && n >= 0 ? n : 0
}

function normalizeCustos(value) {
  if (!value || typeof value !== 'object') return null
  const meses = Number(value.meses)
  return {
    adultos: Math.max(1, Math.round(numeroNaoNegativo(value.adultos) || 1)),
    filhos: Math.round(numeroNaoNegativo(value.filhos)),
    meses: meses === 1 || meses === 6 ? meses : 3,
    aluguelEur: Math.round(numeroNaoNegativo(value.aluguelEur)),
    contasEur: Math.round(numeroNaoNegativo(value.contasEur)),
    caucaoEur: Math.round(numeroNaoNegativo(value.caucaoEur)),
    vistoEur: Math.round(numeroNaoNegativo(value.vistoEur)),
    passagensBrl: Math.round(numeroNaoNegativo(value.passagensBrl)),
    outrosEur: Math.round(numeroNaoNegativo(value.outrosEur)),
  }
}

function normalizeDeposito(entry, index) {
  if (!entry || typeof entry !== 'object') return null
  const amount = Math.round(Number(entry.amount))
  if (!Number.isFinite(amount) || amount <= 0) return null
  const origin = ORIGIN_IDS.has(entry.origin) ? entry.origin : 'outro'
  const date = /^\d{4}-\d{2}-\d{2}$/.test(entry.date) ? entry.date : ''
  return {
    id: String(entry.id || `dep_${index}`),
    amount,
    currency: entry.currency === 'EUR' ? 'EUR' : 'BRL',
    origin,
    date,
  }
}

function normalizeFinance(value) {
  if (!value || typeof value !== 'object') return null
  const goal = Number(value.goal)
  const saved = Number(value.saved)
  const monthly = Number(value.monthly)
  if (!Number.isFinite(goal) || goal <= 0) return null
  const rate = Number(value.rate)
  const deposits = Array.isArray(value.deposits)
    ? value.deposits.map((entry, index) => normalizeDeposito(entry, index)).filter(Boolean)
    : []
  const savedOk = Number.isFinite(saved) && saved >= 0 ? Math.round(saved) : 0
  const somaDepositos = deposits.reduce((total, item) => total + item.amount, 0)
  const legacy = Number(value.legacySaved)
  return {
    goal: Math.round(goal),
    saved: savedOk,
    monthly: Number.isFinite(monthly) && monthly >= 0 ? Math.round(monthly) : 0,
    byOrigin: normalizeByOrigin(value.byOrigin),
    custos: normalizeCustos(value.custos),
    deposits,
    legacySaved: Number.isFinite(legacy) && legacy >= 0 ? Math.round(legacy) : Math.max(0, savedOk - somaDepositos),
    rate: Number.isFinite(rate) && rate > 0 ? Math.round(rate * 100) / 100 : 0,
    rateDate: typeof value.rateDate === 'string' ? value.rateDate : '',
    goalSource: value.goalSource === 'custos' ? 'custos' : 'legado',
  }
}

function normalizeSoldItem(entry, fallbackId = '') {
  if (!entry || typeof entry !== 'object') return null
  const title = String(entry.title || entry.label || '').trim()
  if (!title) return null
  const amount = Number(entry.amount)
  const reserved = Boolean(entry.reserved)
  const checked = reserved || Boolean(entry.checked)
  return {
    id: String(entry.id || fallbackId || `item_${Math.random().toString(36).slice(2, 9)}`),
    title: title.slice(0, 80),
    checked,
    reserved,
    amount: Number.isFinite(amount) && amount >= 0 ? Math.round(amount) : 0,
  }
}

function normalizeExtraIncome(value) {
  if (!value || typeof value !== 'object') {
    return { hasCar: '', hasMotoBike: '', worksComputer: '', sold: {}, items: [], cuts: {} }
  }
  const sold = {}
  if (value.sold && typeof value.sold === 'object' && !Array.isArray(value.sold)) {
    for (const [id, entry] of Object.entries(value.sold)) {
      if (!entry || typeof entry !== 'object') continue
      const amount = Number(entry.amount)
      sold[id] = {
        checked: Boolean(entry.checked),
        amount: Number.isFinite(amount) && amount >= 0 ? Math.round(amount) : 0,
        title: String(entry.title || '').trim(),
      }
    }
  }
  let items = []
  if (Array.isArray(value.items)) {
    items = value.items.map((entry, index) => normalizeSoldItem(entry, `item_${index}`)).filter(Boolean)
  } else if (Object.keys(sold).length) {
    // legado: categorias marcadas viram itens com o rótulo conhecido
    const legacyLabel = Object.fromEntries(SELL_CATEGORIES.map((row) => [row.id, row.label]))
    items = Object.entries(sold)
      .map(([id, entry]) =>
        normalizeSoldItem(
          {
            id,
            title: entry.title || legacyLabel[id] || id,
            checked: entry.checked,
            amount: entry.amount,
          },
          id,
        ),
      )
      .filter(Boolean)
  }
  const cuts = {}
  if (value.cuts && typeof value.cuts === 'object') {
    for (const [id, on] of Object.entries(value.cuts)) {
      cuts[id] = Boolean(on)
    }
  }
  const yesNo = (v) => (v === 'sim' || v === 'nao' ? v : '')
  return {
    hasCar: yesNo(value.hasCar),
    hasMotoBike: yesNo(value.hasMotoBike),
    worksComputer: yesNo(value.worksComputer),
    sold,
    items,
    cuts,
  }
}

function markJuntarMais(plan, { origin, soldHasAmount } = {}) {
  if (!plan) return plan
  const fromOrigin = origin === 'venda' || origin === 'bico'
  if (!fromOrigin && !soldHasAmount) return plan
  return {
    ...plan,
    actionChecks: {
      ...(plan.actionChecks || {}),
      'juntar-mais': true,
    },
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
          extraIncome: { hasCar: '', hasMotoBike: '', worksComputer: '', sold: {}, cuts: {} },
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

export async function saveIntake(intake, options = {}) {
  if (!auth.currentUser || !current) return { ok: false, error: 'Entre de novo para guardar o plano.' }
  // Rascunho não pode apagar um formulário já concluído do mesmo destino
  // (ex.: pagehide/autosave depois do finish), salvo edição explícita.
  if (
    !options.force &&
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

export async function saveDestinationCities({ cityId = '', backupId = '' } = {}) {
  if (!auth.currentUser || !current) return { ok: false, error: 'Entre de novo para guardar a cidade.' }
  if (!current.plan) return { ok: false, error: 'Monte o plano antes de escolher a cidade.' }
  const primary = cityId ? cidadePtById(cityId) : null
  if (cityId && !primary) return { ok: false, error: 'Escolha uma cidade da lista.' }
  const backup = backupId && backupId !== cityId ? cidadePtById(backupId) : null
  if (backupId && backupId !== cityId && !backup) {
    return { ok: false, error: 'A cidade reserva não é válida.' }
  }
  const previous = current
  const plan = {
    ...current.plan,
    destinationCityId: primary ? primary.id : '',
    destinationCityBackupId: backup ? backup.id : '',
    actionChecks: {
      ...(current.plan.actionChecks || {}),
      ...(primary ? { 'escolher-cidade': true } : {}),
    },
  }
  current = { ...current, plan }
  emit()
  try {
    await updateDoc(userRef(auth.currentUser.uid), { plan })
    return { ok: true }
  } catch (error) {
    current = previous
    emit()
    return { ok: false, error: authMessage(error) }
  }
}

export async function saveFinance({
  goal,
  saved = 0,
  monthly = 0,
  byOrigin,
  depositOrigin,
  depositAmount = 0,
  depositDate,
  depositId,
  undoOrigin,
  undoAmount = 0,
  undoId,
  custos,
  rate,
  rateDate,
  goalSource,
  deposits,
  legacySaved,
} = {}) {
  if (!auth.currentUser || !current) return { ok: false, error: 'Entre de novo para guardar a meta.' }
  const previousFinance = current.finance
  const originBase = normalizeByOrigin(byOrigin || previousFinance?.byOrigin)
  let nextOrigin = { ...originBase }
  const addOrigin = ORIGIN_IDS.has(depositOrigin) ? depositOrigin : null
  const removeOrigin = ORIGIN_IDS.has(undoOrigin) ? undoOrigin : null
  let nextDeposits = Array.isArray(deposits) ? deposits : [...(previousFinance?.deposits || [])]
  if (addOrigin && depositAmount > 0) {
    const amount = Math.round(depositAmount)
    nextOrigin[addOrigin] = (nextOrigin[addOrigin] || 0) + amount
    nextDeposits = [
      ...nextDeposits,
      {
        id: depositId || `dep_${Date.now().toString(36)}`,
        amount,
        currency: 'BRL',
        origin: addOrigin,
        date: /^\d{4}-\d{2}-\d{2}$/.test(depositDate) ? depositDate : new Date().toISOString().slice(0, 10),
      },
    ]
  }
  if (undoId) {
    const alvo = nextDeposits.find((item) => item.id === undoId)
    if (alvo) {
      nextDeposits = nextDeposits.filter((item) => item.id !== undoId)
      nextOrigin[alvo.origin] = Math.max(0, (nextOrigin[alvo.origin] || 0) - alvo.amount)
    }
  } else if (removeOrigin && undoAmount > 0) {
    nextOrigin[removeOrigin] = Math.max(0, (nextOrigin[removeOrigin] || 0) - Math.round(undoAmount))
    const index = [...nextDeposits].reverse().findIndex((item) => item.origin === removeOrigin && item.amount === Math.round(undoAmount))
    if (index >= 0) {
      const real = nextDeposits.length - 1 - index
      nextDeposits = nextDeposits.filter((_, itemIndex) => itemIndex !== real)
    }
  }
  const finance = normalizeFinance({
    goal,
    saved,
    monthly,
    byOrigin: nextOrigin,
    deposits: nextDeposits,
    custos: custos === undefined ? previousFinance?.custos : custos,
    rate: rate === undefined ? previousFinance?.rate : rate,
    rateDate: rateDate === undefined ? previousFinance?.rateDate : rateDate,
    goalSource: goalSource === undefined ? previousFinance?.goalSource : goalSource,
    legacySaved: legacySaved === undefined ? previousFinance?.legacySaved : legacySaved,
  })
  if (!finance) return { ok: false, error: 'Defina uma meta maior que zero.' }
  const previous = current
  let plan = current.plan
    ? {
        ...current.plan,
        actionChecks: {
          ...(current.plan.actionChecks || {}),
          'reserva-meta': true,
          'reserva-saldo': true,
          ...(finance.monthly > 0 ? { 'reserva-mensal': true } : {}),
        },
      }
    : current.plan
  plan = markJuntarMais(plan, { origin: addOrigin })
  current = { ...current, finance, plan }
  emit()
  try {
    const payload = { finance }
    if (plan) payload.plan = plan
    await updateDoc(userRef(auth.currentUser.uid), payload)
    return { ok: true }
  } catch (error) {
    current = previous
    emit()
    return { ok: false, error: authMessage(error) }
  }
}

export async function saveExtraIncome(patch = {}) {
  if (!auth.currentUser || !current) return { ok: false, error: 'Entre de novo para guardar.' }
  const previous = current
  const base = normalizeExtraIncome(current.extraIncome)
  const merged = normalizeExtraIncome({
    ...base,
    ...patch,
    items: Array.isArray(patch.items) ? patch.items : base.items,
    sold: patch.sold ? { ...base.sold, ...patch.sold } : base.sold,
    cuts: patch.cuts ? { ...base.cuts, ...patch.cuts } : base.cuts,
  })
  const soldMarked =
    (merged.items || []).some((item) => item?.checked) ||
    Object.values(merged.sold || {}).some((item) => item?.checked)
  let plan = current.plan
  plan = markJuntarMais(plan, { soldHasAmount: soldMarked })
  current = { ...current, extraIncome: merged, plan }
  emit()
  try {
    const payload = { extraIncome: merged }
    if (plan && plan !== previous.plan) payload.plan = plan
    await updateDoc(userRef(auth.currentUser.uid), payload)
    return { ok: true }
  } catch (error) {
    current = previous
    emit()
    return { ok: false, error: authMessage(error) }
  }
}

/** Atualiza respostas do formulário já concluído sem reabrir o rascunho. */
export async function patchIntakeAnswers(patch = {}) {
  if (!auth.currentUser || !current) return { ok: false, error: 'Entre de novo para guardar.' }
  if (!current.intake || current.intake.status !== 'done') {
    return { ok: false, error: 'Conclua o formulário do plano antes.' }
  }
  if (!patch || typeof patch !== 'object') return { ok: false, error: 'Nada para guardar.' }
  const intake = {
    ...current.intake,
    answers: {
      ...(current.intake.answers || {}),
      ...patch,
    },
    updatedAt: new Date().toISOString(),
  }
  const previous = current
  current = { ...current, intake }
  emit()
  try {
    await updateDoc(userRef(auth.currentUser.uid), { intake })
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
  const sameCountry = current.plan?.countryCode === created.countryCode
  const keptCityId = sameCountry ? current.plan?.destinationCityId || '' : ''
  const keptBackupId = sameCountry ? current.plan?.destinationCityBackupId || '' : ''
  const plan = {
    ...created,
    createdAt: new Date().toISOString(),
    ...(keptCityId
      ? {
          destinationCityId: keptCityId,
          destinationCityBackupId: keptBackupId && keptBackupId !== keptCityId ? keptBackupId : '',
          actionChecks: { 'escolher-cidade': true },
        }
      : {}),
  }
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

export function togglePetCheck(checkId, currentlyDone) {
  return withPlan((plan) => ({
    ...plan,
    petChecks: {
      ...(plan.petChecks || {}),
      [checkId]: !currentlyDone,
    },
  }))
}

export function toggleFlightGuideStep(stepId, currentlyDone) {
  return withPlan((plan) => ({
    ...plan,
    flightGuideChecks: {
      ...(plan.flightGuideChecks || {}),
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

async function gravarQuadro(patch) {
  if (!auth.currentUser || !current?.plan) return { ok: false, error: 'Entre de novo para guardar o quadro.' }
  const previous = current
  current = { ...current, plan: { ...current.plan, board: patch['plan.board'] || current.plan.board } }
  emit()
  try {
    await updateDoc(userRef(auth.currentUser.uid), patch)
    return { ok: true }
  } catch (error) {
    current = previous
    emit()
    return { ok: false, error: authMessage(error) }
  }
}

export async function garantirQuadro(board) {
  if (!auth.currentUser || !current?.plan) return { ok: false, error: 'Entre de novo para guardar o quadro.' }
  if (current.plan.board?.version === 1) return { ok: true }
  return gravarQuadro({ 'plan.board': board })
}

export async function atualizarQuadro(campos) {
  if (!campos || typeof campos !== 'object') return { ok: false, error: 'Nada para guardar.' }
  const patch = {}
  for (const [caminho, valor] of Object.entries(campos)) {
    patch[`plan.board.${caminho}`] = valor === undefined ? deleteField() : valor
  }
  const previous = current
  if (current?.plan?.board) {
    const board = structuredClone(current.plan.board)
    for (const [caminho, valor] of Object.entries(campos)) {
      aplicarCampo(board, caminho, valor)
    }
    current = { ...current, plan: { ...current.plan, board } }
    emit()
  }
  try {
    if (!auth.currentUser) throw new Error('auth')
    await updateDoc(userRef(auth.currentUser.uid), patch)
    return { ok: true }
  } catch (error) {
    current = previous
    emit()
    return { ok: false, error: error?.message === 'auth' ? 'Entre de novo para guardar o quadro.' : authMessage(error) }
  }
}

function aplicarCampo(alvo, caminho, valor) {
  const partes = caminho.split('.')
  let atual = alvo
  for (let i = 0; i < partes.length - 1; i += 1) {
    const chave = partes[i]
    if (!atual[chave] || typeof atual[chave] !== 'object') atual[chave] = {}
    atual = atual[chave]
  }
  const ultima = partes[partes.length - 1]
  if (valor === undefined) delete atual[ultima]
  else atual[ultima] = valor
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
