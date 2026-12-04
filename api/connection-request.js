const connectionTypes = ['Home Connection', 'Corporate Connection', 'Leased Line', 'VPN']
const enquiryTypes = ['New connection', 'Customer support', 'Business connectivity', 'General enquiry']
const plans = [
  'Home 100 Mbps',
  'Home 150 Mbps',
  'Home 200 Mbps',
  'Home 300 Mbps',
  'Home 500 Mbps',
  'Home 1 Gbps',
  'Corporate 200 Mbps',
  'Corporate 300 Mbps',
  'Corporate 500 Mbps',
  'Corporate 1 Gbps',
  'Not sure — please recommend',
]
const durations = ['1 month', '3 months', '6 months', '12 months']

const respond = (res, status, message) => res.status(status).json({ message })

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return respond(res, 405, 'Method not allowed.')
  }

  const botToken = process.env.TELEGRAM_BOT_TOKEN
  const chatId = process.env.TELEGRAM_CHAT_ID
  if (!botToken || !chatId) {
    return respond(res, 503, 'Enquiries are not configured yet. Please try again later.')
  }

  const contentLength = Number(req.headers['content-length'] || 0)
  if (contentLength > 8000) {
    return respond(res, 413, 'Request is too large.')
  }

  let body = req.body
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body)
    } catch {
      return respond(res, 400, 'Invalid request.')
    }
  }

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return respond(res, 400, 'Invalid request.')
  }
  if (typeof body.website === 'string' && body.website.trim()) {
    return respond(res, 400, 'Invalid request.')
  }

  const name = typeof body.name === 'string' ? body.name.trim() : ''
  const mobile = typeof body.mobile === 'string' ? body.mobile.trim() : ''
  const enquiryType = typeof body.enquiryType === 'string' ? body.enquiryType : ''
  const connectionType = typeof body.connectionType === 'string' ? body.connectionType : ''
  const area = typeof body.area === 'string' ? body.area.trim() : ''
  const plan = typeof body.plan === 'string' ? body.plan : ''
  const duration = typeof body.duration === 'string' ? body.duration : ''
  const message = typeof body.message === 'string' ? body.message.trim() : ''

  if (name.length < 2 || name.length > 100) {
    return respond(res, 400, 'Enter a name between 2 and 100 characters.')
  }
  if (mobile.length < 7 || mobile.length > 20 || !/^[0-9+()\s-]+$/.test(mobile)) {
    return respond(res, 400, 'Enter a valid mobile number.')
  }
  if (!enquiryTypes.includes(enquiryType)) {
    return respond(res, 400, 'Select a valid enquiry type.')
  }
  if (enquiryType === 'New connection') {
    if (!connectionTypes.includes(connectionType) || area.length < 2 || area.length > 120) {
      return respond(res, 400, 'Check the connection type and area.')
    }
    if (!plans.includes(plan) || !durations.includes(duration)) {
      return respond(res, 400, 'Select a valid plan and duration.')
    }
    if (plan !== 'Not sure — please recommend') {
      const isHomePlan = plan.startsWith('Home ')
      if (isHomePlan !== (connectionType === 'Home Connection')) {
        return respond(res, 400, 'The selected plan does not match the connection type.')
      }
    }
  } else if (message.length < 5 || message.length > 2000) {
    return respond(res, 400, 'Enter a message between 5 and 2,000 characters.')
  }

  const text = [
    `New ${enquiryType.toLowerCase()} enquiry — Nirija Solutions Private Limited`,
    '',
    `Name: ${name}`,
    `Mobile: ${mobile}`,
    ...(enquiryType === 'New connection'
      ? [
          `Connection type: ${connectionType}`,
          `Area: ${area}`,
          `Preferred plan: ${plan}`,
          `Plan duration: ${duration}`,
        ]
      : [`Message: ${message}`]),
  ].join('\n')

  try {
    const telegramResponse = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text }),
      signal: AbortSignal.timeout(10000),
    })
    const telegramResult = await telegramResponse.json()

    if (!telegramResponse.ok || telegramResult.ok !== true) {
      console.error('Telegram rejected an enquiry.', telegramResult.description || telegramResponse.status)
      return respond(res, 502, 'We could not deliver your enquiry to Telegram. Please try again.')
    }
  } catch (error) {
    console.error('Telegram enquiry delivery failed.', error instanceof Error ? error.message : 'Unknown error')
    return respond(res, 502, 'We could not deliver your enquiry to Telegram. Please try again.')
  }

  return respond(res, 200, 'Thanks! Your enquiry has been sent to our team.')
}
