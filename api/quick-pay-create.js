import { randomBytes } from 'node:crypto'
import {
  amountToPaise,
  formatAmount,
  getPaytmConfig,
  getPublicBaseUrl,
  makeSignedRequest,
  sealPaymentState,
  verifySignedResponse,
} from '../lib/paytm.js'

const respond = (res, status, message) => res.status(status).json({ message })

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return respond(res, 405, 'Method not allowed.')
  }
  if (Number(req.headers['content-length'] || 0) > 4000) {
    return respond(res, 413, 'Payment details are too large.')
  }

  let body = req.body
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body)
    } catch {
      return respond(res, 400, 'Invalid payment details.')
    }
  }

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return respond(res, 400, 'Invalid payment details.')
  }
  if (typeof body.website === 'string' && body.website.trim()) {
    return respond(res, 400, 'Invalid payment details.')
  }

  const name = typeof body.name === 'string' ? body.name.trim() : ''
  const mobile = typeof body.mobile === 'string' ? body.mobile.trim() : ''
  const paise = amountToPaise(body.amount)

  if (name.length < 2 || name.length > 100) {
    return respond(res, 400, 'Enter a name between 2 and 100 characters.')
  }
  if (!/^[6-9]\d{9}$/.test(mobile)) {
    return respond(res, 400, 'Enter a valid 10-digit Indian mobile number.')
  }
  if (paise === null) {
    return respond(res, 400, 'Enter an amount from ₹1 to ₹1,00,000, with up to 2 decimal places.')
  }

  try {
    const config = getPaytmConfig()
    const baseUrl = getPublicBaseUrl()
    const orderId = `NIR${randomBytes(12).toString('hex')}`
    const amount = formatAmount(paise)
    const state = sealPaymentState({ orderId, name, mobile, amount, baseUrl }, config.merchantKey)
    const callbackUrl = new URL('/api/quick-pay-callback', baseUrl)
    callbackUrl.searchParams.set('state', state)
    const requestBody = {
      requestType: 'Payment',
      mid: config.mid,
      websiteName: config.websiteName,
      orderId,
      callbackUrl: callbackUrl.toString(),
      txnAmount: { value: amount, currency: 'INR' },
      userInfo: {
        custId: `NIR${randomBytes(8).toString('hex')}`,
        mobile,
        firstName: name.slice(0, 50),
      },
    }
    const signedRequest = await makeSignedRequest(requestBody, config.merchantKey)
    signedRequest.head.channelId = 'WEB'
    const paytmResponse = await fetch(
      `${config.endpoint}/theia/api/v1/initiateTransaction?mid=${encodeURIComponent(config.mid)}&orderId=${encodeURIComponent(orderId)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(signedRequest),
        signal: AbortSignal.timeout(15000),
      },
    )
    const result = await paytmResponse.json()
    const txnToken = result?.body?.txnToken

    const verified = await verifySignedResponse(result, config.merchantKey)
    if (!paytmResponse.ok || !verified || !txnToken || result?.body?.resultInfo?.resultStatus !== 'S') {
      const resultInfo = result?.body?.resultInfo
      console.error('Paytm could not initiate a Quick Pay transaction.', {
        httpStatus: paytmResponse.status,
        resultCode: resultInfo?.resultCode || null,
        resultStatus: resultInfo?.resultStatus || null,
        resultMessage: resultInfo?.resultMsg || null,
        signatureVerified: verified,
        transactionTokenPresent: Boolean(txnToken),
      })
      return respond(res, 502, 'Paytm could not start the payment. Please try again or contact support.')
    }

    return res.status(200).json({
      orderId,
      txnToken,
      amount,
      mid: config.mid,
      checkoutScriptUrl: `${config.endpoint}/merchantpgpui/checkoutjs/merchants/${encodeURIComponent(config.mid)}.js`,
    })
  } catch (error) {
    console.error('Quick Pay setup failed.', error instanceof Error ? error.message : 'Unknown error')
    return respond(res, 503, 'Quick Pay is not configured yet. Please contact support.')
  }
}
