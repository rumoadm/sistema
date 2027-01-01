const { createHmac, timingSafeEqual } = require('node:crypto')
const { initializeApp } = require('firebase-admin/app')
const { getAuth } = require('firebase-admin/auth')
const { getFirestore, FieldValue } = require('firebase-admin/firestore')
const { onCall, onRequest, HttpsError } = require('firebase-functions/v2/https')
const { defineSecret, defineString } = require('firebase-functions/params')
const { setGlobalOptions } = require('firebase-functions/v2')
const { logger } = require('firebase-functions')

setGlobalOptions({ region: 'southamerica-east1' })
initializeApp()

const db = getFirestore()
const mpToken = defineSecret('MP_ACCESS_TOKEN')
const mpWebhookSecret = defineSecret('MP_WEBHOOK_SECRET')
const appUrl = defineString('APP_URL', { default: 'https://rumoadm.github.io/sistema' })

const PRICE = 19.9
const TRIAL_DAYS = 7

function billingRef(uid) {
  return db.collection('billing').doc(uid)
}

function publicStatus(data) {
  const status = data?.status || 'none'
  return {
    status,
    entitled: status === 'authorized',
    amount: PRICE,
    trialDays: TRIAL_DAYS,
    nextPaymentDate: data?.nextPaymentDate || null,
  }
}

function trialInfo(preapproval) {
  const trial = preapproval?.auto_recurring?.free_trial || null
  return {
    hasFreeTrial: Boolean(trial),
    trialFrequency: trial?.frequency ?? null,
    trialFrequencyType: trial?.frequency_type ?? null,
    startDate: preapproval?.auto_recurring?.start_date || null,
    nextPaymentDate: preapproval?.next_payment_date || null,
  }
}

async function mpFetch(path, options = {}) {
  const response = await fetch(`https://api.mercadopago.com${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${mpToken.value()}`,
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  })
  const body = await response.json().catch(() => ({}))
  if (!response.ok) {
    const message = body?.message || body?.error || `Mercado Pago respondeu ${response.status}`
    const error = new Error(message)
    error.status = response.status
    throw error
  }
  return body
}

async function savePreapproval(preapproval) {
  const uid = String(preapproval.external_reference || '')
  if (!uid) {
    logger.warn('billing skip: preapproval sem external_reference', {
      preapprovalId: preapproval.id || null,
      status: preapproval.status || null,
    })
    return null
  }
  const status = preapproval.status || 'pending'
  await billingRef(uid).set(
    {
      uid,
      provider: 'mercadopago',
      preapprovalId: preapproval.id,
      status,
      amount: PRICE,
      currency: 'BRL',
      trialDays: TRIAL_DAYS,
      checkoutUrl: preapproval.init_point || null,
      nextPaymentDate: preapproval.next_payment_date || null,
      payerEmail: preapproval.payer_email || null,
      updatedAt: FieldValue.serverTimestamp(),
    },
    { merge: true },
  )
  logger.info('billing saved', {
    uid,
    preapprovalId: preapproval.id || null,
    status,
  })
  return uid
}

function readDataId(req) {
  const query = req.query || {}
  if (query['data.id']) return { value: String(query['data.id']), source: 'query data.id' }
  if (query.data_id) return { value: String(query.data_id), source: 'query data_id' }
  if (query.data && typeof query.data === 'object' && query.data.id) {
    return { value: String(query.data.id), source: 'query data.id nested' }
  }
  if (req.body?.data?.id) return { value: String(req.body.data.id), source: 'body data.id' }
  return { value: '', source: 'missing' }
}

function signatureCheck(req, secret) {
  const cleanSecret = String(secret || '')
  const trimmedSecret = cleanSecret.trim()
  const header = String(req.get('x-signature') || '')
  const requestId = String(req.get('x-request-id') || '')
  const data = readDataId(req)
  const dataId = /^[a-z0-9]+$/i.test(data.value) ? data.value.toLowerCase() : data.value
  const parts = Object.fromEntries(
    header.split(',').map((part) => {
      const [key, ...rest] = part.trim().split('=')
      return [key, rest.join('=')]
    }),
  )
  let manifest = ''
  if (dataId) manifest += `id:${dataId};`
  if (requestId) manifest += `request-id:${requestId};`
  if (parts.ts) manifest += `ts:${parts.ts};`
  const expected = trimmedSecret ? createHmac('sha256', trimmedSecret).update(manifest).digest('hex') : ''
  const given = String(parts.v1 || '').toLowerCase()
  const ok =
    Boolean(trimmedSecret && parts.ts && given && expected) &&
    given.length === expected.length &&
    timingSafeEqual(Buffer.from(given), Buffer.from(expected))
  return {
    ok,
    method: req.method,
    hasSignature: Boolean(header),
    hasRequestId: Boolean(requestId),
    ts: parts.ts || null,
    dataIdSource: data.source,
    dataId: dataId || null,
    manifest,
    secretLength: trimmedSecret.length,
    secretHadEdgeSpace: cleanSecret !== trimmedSecret,
    v1Prefix: given.slice(0, 6) || null,
    hashPrefix: expected.slice(0, 6) || null,
  }
}

async function existingCheckout(uid, saved) {
  if (!saved?.preapprovalId) return null
  const preapproval = await mpFetch(`/preapproval/${saved.preapprovalId}`)
  await savePreapproval({ ...preapproval, external_reference: uid })
  if (preapproval.status === 'authorized') {
    return { ...publicStatus({ status: preapproval.status, nextPaymentDate: preapproval.next_payment_date }), checkoutUrl: null }
  }
  if (preapproval.status === 'pending' && preapproval.init_point) {
    return { ...publicStatus({ status: 'pending' }), checkoutUrl: preapproval.init_point }
  }
  return null
}

exports.createCheckout = onCall({ secrets: [mpToken], cors: true }, async (request) => {
  if (!request.auth) throw new HttpsError('unauthenticated', 'Entre de novo para assinar.')
  const uid = request.auth.uid
  logger.info('createCheckout start', { uid })
  const user = await getAuth().getUser(uid)
  const email = user.email
  if (!email) throw new HttpsError('failed-precondition', 'A conta precisa de um e-mail para assinar.')

  const current = await billingRef(uid).get()
  const saved = current.exists ? current.data() : null
  if (saved?.preapprovalId) {
    try {
      const reused = await existingCheckout(uid, saved)
      if (reused) {
        logger.info('createCheckout reused', {
          uid,
          status: reused.status,
          entitled: reused.entitled,
          hasCheckoutUrl: Boolean(reused.checkoutUrl),
        })
        return reused
      }
    } catch (error) {
      if (saved.status === 'authorized') {
        throw new HttpsError('unavailable', error.message || 'Não foi possível conferir a assinatura.')
      }
    }
  }

  const base = appUrl.value().replace(/\/$/, '')
  let preapproval
  try {
    preapproval = await mpFetch('/preapproval', {
      method: 'POST',
      body: JSON.stringify({
        reason: 'Rumo mensal',
        external_reference: uid,
        payer_email: email,
        auto_recurring: {
          frequency: 1,
          frequency_type: 'months',
          transaction_amount: PRICE,
          currency_id: 'BRL',
          free_trial: { frequency: TRIAL_DAYS, frequency_type: 'days' },
        },
        back_url: `${base}/plano?assinatura=retorno`,
        status: 'pending',
      }),
    })
  } catch (error) {
    logger.error('createCheckout mp rejected', {
      uid,
      status: error.status || null,
      message: error.message || 'erro',
    })
    throw new HttpsError('unavailable', error.message || 'Não foi possível abrir o Mercado Pago.')
  }

  const trial = trialInfo(preapproval)
  logger.info('createCheckout created', {
    uid,
    preapprovalId: preapproval.id || null,
    status: preapproval.status || null,
    hasInitPoint: Boolean(preapproval.init_point),
    ...trial,
  })
  if (!trial.hasFreeTrial) {
    logger.warn('createCheckout free_trial ausente na resposta', { uid, preapprovalId: preapproval.id || null })
  }

  await savePreapproval({ ...preapproval, external_reference: uid, payer_email: email })
  if (!preapproval.init_point) {
    throw new HttpsError('unavailable', 'O Mercado Pago não devolveu o link de pagamento.')
  }
  return { status: 'pending', entitled: false, checkoutUrl: preapproval.init_point, amount: PRICE, trialDays: TRIAL_DAYS }
})

exports.syncBilling = onCall({ secrets: [mpToken], cors: true }, async (request) => {
  if (!request.auth) throw new HttpsError('unauthenticated', 'Entre de novo para conferir a assinatura.')
  const uid = request.auth.uid
  logger.info('syncBilling start', { uid })
  const snap = await billingRef(uid).get()
  if (!snap.exists || !snap.data().preapprovalId) {
    logger.info('syncBilling empty', { uid })
    return publicStatus(null)
  }
  try {
    const preapproval = await mpFetch(`/preapproval/${snap.data().preapprovalId}`)
    await savePreapproval({ ...preapproval, external_reference: uid })
    logger.info('syncBilling done', {
      uid,
      preapprovalId: preapproval.id || null,
      status: preapproval.status || null,
      ...trialInfo(preapproval),
    })
    return publicStatus({ status: preapproval.status, nextPaymentDate: preapproval.next_payment_date })
  } catch (error) {
    logger.error('syncBilling failed', { uid, status: error.status || null, message: error.message || 'erro' })
    throw new HttpsError('unavailable', error.message || 'Não foi possível conferir a assinatura.')
  }
})

exports.mpWebhook = onRequest({ secrets: [mpToken, mpWebhookSecret], cors: false }, async (req, res) => {
  if (req.method !== 'POST' && req.method !== 'GET') {
    res.status(405).send('Method not allowed')
    return
  }
  const signature = signatureCheck(req, mpWebhookSecret.value())
  logger.info('mpWebhook signature check', {
    method: signature.method,
    hasSignature: signature.hasSignature,
    hasRequestId: signature.hasRequestId,
    ts: signature.ts,
    dataIdSource: signature.dataIdSource,
    dataId: signature.dataId,
    manifest: signature.manifest,
    secretLength: signature.secretLength,
    secretHadEdgeSpace: signature.secretHadEdgeSpace,
    v1Prefix: signature.v1Prefix,
    hashPrefix: signature.hashPrefix,
    ok: signature.ok,
  })
  if (!signature.ok) {
    logger.warn('mpWebhook rejected signature', {
      method: signature.method,
      hasSignature: signature.hasSignature,
      hasRequestId: signature.hasRequestId,
      dataIdSource: signature.dataIdSource,
    })
    res.status(401).send('Invalid signature')
    return
  }

  const topic = String(req.query.type || req.query.topic || req.body?.type || req.body?.topic || '')
  const id = String(req.query['data.id'] || req.query.id || req.body?.data?.id || '')
  logger.info('mpWebhook received', { method: req.method, topic: topic || null, hasId: Boolean(id) })
  if (!id) {
    res.status(200).send('ignored')
    return
  }

  try {
    if (topic.includes('subscription_preapproval') || topic === 'preapproval') {
      const preapproval = await mpFetch(`/preapproval/${id}`)
      await savePreapproval(preapproval)
      logger.info('mpWebhook preapproval synced', {
        topic,
        preapprovalId: preapproval.id || id,
        status: preapproval.status || null,
        hasExternalReference: Boolean(preapproval.external_reference),
      })
    } else if (topic.includes('subscription_authorized_payment') || topic === 'authorized_payment') {
      const invoice = await mpFetch(`/authorized_payments/${id}`)
      if (invoice.preapproval_id) {
        const preapproval = await mpFetch(`/preapproval/${invoice.preapproval_id}`)
        await savePreapproval(preapproval)
        logger.info('mpWebhook authorized_payment synced', {
          topic,
          paymentId: id,
          preapprovalId: invoice.preapproval_id,
          status: preapproval.status || null,
        })
      } else {
        logger.warn('mpWebhook authorized_payment sem preapproval_id', { topic, paymentId: id })
      }
    } else if (topic === 'payment') {
      const payment = await mpFetch(`/v1/payments/${id}`)
      const preapprovalId = payment.metadata?.preapproval_id || payment.point_of_interaction?.transaction_data?.subscription_id
      if (preapprovalId) {
        const preapproval = await mpFetch(`/preapproval/${preapprovalId}`)
        await savePreapproval(preapproval)
        logger.info('mpWebhook payment synced', {
          topic,
          paymentId: id,
          preapprovalId,
          status: preapproval.status || null,
        })
      } else {
        logger.info('mpWebhook payment sem assinatura ligada', { topic, paymentId: id })
      }
    } else {
      logger.info('mpWebhook topic ignored', { topic: topic || null })
    }
    res.status(200).send('ok')
  } catch (error) {
    logger.error('mpWebhook failed', { topic: topic || null, status: error.status || null, message: error.message || 'erro' })
    res.status(500).send('retry')
  }
})

exports.adminUpdateEmail = onCall({ cors: true }, async (request) => {
  if (!request.auth) throw new HttpsError('unauthenticated', 'Entre de novo no painel.')
  const admin = await db.collection('admins').doc(request.auth.uid).get()
  if (!admin.exists) throw new HttpsError('permission-denied', 'Esta conta não pode trocar e-mail.')

  const uid = String(request.data?.uid || '')
  const email = String(request.data?.email || '')
    .trim()
    .toLowerCase()
  if (!uid || !/^\S+@\S+\.\S+$/.test(email)) {
    throw new HttpsError('invalid-argument', 'Confira o e-mail digitado.')
  }

  try {
    await getAuth().updateUser(uid, { email, emailVerified: false })
  } catch (error) {
    if (error?.code === 'auth/email-already-exists') {
      throw new HttpsError('already-exists', 'Este e-mail já tem conta.')
    }
    if (error?.code === 'auth/user-not-found') {
      throw new HttpsError('not-found', 'Esta pessoa não foi encontrada.')
    }
    logger.error('adminUpdateEmail failed', { uid, code: error?.code || null })
    throw new HttpsError('internal', 'Não foi possível trocar o e-mail agora.')
  }

  await db.collection('users').doc(uid).set({ email }, { merge: true })
  logger.info('adminUpdateEmail done', { uid, by: request.auth.uid })
  return { email }
})
