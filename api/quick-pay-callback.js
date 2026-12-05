import {
  formatAmount,
  getPaytmConfig,
  makeSignedRequest,
  openPaymentState,
  verifySignedResponse,
} from '../lib/paytm.js'

const respond = (res, status, message) => res.status(status).json({ message })

function redirectToResult(res, baseUrl, result, values = {}) {
  const destination = new URL('/quick-pay', baseUrl)
  destination.searchParams.set('quickPay', result)
  for (const [key, value] of Object.entries(values)) {
    if (value) destination.searchParams.set(key, value)
  }
  res.statusCode = 303
  res.setHeader('Location', destination.toString())
  return res.end()
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return respond(res, 405, 'Method not allowed.')
  }

  const stateParam = new URL(req.url, 'https://callback.invalid').searchParams.get('state')
  let config
  let payment
  try {
    config = getPaytmConfig()
    payment = openPaymentState(stateParam, config.merchantKey)
  } catch {
    return respond(res, 400, 'Payment response could not be verified.')
  }

  if (
    typeof payment.orderId !== 'string'
    || typeof payment.amount !== 'string'
    || typeof payment.name !== 'string'
    || typeof payment.mobile !== 'string'
    || typeof payment.baseUrl !== 'string'
    || !/^https:\/\/[a-z0-9.-]+$/i.test(payment.baseUrl)
  ) {
    return respond(res, 400, 'Payment response could not be verified.')
  }

  try {
    const statusBody = { mid: config.mid, orderId: payment.orderId }
    const signedRequest = await makeSignedRequest(statusBody, config.merchantKey)
    const statusResponse = await fetch(`${config.endpoint}/v3/order/status`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(signedRequest),
      signal: AbortSignal.timeout(15000),
    })
    const result = await statusResponse.json()
    const verified = await verifySignedResponse(result, config.merchantKey)
    const transaction = result?.body
    const responseMatchesPayment = statusResponse.ok
      && verified
      && transaction?.mid === config.mid
      && transaction?.orderId === payment.orderId
      && Number.isSafeInteger(Math.round(Number(transaction?.txnAmount) * 100))
      && Math.round(Number(transaction?.txnAmount) * 100) === Math.round(Number(payment.amount) * 100)

    if (!responseMatchesPayment) {
      console.error('Paytm Quick Pay transaction status could not be verified.', statusResponse.status)
      return redirectToResult(res, payment.baseUrl, 'pending')
    }
    if (transaction?.resultInfo?.resultStatus !== 'TXN_SUCCESS') {
      console.error('Paytm Quick Pay transaction was not verified as successful.', transaction?.resultInfo?.resultMsg || statusResponse.status)
      return redirectToResult(
        res,
        payment.baseUrl,
        transaction?.resultInfo?.resultStatus === 'TXN_FAILURE' ? 'failed' : 'pending',
      )
    }
    if (typeof transaction.txnId !== 'string' || !transaction.txnId) {
      console.error('Paytm marked Quick Pay successful without a transaction ID.')
      return redirectToResult(res, payment.baseUrl, 'pending')
    }

    const telegramToken = process.env.TELEGRAM_BOT_TOKEN
    const telegramChatId = process.env.TELEGRAM_CHAT_ID
    if (!telegramToken || !telegramChatId) {
      console.error('Quick Pay succeeded but Telegram notification is not configured.')
      return redirectToResult(res, payment.baseUrl, 'success', {
        txnId: String(transaction.txnId),
        notification: 'failed',
      })
    }

    const telegramText = [
      'Quick Pay successful — Nirija Solutions Private Limited',
      '',
      `Customer: ${payment.name}`,
      `Mobile: ${payment.mobile}`,
      `Amount: ₹${formatAmount(Math.round(Number(transaction.txnAmount) * 100))}`,
      `Paytm Txn ID: ${transaction.txnId}`,
      `Order ID: ${payment.orderId}`,
      `Payment mode: ${transaction.paymentMode || 'Not provided'}`,
      `Date: ${transaction.txnDate || 'Not provided'}`,
    ].join('\n')
    const telegramResponse = await fetch(`https://api.telegram.org/bot${telegramToken}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: telegramChatId, text: telegramText }),
      signal: AbortSignal.timeout(10000),
    })
    const telegramResult = await telegramResponse.json()

    if (!telegramResponse.ok || telegramResult.ok !== true) {
      console.error('Quick Pay succeeded but Telegram notification failed.', telegramResult.description || telegramResponse.status)
      return redirectToResult(res, payment.baseUrl, 'success', {
        txnId: String(transaction.txnId),
        notification: 'failed',
      })
    }

    return redirectToResult(res, payment.baseUrl, 'success', {
      txnId: String(transaction.txnId),
      notification: 'sent',
    })
  } catch (error) {
    console.error('Paytm Quick Pay verification failed.', error instanceof Error ? error.message : 'Unknown error')
    return redirectToResult(res, payment.baseUrl, 'pending')
  }
}
