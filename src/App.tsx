import { useEffect, useState } from 'react'
import './App.css'

type PaytmCheckoutConfig = {
  root: string
  flow: 'DEFAULT'
  data: { orderId: string; token: string; tokenType: 'TXN_TOKEN'; amount: string }
  merchant: { redirect: boolean }
  handler: {
    transactionStatusCallback: (status: unknown) => void
    notifyMerchant: (eventName: string, data: unknown) => void
  }
}

declare global {
  interface Window {
    Paytm?: {
      CheckoutJS: {
        init: (config: PaytmCheckoutConfig) => Promise<void>
        invoke: () => void
      }
    }
  }
}

type QuickPayResponse = {
  orderId: string
  txnToken: string
  amount: string
  mid: string
  checkoutScriptUrl: string
}

const loadPaytmCheckout = (src: string) => new Promise<void>((resolve, reject) => {
  if (window.Paytm?.CheckoutJS) {
    resolve()
    return
  }
  const script = document.createElement('script')
  script.src = src
  script.async = true
  script.crossOrigin = 'anonymous'
  script.onload = () => resolve()
  script.onerror = () => reject(new Error('Paytm checkout could not be loaded.'))
  document.head.appendChild(script)
})

const plans = [
  { name: 'Home 100 Mbps', category: 'Home', speed: '100 Mbps', price: '599', idealFor: 'Everyday browsing, video calls, and HD streaming.', voipInfo: 'Included with a 1-year plan; extra charge on monthly plans.', features: ['Unlimited data', '5 GHz dual-band Wi-Fi router', 'Free installation*', '24/7 support'] },
  { name: 'Home 150 Mbps', category: 'Home', speed: '150 Mbps', price: null, idealFor: 'Work from home, online classes, and smooth streaming.', voipInfo: 'Included with a 1-year plan; extra charge on monthly plans.', features: ['Unlimited data', '5 GHz dual-band Wi-Fi router', 'Free installation*', 'Local support'] },
  { name: 'Home 200 Mbps', category: 'Home', speed: '200 Mbps', price: '799', idealFor: 'Work from home, online classes, and multi-device streaming.', voipInfo: 'VoIP service included.', features: ['Unlimited data', '5 GHz dual-band Wi-Fi router', 'Free installation*', 'Priority support'], popular: true },
  { name: 'Home 300 Mbps', category: 'Home', speed: '300 Mbps', price: null, idealFor: '4K streaming, large downloads, and multiple connected devices.', voipInfo: 'Included with a 1-year plan; extra charge on monthly plans.', features: ['Unlimited data', '5 GHz dual-band Wi-Fi router', 'Free installation*', 'Priority support'] },
  { name: 'Home 500 Mbps', category: 'Home', speed: '500 Mbps', price: null, idealFor: 'High-bandwidth streaming, gaming, and many connected devices.', voipInfo: 'Included with a 1-year plan; extra charge on monthly plans.', features: ['Unlimited data', '5 GHz dual-band Wi-Fi router', 'Free installation*', 'Priority support'] },
  { name: 'Home 1 Gbps', category: 'Home', speed: '1 Gbps', price: null, idealFor: 'Ultra-fast downloads, 4K streaming, and busy smart homes.', voipInfo: 'Included with a 1-year plan; extra charge on monthly plans.', features: ['Unlimited data', '5 GHz dual-band Wi-Fi router', 'Free installation*', 'Priority support'] },
  { name: 'Corporate 200 Mbps', category: 'Corporate', speed: '200 Mbps', price: null, idealFor: 'Business connectivity for teams that need dependable internet.', voipInfo: 'Optional; service and pricing confirmed with your quote.', features: ['Business connectivity option', 'Bandwidth tailored to requirements', 'Quote-based pricing', 'Availability confirmed by our team'] },
  { name: 'Corporate 300 Mbps', category: 'Corporate', speed: '300 Mbps', price: null, idealFor: 'Business connectivity for growing teams and busy workplaces.', voipInfo: 'Optional; service and pricing confirmed with your quote.', features: ['Business connectivity option', 'Bandwidth tailored to requirements', 'Quote-based pricing', 'Availability confirmed by our team'] },
  { name: 'Corporate 500 Mbps', category: 'Corporate', speed: '500 Mbps', price: null, idealFor: 'Higher-bandwidth business use across multiple teams.', voipInfo: 'Optional; service and pricing confirmed with your quote.', features: ['Business connectivity option', 'Bandwidth tailored to requirements', 'Quote-based pricing', 'Availability confirmed by our team'] },
  { name: 'Corporate 1 Gbps', category: 'Corporate', speed: '1 Gbps', price: null, idealFor: 'Maximum-speed connectivity for data-intensive business operations.', voipInfo: 'Optional; service and pricing confirmed with your quote.', features: ['Business connectivity option', 'Bandwidth tailored to requirements', 'Quote-based pricing', 'Availability confirmed by our team'] },
]

const selectablePlans = [
  { name: 'Home 100 Mbps', category: 'Home' },
  { name: 'Home 150 Mbps', category: 'Home' },
  { name: 'Home 200 Mbps', category: 'Home' },
  { name: 'Home 300 Mbps', category: 'Home' },
  { name: 'Home 500 Mbps', category: 'Home' },
  { name: 'Home 1 Gbps', category: 'Home' },
  { name: 'Corporate 200 Mbps', category: 'Corporate' },
  { name: 'Corporate 300 Mbps', category: 'Corporate' },
  { name: 'Corporate 500 Mbps', category: 'Corporate' },
  { name: 'Corporate 1 Gbps', category: 'Corporate' },
]

const subscriptionTerms = ['1 month', '3 months', '6 months', '12 months']

const privacySections = [
  { title: 'Who is responsible for your information', body: 'Nirija Solutions Private Limited is responsible for personal information submitted through this website and our connection enquiry channels.' },
  { title: 'Information you provide', body: 'When you prepare a connection request, you may provide your name, phone number, locality, connection type, chosen plan, and subscription term. Please share only information needed to respond to your enquiry.' },
  { title: 'How we use it', body: 'We use enquiry details to check service availability, respond to requests, prepare service recommendations, and provide customer support. We use information for marketing only where you have separately agreed or where applicable law permits.' },
  { title: 'Website enquiries and Telegram', body: 'When you submit a connection, support, business, or general enquiry through this website, the details you provide are sent to Nirija Solutions Private Limited through our Telegram bot so our team can respond. Telegram may process this information under its own privacy terms. Do not include information that is not needed to handle your enquiry.' },
  { title: 'Payments and service providers', body: 'Quick Pay transactions are processed by Paytm Payment Gateway. Payment details are handled by Paytm under its own privacy and security terms; this website does not collect or store card, UPI PIN, or banking credentials. We receive transaction status and reference details to confirm payment and notify our team through Telegram. The website also uses hosting, maps, and an internet speed test, whose providers may process technical information under their own privacy notices.' },
  { title: 'Technical information and cookies', body: 'Our hosting provider may process basic technical logs needed to operate and protect the website. We do not use this website to request sensitive identity documents. If documents are needed for service activation, our team will explain how to submit them through an appropriate channel.' },
  { title: 'Retention and protection', body: 'We keep enquiry information only for as long as reasonably needed to respond, provide services, meet legal obligations, and resolve disputes. We use reasonable safeguards, but no internet transmission or storage method can be guaranteed completely secure.' },
  { title: 'Your choices and requests', body: 'You may contact us to request access, correction, deletion, or withdrawal of consent where those rights apply. Some information may need to be retained to meet legal or service obligations.' },
  { title: 'Children', body: 'This website is intended for adults arranging internet service. A parent or lawful guardian should make enquiries on behalf of a child where required by applicable law.' },
  { title: 'Contact and updates', body: 'For privacy questions or requests, email noc@nirija.com. We may update this notice when our practices or applicable requirements change; the current version will be posted here.' },
]

const termsSections = [
  { title: '1. Service requests and activation', body: 'A request submitted through this website is an enquiry, not confirmation that service is available or active. Activation depends on coverage, technical feasibility, verification, and completion of the service order and any documents required by law.' },
  { title: '2. Subscriber use', body: 'Use the service for lawful purposes and keep account credentials and equipment secure. You may not resell, redistribute, or misuse the service in a way that violates law, a service order, or network requirements.' },
  { title: '3. Plans, terms, and charges', body: 'Plan speeds, availability, and charges are confirmed in the service order. Quick Pay accepts customer-entered payments from ₹1 to ₹1,00,000 through Paytm Payment Gateway; confirm the amount due with our team before paying. Taxes and other applicable charges may be additional. Prices for corporate services and subscription terms are confirmed by our team before activation.' },
  { title: '4. Network availability', body: 'Service performance can vary with location, equipment, network load, and other conditions. Maintenance, technical faults, power or access issues, and regulatory directions may temporarily interrupt service.' },
  { title: '5. Billing and suspension', body: 'Charges are payable according to the agreed service order. Where permitted by law, service may be restricted or suspended for overdue payment, unlawful use, material breach, or a requirement from a competent authority. Reconnection may require the issue to be resolved and applicable charges to be settled.' },
  { title: '6. Equipment and installation', body: 'The service order will identify any equipment supplied by Nirija Solutions Private Limited and the applicable installation conditions. Please take reasonable care of supplied equipment and return company-owned equipment when service ends; any charges will be handled as stated in the service order and applicable law.' },
  { title: '7. Cancellation and refunds', body: 'Cancellation, equipment recovery, and any eligible refund will follow the service order and applicable law. Any deductions, required documents, and processing timelines will be communicated for the specific service.' },
  { title: '8. Customer responsibilities', body: 'You are responsible for activity carried out through your connection and for providing accurate information. Nothing in these terms removes rights or protections that cannot be excluded under applicable law.' },
  { title: '9. Support and complaints', body: 'For service, billing, or technical assistance, contact noc@nirija.com. We aim to address complaints promptly, with same-day resolution as our stated service target; complex issues may require additional time.' },
  { title: '10. Changes and legal review', body: 'These terms may be updated to reflect service or legal changes. Indian law applies, subject to applicable consumer protections. The appropriate court venue and final commercial terms must be confirmed by Nirija Solutions Private Limited before these terms are treated as final.' },
]

const services = [
  { name: 'Leased Line Available', description: 'Dedicated connectivity options for teams that need dependable business access.', image: '/images/leased-line.svg', imageAlt: 'Fiber light travelling through a high-speed network cable' },
  { name: 'Home Connection', description: 'Everyday broadband for streaming, remote work, and staying connected.', image: '/images/home-wifi.svg', imageAlt: 'Wi-Fi router connecting devices at home' },
  { name: 'Corporate Connection', description: 'Business internet options with local support and plans tailored to your needs.', image: '/images/corporate-network.svg', imageAlt: 'Office building connected to a business network' },
  { name: 'VoIP Service', description: 'Internet-based calling included with 200 Mbps or 1-year plans; otherwise available for an extra charge.', image: '/images/voip-calling.svg', imageAlt: 'Phone handset with sound waves representing VoIP calling' },
  { name: 'VPN', description: 'Secure connectivity options for teams and distributed workplaces.', image: '/images/secure-vpn.svg', imageAlt: 'Shield representing a secure VPN connection' },
]

const connectionTypes = ['Home Connection', 'Corporate Connection', 'Leased Line', 'VPN']
const enquiryTypes = ['New connection', 'Customer support', 'Business connectivity', 'General enquiry']

type EnquiryStatus = { type: 'submitting' | 'success' | 'error'; message: string }

const sendEnquiry = async (payload: Record<string, string>) => {
  try {
    const response = await fetch('/api/connection-request', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
    const result: unknown = await response.json().catch(() => null)
    const message = result && typeof result === 'object' && 'message' in result && typeof result.message === 'string'
      ? result.message
      : 'Could not send your enquiry. Please try again.'
    return { ok: response.ok, message }
  } catch {
    return { ok: false, message: 'Could not send your enquiry. Please check your connection and try again.' }
  }
}

const coverageAreas = [
  { name: 'Sadar Bazaar', pinCode: '110006' },
  { name: 'Ramakrishna Ashram Marg', pinCode: '110001' },
  { name: 'Aram Bagh', pinCode: '110055' },
  { name: 'Paharganj', pinCode: '110055' },
  { name: 'Gurudwara Bangla Sahib', pinCode: '110001' },
  { name: 'East of Kailash', pinCode: '110065' },
  { name: 'Amar Colony - Phase 1', pinCode: '110024' },
  { name: 'Amar Colony - Phase 2', pinCode: '110024' },
  { name: 'Malviya Nagar', pinCode: '110017' },
  { name: 'Ram Manohar Lohia Hospital (RML)', pinCode: '110001' },
]

const Icon = ({ name }: { name: 'wifi' | 'phone' | 'check' | 'bolt' | 'shield' | 'headset' | 'pin' | 'menu' | 'arrow' }) => {
  const paths = {
    wifi: <><path d="M5 12.55a11 11 0 0 1 14.08 0" /><path d="M8.53 16.11a6 6 0 0 1 6.95 0" /><path d="M12 20h.01" /></>,
    phone: <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.9.33 1.78.62 2.63a2 2 0 0 1-.45 2.11L8 9.73a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.85.29 1.73.5 2.63.62A2 2 0 0 1 22 16.92z" />,
    check: <path d="m5 12 4 4L19 6" />,
    bolt: <path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z" />,
    shield: <path d="M20 13c0 5-3.5 7.5-8 9-4.5-1.5-8-4-8-9V5l8-3 8 3v8z" />,
    headset: <><path d="M3 14v-2a9 9 0 0 1 18 0v2" /><path d="M21 14v4a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-2a2 2 0 0 1 2-2h3zM3 14v4a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-2a2 2 0 0 0-2-2H3z" /></>,
    pin: <><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0z" /><circle cx="12" cy="10" r="2.5" /></>,
    menu: <><path d="M4 6h16M4 12h16M4 18h16" /></>,
    arrow: <path d="M5 12h14m-6-6 6 6-6 6" />,
  }
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>
}

function QuickPayPage({
  onSubmit,
  status,
}: {
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void
  status: EnquiryStatus | null
}) {
  return (
    <section className="quick-pay-page section">
      <div className="container">
        <div className="quick-pay-page-heading">
          <span className="kicker">Payments &amp; account access</span>
          <h1>Quick Pay &amp; Customer Login</h1>
          <p>Make a secure payment or sign in to manage your Nirija account.</p>
        </div>
        <div className="quick-pay-page-grid">
          <article className="quick-pay-panel">
            <span className="kicker">Secure Paytm checkout</span>
            <h2>Quick Pay</h2>
            <p>Enter the customer details and amount. We confirm your payment with Paytm before notifying our team.</p>
            <span className="quick-pay-limit">Amount: ₹1 to ₹1,00,000</span>
            <form className="quick-pay-form" onSubmit={onSubmit}>
              <input className="connection-trap" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
              <label>
                Customer name
                <input name="name" autoComplete="name" maxLength={100} required />
              </label>
              <label>
                Customer mobile number
                <input name="mobile" type="tel" autoComplete="tel" inputMode="numeric" pattern="[6-9][0-9]{9}" minLength={10} maxLength={10} required />
              </label>
              <label>
                Amount (INR)
                <input name="amount" type="number" inputMode="decimal" min="1" max="100000" step="0.01" placeholder="e.g. 599" required />
              </label>
              <button className="primary" type="submit" disabled={status?.type === 'submitting'}>
                {status?.type === 'submitting' ? 'Please wait...' : 'Pay securely with Paytm'} <Icon name="arrow" />
              </button>
              {status && (
                <p className={`connection-feedback ${status.type}`} role={status.type === 'error' ? 'alert' : 'status'}>
                  {status.message}
                </p>
              )}
            </form>
          </article>
          <article className="customer-login-panel">
            <span className="kicker">Already a Nirija customer?</span>
            <div className="customer-login-icon"><Icon name="wifi" /></div>
            <h2>Customer Login</h2>
            <p>Open your customer portal to access your account and manage your internet service.</p>
            <a className="primary" href="https://portal.nirija.com/customer_portal" target="_blank" rel="noopener noreferrer">
              Go to Customer Portal <Icon name="arrow" />
            </a>
          </article>
        </div>
      </div>
    </section>
  )
}

function App() {
  const isQuickPayPage = window.location.pathname.replace(/\/+$/, '') === '/quick-pay'
  const [menuOpen, setMenuOpen] = useState(false)
  const [pinCodeQuery, setPinCodeQuery] = useState('')
  const [searchedPinCode, setSearchedPinCode] = useState('')
  const [pinCodeError, setPinCodeError] = useState('')
  const [selectedConnectionType, setSelectedConnectionType] = useState('')
  const [selectedPlan, setSelectedPlan] = useState('')
  const [planSlide, setPlanSlide] = useState(0)
  const [plansPerSlide, setPlansPerSlide] = useState(3)
  const [isPlanCarouselHovered, setIsPlanCarouselHovered] = useState(false)
  const [isPlanCarouselFocused, setIsPlanCarouselFocused] = useState(false)
  const [isPlanCarouselPaused, setIsPlanCarouselPaused] = useState(false)
  const [legalPanel, setLegalPanel] = useState<'privacy' | 'terms' | null>(null)
  const [enquiryStatus, setEnquiryStatus] = useState<EnquiryStatus | null>(null)
  const [enquiryType, setEnquiryType] = useState(enquiryTypes[0])
  const [quickPayStatus, setQuickPayStatus] = useState<EnquiryStatus | null>(null)

  useEffect(() => {
    const query = new URLSearchParams(window.location.search)
    const result = query.get('quickPay')
    document.title = isQuickPayPage
      ? 'Quick Pay & Customer Login | Nirija Solutions'
      : 'Nirija Solutions Private Limited | Internet Services in New Delhi'
    if (!result) return

    const txnId = query.get('txnId')
    const notification = query.get('notification')
    if (result === 'success') {
      setQuickPayStatus({
        type: notification === 'failed' ? 'error' : 'success',
        message: notification === 'failed'
          ? `Payment succeeded${txnId ? ` (Txn ID: ${txnId})` : ''}, but Telegram notification failed. Please contact support.`
          : `Payment successful${txnId ? ` — Txn ID: ${txnId}` : ''}.`,
      })
    } else if (result === 'pending') {
      setQuickPayStatus({ type: 'error', message: 'Payment status is being verified. Please contact support before trying again.' })
    } else {
      setQuickPayStatus({ type: 'error', message: 'Payment was not completed. You can try again.' })
    }

    window.history.replaceState(null, '', `${window.location.pathname}${window.location.hash}`)
  }, [isQuickPayPage])

  useEffect(() => {
    const updatePlansPerSlide = () => {
      setPlansPerSlide(window.innerWidth <= 700 ? 1 : window.innerWidth <= 900 ? 2 : 3)
    }
    updatePlansPerSlide()
    window.addEventListener('resize', updatePlansPerSlide)
    return () => window.removeEventListener('resize', updatePlansPerSlide)
  }, [])

  useEffect(() => {
    setPlanSlide(0)
  }, [plansPerSlide])

  useEffect(() => {
    if (!legalPanel) return
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setLegalPanel(null)
    }
    document.addEventListener('keydown', closeOnEscape)
    return () => document.removeEventListener('keydown', closeOnEscape)
  }, [legalPanel])

  const scrollTo = (id: string) => {
    setMenuOpen(false)
    if (window.location.pathname !== '/') {
      window.location.assign(`/#${id}`)
      return
    }
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
  }

  const openEnquiryForm = (type: string) => {
    setEnquiryType(type)
    setSelectedConnectionType('')
    setSelectedPlan('')
    setEnquiryStatus(null)
    scrollTo('coverage')
  }

  const submitEnquiry = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = event.currentTarget
    const formData = new FormData(form)
    setEnquiryStatus({ type: 'submitting', message: 'Sending your enquiry securely...' })
    const payload: Record<string, string> = {
      enquiryType,
      name: String(formData.get('name') || ''),
      mobile: String(formData.get('mobile') || ''),
      website: String(formData.get('website') || ''),
    }

    if (enquiryType === 'New connection') {
      payload.connectionType = String(formData.get('connectionType') || '')
      payload.area = String(formData.get('area') || '')
      payload.plan = String(formData.get('plan') || '')
      payload.duration = String(formData.get('duration') || '')
    } else {
      payload.message = String(formData.get('message') || '')
    }

    const result = await sendEnquiry(payload)

    if (!result.ok) {
      setEnquiryStatus({ type: 'error', message: result.message })
      return
    }

    form.reset()
    setEnquiryType(enquiryTypes[0])
    setSelectedConnectionType('')
    setSelectedPlan('')
    setEnquiryStatus({ type: 'success', message: result.message })
  }

  const submitQuickPay = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = event.currentTarget
    const formData = new FormData(form)
    setQuickPayStatus({ type: 'submitting', message: 'Starting secure Paytm checkout...' })

    try {
      const response = await fetch('/api/quick-pay-create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.get('name'),
          mobile: formData.get('mobile'),
          amount: formData.get('amount'),
          website: formData.get('website'),
        }),
      })
      const result: unknown = await response.json().catch(() => null)
      if (
        !response.ok
        || !result
        || typeof result !== 'object'
        || !('orderId' in result)
        || typeof result.orderId !== 'string'
        || !('txnToken' in result)
        || typeof result.txnToken !== 'string'
        || !('amount' in result)
        || typeof result.amount !== 'string'
        || !('mid' in result)
        || typeof result.mid !== 'string'
        || !('checkoutScriptUrl' in result)
        || typeof result.checkoutScriptUrl !== 'string'
      ) {
        const message = result && typeof result === 'object' && 'message' in result && typeof result.message === 'string'
          ? result.message
          : 'Could not start payment. Please try again.'
        setQuickPayStatus({ type: 'error', message })
        return
      }

      const payment = result as QuickPayResponse
      await loadPaytmCheckout(payment.checkoutScriptUrl)
      if (!window.Paytm?.CheckoutJS) {
        throw new Error('Paytm checkout is unavailable.')
      }

      await window.Paytm.CheckoutJS.init({
        root: '',
        flow: 'DEFAULT',
        data: {
          orderId: payment.orderId,
          token: payment.txnToken,
          tokenType: 'TXN_TOKEN',
          amount: payment.amount,
        },
        merchant: { redirect: true },
        handler: {
          transactionStatusCallback: () => undefined,
          notifyMerchant: () => undefined,
        },
      })
      window.Paytm.CheckoutJS.invoke()
    } catch (error) {
      setQuickPayStatus({
        type: 'error',
        message: error instanceof Error ? error.message : 'Could not open Paytm checkout. Please try again.',
      })
    }
  }

  const showPinCodeCoverage = (pinCode: string) => {
    setPinCodeQuery(pinCode)
    setSearchedPinCode(pinCode)
    setPinCodeError('')
  }

  const searchPinCode = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const pinCode = pinCodeQuery.trim()
    if (!/^\d{6}$/.test(pinCode)) {
      setPinCodeError('Enter a valid 6-digit number.')
      return
    }
    if (!coverageAreas.some(area => area.pinCode === pinCode)) {
      setPinCodeError('We do not currently list coverage for this location.')
      return
    }
    showPinCodeCoverage(pinCode)
  }

  const mapQuery = searchedPinCode
    ? `${searchedPinCode}, New Delhi, India`
    : 'New Delhi, India'
  const mapSrc = `https://maps.google.com/maps?q=${encodeURIComponent(mapQuery)}&z=${searchedPinCode ? 15 : 11}&output=embed`
  const planCategory = selectedConnectionType === 'Home Connection' ? 'Home' : 'Corporate'
  const availablePlans = selectedConnectionType
    ? selectablePlans.filter(plan => plan.category === planCategory)
    : []
  const planSlideCount = Math.ceil(plans.length / plansPerSlide)
  const currentPlanSlide = Math.min(planSlide, planSlideCount - 1)
  const shouldAutoAdvancePlans = planSlideCount > 1
    && !isPlanCarouselHovered
    && !isPlanCarouselFocused
    && !isPlanCarouselPaused
  const visiblePlans = plans.slice(
    currentPlanSlide * plansPerSlide,
    (currentPlanSlide + 1) * plansPerSlide,
  )
  const firstVisiblePlan = currentPlanSlide * plansPerSlide + 1
  const lastVisiblePlan = Math.min((currentPlanSlide + 1) * plansPerSlide, plans.length)

  const togglePlanCarousel = () => {
    const shouldPause = !isPlanCarouselPaused
    setIsPlanCarouselPaused(shouldPause)
    if (!shouldPause) {
      setIsPlanCarouselHovered(false)
      setIsPlanCarouselFocused(false)
    }
  }

  useEffect(() => {
    if (!shouldAutoAdvancePlans) return
    const timer = window.setInterval(() => {
      setPlanSlide(slide => (slide + 1) % planSlideCount)
    }, 5000)
    return () => window.clearInterval(timer)
  }, [planSlideCount, shouldAutoAdvancePlans])

  return (
    <div className="site">
      <header className="header">
        <a className="brand" href="#home" onClick={(e) => { e.preventDefault(); scrollTo('home') }}>
          <img className="brand-logo" src="/nirija-logo.png" alt="" />
          <span className="brand-company-name">Nirija Solutions Private Limited</span>
        </a>
        <button className="menu-button" aria-label="Toggle navigation" onClick={() => setMenuOpen(!menuOpen)}><Icon name="menu" /></button>
        <nav className={menuOpen ? 'nav open' : 'nav'}>
          <button onClick={() => scrollTo('home')}>Home</button>
          <button onClick={() => scrollTo('services')}>Services</button>
          <button onClick={() => scrollTo('plans')}>Plans</button>
          <button onClick={() => scrollTo('speed-test')}>Speed Test</button>
          <button onClick={() => scrollTo('coverage')}>Coverage</button>
          <button onClick={() => scrollTo('about')}>About</button>
          <button onClick={() => scrollTo('contact')}>Contact</button>
          <button onClick={() => scrollTo('support')}>Support</button>
          <a className="admin-login" href="https://admin.nirija.com" target="_blank" rel="noopener noreferrer">Admin Login</a>
          <div className="nav-account-links">
            <a className="nav-page-link" href="/quick-pay" onClick={() => setMenuOpen(false)}>Quick Pay</a>
            <a className="nav-login" href="https://portal.nirija.com/customer_portal" target="_blank" rel="noopener noreferrer">Customer Login</a>
          </div>
        </nav>
      </header>

      <main>
        {isQuickPayPage ? (
          <QuickPayPage onSubmit={submitQuickPay} status={quickPayStatus} />
        ) : (
          <>
        <section className="hero" id="home">
          <div className="hero-grid"></div>
          <div className="container hero-content">
            <div className="hero-copy">
              <div className="eyebrow"><span></span> Delhi's reliable internet provider</div>
              <h1>Fast internet.<br /><em>Built for your life.</em></h1>
              <p>High-speed broadband for homes and businesses across New Delhi. Stream, work and connect without limits.</p>
              <div className="hero-actions">
                <button className="primary" onClick={() => scrollTo('plans')}>Explore plans <Icon name="arrow" /></button>
                <button className="secondary" onClick={() => scrollTo('coverage')}>Check availability</button>
              </div>
              <div className="hero-stats">
                <div><strong>99.9%</strong><span>Network uptime</span></div>
                <div><strong>100+</strong><span>Mbps starting</span></div>
                <div><strong>24/7</strong><span>Local support</span></div>
                <div><strong>28K+</strong><span>Happy customers</span></div>
              </div>
            </div>
            <div className="hero-visual" aria-label="High speed broadband illustration">
              <div className="orb orb-one"></div>
              <div className="orb orb-two"></div>
              <div className="router">
                <div className="router-light"></div>
                <div className="router-top">
                  <span></span><span></span><span></span>
                </div>
                <div className="router-body">
                  <i></i><i></i><i></i>
                </div>
                <div className="router-base"></div>
              </div>
              <div className="speed-card">
                <span className="pulse"></span>
                <div><small>Connection</small><strong>Ultra fast</strong></div>
              </div>
            </div>
          </div>
        </section>

        <section className="trust-strip">
          <div className="container trust-items">
            <div><Icon name="bolt" /><span><strong>Lightning fast</strong><small>Low latency network</small></span></div>
            <div><Icon name="shield" /><span><strong>Secure connection</strong><small>Protected browsing</small></span></div>
            <div><Icon name="headset" /><span><strong>Local support</strong><small>Here when you need us</small></span></div>
          </div>
        </section>

        <section className="services section" id="services">
          <div className="container">
            <div className="section-heading">
              <div><span className="kicker">Our services</span><h2>Connectivity for every need</h2></div>
              <p>Internet and network services for homes and businesses.</p>
            </div>
            <div className="services-grid">
              {services.map(service => (
                <article className="service-card" key={service.name}>
                  <img className="service-image" src={service.image} alt={service.imageAlt} loading="lazy" />
                  <h3>{service.name}</h3>
                  <p>{service.description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="plans section" id="plans">
          <div className="container">
            <div className="section-heading">
              <div><span className="kicker">Simple & honest pricing</span><h2>Choose your perfect plan</h2></div>
              <p>Explore all 10 options: six home plans and four corporate plans. Choose a 1, 3, 6, or 12-month term in the connection request form.</p>
            </div>
            <div
              className="plan-carousel"
              onMouseEnter={() => setIsPlanCarouselHovered(true)}
              onMouseLeave={() => setIsPlanCarouselHovered(false)}
              onFocusCapture={() => setIsPlanCarouselFocused(true)}
              onBlurCapture={event => {
                const nextTarget = event.relatedTarget
                if (!(nextTarget instanceof Node) || !event.currentTarget.contains(nextTarget)) {
                  setIsPlanCarouselFocused(false)
                }
              }}
            >
              <div className="plan-grid">
              {visiblePlans.map((plan) => (
                <article className={plan.popular ? 'plan-card popular' : 'plan-card'} key={plan.name}>
                  <div className="plan-card-heading">
                    <h3 className="plan-name">{plan.name}</h3>
                    <span className="plan-badge">
                      {plan.category === 'Corporate' ? 'Quote required' : plan.popular ? 'VoIP included' : 'VoIP with 1-year plan'}
                    </span>
                  </div>
                  <div className="plan-speed"><strong>{plan.speed.split(' ')[0]}</strong><em>{plan.speed.split(' ')[1]}</em></div>
                  {plan.price
                    ? <p className="plan-price">₹{plan.price}<small>/ Month</small></p>
                    : <p className="plan-price quote">{plan.category === 'Corporate' ? 'Quote on request' : 'Price on request'}</p>}
                  <div className="plan-divider" />
                  <p className="plan-description"><strong>Perfect For:</strong> {plan.idealFor}</p>
                  <details className="plan-details">
                    <summary>Plan details</summary>
                    <ul>{plan.features.map(feature => <li key={feature}><Icon name="check" />{feature}</li>)}</ul>
                    <p className="plan-voip"><strong>VoIP:</strong> {plan.voipInfo}</p>
                  </details>
                  <button onClick={() => {
                    setEnquiryType('New connection')
                    setSelectedConnectionType(plan.category === 'Home' ? 'Home Connection' : 'Corporate Connection')
                    setSelectedPlan(plan.name)
                    scrollTo('coverage')
                  }}>Check availability <Icon name="arrow" /></button>
                </article>
              ))}
              </div>
              <div className="plan-carousel-controls">
                <button
                  type="button"
                  aria-label="Previous plans"
                  onClick={() => setPlanSlide(currentPlanSlide - 1)}
                  disabled={currentPlanSlide === 0}
                >
                  ←
                </button>
                <div className="plan-slide-status">
                  <span>Showing {firstVisiblePlan}–{lastVisiblePlan} of {plans.length} plans</span>
                  <div className="plan-slide-dots" role="group" aria-label="Choose plan slide">
                    {Array.from({ length: planSlideCount }, (_, index) => (
                      <button
                        key={index}
                        type="button"
                        aria-label={`Show plan slide ${index + 1}`}
                        aria-pressed={index === currentPlanSlide}
                        className={index === currentPlanSlide ? 'active' : ''}
                        onClick={() => setPlanSlide(index)}
                      />
                    ))}
                  </div>
                  <button
                    type="button"
                    className="plan-autoplay-toggle"
                    aria-label={isPlanCarouselPaused ? 'Resume plan slideshow' : 'Pause plan slideshow'}
                    aria-pressed={isPlanCarouselPaused}
                    onClick={togglePlanCarousel}
                  >
                    {isPlanCarouselPaused ? 'Play' : 'Pause'}
                  </button>
                </div>
                <button
                  type="button"
                  aria-label="Next plans"
                  onClick={() => setPlanSlide(currentPlanSlide + 1)}
                  disabled={currentPlanSlide === planSlideCount - 1}
                >
                  →
                </button>
              </div>
            </div>
            <p className="plan-note">*Terms and conditions apply. Home prices marked “Price on request” and all corporate plans require a quote. VoIP is included with the 200 Mbps home plan or a 1-year subscription; otherwise, it is available for an extra charge.</p>
          </div>
        </section>

        <section className="speed-test section" id="speed-test">
          <div className="container">
            <div className="section-heading">
              <div><span className="kicker">Check your connection</span><h2>Internet speed test</h2></div>
              <p>Measure your current download speed, upload speed and latency.</p>
            </div>
            <div className="speed-test-frame">
              <iframe
                src="https://openspeedtest.com/speedtest"
                title="OpenSpeedTest internet speed test"
                loading="lazy"
                referrerPolicy="strict-origin-when-cross-origin"
              />
            </div>
          </div>
        </section>

        <section className="coverage section" id="coverage">
          <div className="container coverage-grid">
            <div className="coverage-copy">
              <span className="kicker">New connections &amp; enquiries</span>
              <h2>How can we<br />help you?</h2>
              <p>Send any request to our team using one simple form.</p>
              <form className="connection-form" onSubmit={submitEnquiry}>
                <input className="connection-trap" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
                <label>
                  Name
                  <input name="name" autoComplete="name" required />
                </label>
                <label>
                  Mobile number
                  <input name="mobile" type="tel" autoComplete="tel" required />
                </label>
                <label>
                  Enquiry type
                  <select
                    name="enquiryType"
                    value={enquiryType}
                    onChange={event => {
                      setEnquiryType(event.target.value)
                      setEnquiryStatus(null)
                      setSelectedConnectionType('')
                      setSelectedPlan('')
                    }}
                    required
                  >
                    {enquiryTypes.map(type => <option key={type}>{type}</option>)}
                  </select>
                </label>
                {enquiryType === 'New connection' ? (
                  <>
                    <label>
                      Connection type
                      <select
                        name="connectionType"
                        value={selectedConnectionType}
                        onChange={event => {
                          setSelectedConnectionType(event.target.value)
                          setSelectedPlan('')
                        }}
                        required
                      >
                        <option value="" disabled>Select a service</option>
                        {connectionTypes.map(type => <option key={type} value={type}>{type}</option>)}
                      </select>
                    </label>
                    <label>
                      Area
                      <input name="area" list="available-areas" placeholder="Area or locality" required />
                      <datalist id="available-areas">
                        {coverageAreas.map(area => <option key={area.name} value={area.name}>{area.pinCode}</option>)}
                      </datalist>
                    </label>
                    <label>
                      Preferred plan
                      <select name="plan" value={selectedPlan} onChange={event => setSelectedPlan(event.target.value)} required>
                        <option value="" disabled>{selectedConnectionType ? 'Select a plan' : 'Select a service first'}</option>
                        {availablePlans.map(plan => <option key={plan.name} value={plan.name}>{plan.name}{plan.category === 'Corporate' ? ' — quote required' : ''}</option>)}
                        <option>Not sure — please recommend</option>
                      </select>
                    </label>
                    <label>
                      Plan duration
                      <select name="duration" defaultValue="" required>
                        <option value="" disabled>Select duration</option>
                        {subscriptionTerms.map(term => <option key={term}>{term}</option>)}
                      </select>
                    </label>
                  </>
                ) : (
                  <label className="enquiry-message">
                    Your message
                    <textarea name="message" rows={4} maxLength={2000} required />
                  </label>
                )}
                <button className="primary" type="submit" disabled={enquiryStatus?.type === 'submitting'}>
                  {enquiryStatus?.type === 'submitting' ? 'Sending...' : 'Send enquiry to Telegram'} <Icon name="arrow" />
                </button>
              </form>
              {enquiryStatus && (
                <p className={`connection-feedback ${enquiryStatus.type}`} role={enquiryStatus.type === 'error' ? 'alert' : 'status'}>
                  {enquiryStatus.message}
                </p>
              )}
              <p className="connection-note">
                {enquiryType === 'New connection'
                  ? 'Choose a plan and duration; our Telegram team will confirm pricing and availability.'
                  : 'Add your message and contact details; our Telegram team will follow up.'}
              </p>
              <form className="pin-search-form" onSubmit={searchPinCode}>
                <label htmlFor="coverage-pin">Search your area</label>
                <div>
                  <input
                    id="coverage-pin"
                    name="pinCode"
                    type="search"
                    inputMode="numeric"
                    pattern="[0-9]{6}"
                    maxLength={6}
                    placeholder="Enter 6-digit number"
                    value={pinCodeQuery}
                    onChange={event => {
                      setPinCodeQuery(event.target.value)
                      setPinCodeError('')
                    }}
                    required
                  />
                  <button type="submit">Search map</button>
                </div>
                {pinCodeError && <span className="pin-search-error" role="alert">{pinCodeError}</span>}
              </form>
              {searchedPinCode && (
                <div className="pin-search-results" aria-live="polite">
                  <strong>Coverage is available for {searchedPinCode}</strong>
                </div>
              )}
            </div>
            <div className={searchedPinCode ? 'map-card zoomed' : 'map-card'}>
              <iframe
                key={searchedPinCode || 'new-delhi'}
                src={mapSrc}
                title={searchedPinCode ? `Coverage map for ${searchedPinCode}` : 'New Delhi service coverage map'}
                loading="lazy"
                referrerPolicy="strict-origin-when-cross-origin"
              />
            </div>
          </div>
        </section>

        <section className="about section" id="about">
          <div className="container about-grid">
            <div className="about-number"><strong>01</strong><span>About us</span></div>
            <div className="about-copy">
              <span className="kicker">Local network. Personal care.</span>
              <h2>Connected to the city,<br />committed to our customers.</h2>
              <p>Nirija Solutions Private Limited provides dependable internet service across New Delhi, combining strong local infrastructure with responsive, human support.</p>
              <button className="text-link" onClick={() => openEnquiryForm('General enquiry')}>Talk to our team <Icon name="arrow" /></button>
            </div>
          </div>
        </section>

        <section className="support section" id="support">
          <div className="container support-card">
            <div>
              <span className="kicker">Need help?</span>
              <h2>We are here 24/7</h2>
              <p>Get connection, billing or technical support from our local team.</p>
              <p>Complaints are resolved within the same day.</p>
            </div>
            <button className="primary" onClick={() => openEnquiryForm('Customer support')}><Icon name="phone" /> Contact support</button>
          </div>
        </section>

        <section className="contact section" id="contact">
          <div className="container">
            <div className="section-heading">
              <div><span className="kicker">Contact Nirija Solutions Private Limited</span><h2>Let’s get you connected</h2></div>
              <p>Tell us what you need and our New Delhi team will guide you to the right service.</p>
            </div>
            <div className="contact-grid">
              <article className="contact-card">
                <span>01 / NEW CONNECTIONS</span>
                <h3>Find a plan for your home</h3>
                <p>Choose a speed and subscription term. We’ll confirm availability and pricing.</p>
                <button onClick={() => openEnquiryForm('New connection')}>Request a connection <Icon name="arrow" /></button>
              </article>
              <article className="contact-card">
                <span>02 / CUSTOMER CARE</span>
                <h3>Help with your service</h3>
                <p>Contact our NOC team about technical, account, or billing questions.</p>
                <button onClick={() => openEnquiryForm('Customer support')}>Send enquiry to Telegram <Icon name="arrow" /></button>
              </article>
              <article className="contact-card">
                <span>03 / BUSINESS CONNECTIVITY</span>
                <h3>Corporate and leased line</h3>
                <p>Discuss business connectivity, leased lines, or VPN requirements.</p>
                <button onClick={() => openEnquiryForm('Business connectivity')}>Request a business quote <Icon name="arrow" /></button>
              </article>
            </div>
          </div>
        </section>
          </>
        )}
      </main>

      <footer>
        <div className="container footer-grid">
          <div>
            <a className="brand footer-brand" href="#home" onClick={(e) => { e.preventDefault(); scrollTo('home') }}>
              <img className="brand-logo" src="/nirija-logo.png" alt="" />
              <span className="brand-company-name">Nirija Solutions Private Limited</span>
            </a>
            <p>Reliable internet service for homes and businesses in New Delhi.</p>
          </div>
          <div><h3>Company</h3><button onClick={() => scrollTo('about')}>About us</button><button onClick={() => scrollTo('coverage')}>Coverage</button><button onClick={() => scrollTo('contact')}>Contact</button></div>
          <div><h3>Services</h3><button onClick={() => scrollTo('plans')}>Broadband plans</button><button onClick={() => scrollTo('plans')}>Business internet</button><a className="footer-link" href="https://portal.nirija.com/customer_portal" target="_blank" rel="noopener noreferrer">Customer portal</a></div>
          <div><h3>Office</h3><p>A-49, Amar Colony,<br />Lajpat Nagar, Near MCD Park,<br />New Delhi, Delhi 110024</p></div>
        </div>
        <div className="container footer-bottom"><span>© 2026 Nirija Solutions Private Limited</span><div><button onClick={() => setLegalPanel('privacy')}>Privacy</button><button onClick={() => setLegalPanel('terms')}>Terms</button></div></div>
      </footer>
      {legalPanel && (
        <div className="legal-backdrop" onClick={() => setLegalPanel(null)}>
          <section
            className="legal-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="legal-title"
            onClick={event => event.stopPropagation()}
          >
            <div className="legal-heading">
              <span className="kicker">Nirija Solutions Private Limited</span>
              <button className="legal-close" autoFocus aria-label="Close" onClick={() => setLegalPanel(null)}>×</button>
            </div>
            <h2 id="legal-title">{legalPanel === 'privacy' ? 'Privacy Policy' : 'Terms & Conditions'}</h2>
            <p className="legal-intro">
              {legalPanel === 'privacy'
                ? 'This notice explains how Nirija Solutions Private Limited handles information shared through this website and its connection enquiry flow.'
                : 'These service terms describe the main conditions for requesting and using internet services from Nirija Solutions Private Limited.'}
            </p>
            <div className="legal-content">
              {(legalPanel === 'privacy' ? privacySections : termsSections).map(section => (
                <article key={section.title}>
                  <h3>{section.title}</h3>
                  <p>{section.body}</p>
                </article>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  )
}

export default App
