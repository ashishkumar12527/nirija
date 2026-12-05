import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'node:crypto'
import PaytmChecksum from 'paytmchecksum'

const PAYTM_ENDPOINTS = {
  sandbox: 'https://securegw-stage.paytm.in',
  production: 'https://securegw.paytm.in',
}

export function getPaytmConfig() {
  const mid = process.env.PAYTM_MID
  const merchantKey = process.env.PAYTM_MERCHANT_KEY
  const environment = process.env.PAYTM_ENV || 'sandbox'

  if (!mid || !merchantKey || !Object.hasOwn(PAYTM_ENDPOINTS, environment)) {
    throw new Error('Paytm payment configuration is missing or invalid.')
  }

  return {
    mid,
    merchantKey,
    environment,
    endpoint: PAYTM_ENDPOINTS[environment],
    websiteName: environment === 'sandbox' ? 'WEBSTAGING' : 'DEFAULT',
  }
}

export function getPublicBaseUrl() {
  const configuredHost = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL
  const host = configuredHost?.replace(/^https?:\/\//i, '').split('/')[0]
  if (!host || !/^[a-z0-9.-]+$/i.test(host)) {
    throw new Error('Vercel deployment URL is unavailable.')
  }
  return `https://${host}`
}

function getStateKey(merchantKey) {
  return createHash('sha256').update(`nirija-quick-pay:${merchantKey}`).digest()
}

export function sealPaymentState(payload, merchantKey) {
  const iv = randomBytes(12)
  const cipher = createCipheriv('aes-256-gcm', getStateKey(merchantKey), iv)
  const encrypted = Buffer.concat([cipher.update(JSON.stringify(payload)), cipher.final()])
  const tag = cipher.getAuthTag()
  return [iv, tag, encrypted].map(part => part.toString('base64url')).join('.')
}

export function openPaymentState(state, merchantKey) {
  if (typeof state !== 'string' || state.length > 2000) {
    throw new Error('Invalid payment state.')
  }
  const [ivPart, tagPart, encryptedPart, ...extra] = state.split('.')
  if (!ivPart || !tagPart || !encryptedPart || extra.length) {
    throw new Error('Invalid payment state.')
  }

  const decipher = createDecipheriv(
    'aes-256-gcm',
    getStateKey(merchantKey),
    Buffer.from(ivPart, 'base64url'),
  )
  decipher.setAuthTag(Buffer.from(tagPart, 'base64url'))
  const decrypted = Buffer.concat([
    decipher.update(Buffer.from(encryptedPart, 'base64url')),
    decipher.final(),
  ])
  return JSON.parse(decrypted.toString('utf8'))
}

export function formatAmount(paise) {
  return `${Math.floor(paise / 100)}.${String(paise % 100).padStart(2, '0')}`
}

export function amountToPaise(value) {
  if (typeof value !== 'string' || !/^(?:\d{1,6})(?:\.\d{1,2})?$/.test(value)) {
    return null
  }
  const [rupees, fraction = ''] = value.split('.')
  const paise = Number(rupees) * 100 + Number(fraction.padEnd(2, '0'))
  return Number.isSafeInteger(paise) && paise >= 100 && paise <= 10000000 ? paise : null
}

export async function makeSignedRequest(body, merchantKey) {
  const signature = await PaytmChecksum.generateSignature(JSON.stringify(body), merchantKey)
  return { head: { signature }, body }
}

export async function verifySignedResponse(response, merchantKey) {
  try {
    const signature = response?.head?.signature
    if (typeof signature !== 'string' || !/^[A-Za-z0-9+/]{107}=$/.test(signature) || response?.body === undefined) {
      return false
    }
    return await PaytmChecksum.verifySignature(
      JSON.stringify(response.body),
      merchantKey,
      signature,
    )
  } catch {
    return false
  }
}

export { PaytmChecksum }
