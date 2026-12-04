import { useState } from 'react'
import './App.css'

const plans = [
  { name: 'Home Starter', speed: '100 Mbps', price: '599', idealFor: 'Everyday browsing, video calls, and HD streaming.', voipInfo: 'Included with a 1-year plan; extra charge on monthly plans.', features: ['Unlimited data', '5 GHz dual-band Wi-Fi router', 'Free installation*', '24/7 support'] },
  { name: 'Home Plus', speed: '200 Mbps', price: '799', idealFor: 'Work from home, online classes, and multi-device streaming.', voipInfo: 'VoIP service included.', features: ['Unlimited data', '5 GHz dual-band Wi-Fi router', 'Free installation*', 'Priority support'], popular: true },
  { name: 'Home Max', speed: '500 Mbps', price: '1199', idealFor: '4K streaming, large downloads, and multiple connected devices.', voipInfo: 'Included with a 1-year plan; extra charge on monthly plans.', features: ['Unlimited data', '5 GHz dual-band Wi-Fi router', 'Free installation*', 'Priority support'] },
]

const services = [
  'Leased Line Available',
  'Home Connection',
  'Corporate Connection',
  'VPN',
]

const connectionTypes = ['Home Connection', 'Corporate Connection', 'Leased Line', 'VPN']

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

const coveragePinCodes = Array.from(new Set(coverageAreas.map(area => area.pinCode)))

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

function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [pinCodeQuery, setPinCodeQuery] = useState('')
  const [searchedPinCode, setSearchedPinCode] = useState('')
  const [pinCodeError, setPinCodeError] = useState('')

  const scrollTo = (id: string) => {
    setMenuOpen(false)
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
  }

  const submitConnectionRequest = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const name = String(formData.get('name'))
    const mobile = String(formData.get('mobile'))
    const connectionType = String(formData.get('connectionType'))
    const area = String(formData.get('area'))
    const plan = String(formData.get('plan'))
    const details = [
      `Name: ${name}`,
      `Mobile: ${mobile}`,
      `Connection type: ${connectionType}`,
      `Area: ${area}`,
      `Preferred plan: ${plan}`,
    ].join('\n')
    const subject = encodeURIComponent(`New connection request - ${name}`)
    const body = encodeURIComponent(details)
    window.location.href = `mailto:noc@nirija.com?subject=${subject}&body=${body}`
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
      setPinCodeError('Enter a valid 6-digit PIN code.')
      return
    }
    if (!coverageAreas.some(area => area.pinCode === pinCode)) {
      setPinCodeError('We do not currently list coverage for this PIN code.')
      return
    }
    showPinCodeCoverage(pinCode)
  }

  const mapQuery = searchedPinCode
    ? `${searchedPinCode}, New Delhi, India`
    : 'New Delhi, India'
  const mapSrc = `https://maps.google.com/maps?q=${encodeURIComponent(mapQuery)}&z=${searchedPinCode ? 15 : 11}&output=embed`

  return (
    <div className="site">
      <header className="header">
        <a className="brand" href="#home" onClick={(e) => { e.preventDefault(); scrollTo('home') }}>
          <img className="brand-logo" src="/nirija-logo.png" alt="Nirija Solutions" />
        </a>
        <button className="menu-button" aria-label="Toggle navigation" onClick={() => setMenuOpen(!menuOpen)}><Icon name="menu" /></button>
        <nav className={menuOpen ? 'nav open' : 'nav'}>
          <button onClick={() => scrollTo('home')}>Home</button>
          <button onClick={() => scrollTo('services')}>Services</button>
          <button onClick={() => scrollTo('plans')}>Plans</button>
          <button onClick={() => scrollTo('speed-test')}>Speed Test</button>
          <button onClick={() => scrollTo('coverage')}>Coverage</button>
          <button onClick={() => scrollTo('about')}>About</button>
          <button onClick={() => scrollTo('support')}>Support</button>
          <a className="admin-login" href="https://admin.nirija.com" target="_blank" rel="noopener noreferrer">Admin Login</a>
          <a className="nav-login" href="https://portal.nirija.com/customer_portal" target="_blank" rel="noopener noreferrer">Customer Login</a>
        </nav>
      </header>

      <main>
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
              {services.map((service, index) => (
                <article className="service-card" key={service}>
                  <span>{String(index + 1).padStart(2, '0')}</span>
                  <h3>{service}</h3>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="plans section" id="plans">
          <div className="container">
            <div className="section-heading">
              <div><span className="kicker">Simple & honest pricing</span><h2>Choose your perfect plan</h2></div>
              <p>All plans include unlimited data and free installation.</p>
            </div>
            <div className="plan-grid">
              {plans.map((plan) => (
                <article className={plan.popular ? 'plan-card popular' : 'plan-card'} key={plan.name}>
                  {plan.popular && <div className="popular-label">Most popular</div>}
                  <div className="plan-top">
                    <span>{plan.name}</span>
                    <div className="speed"><strong>{plan.speed.split(' ')[0]}</strong><small>Mbps</small></div>
                  </div>
                  <p className="plan-description"><strong>Best for</strong>{plan.idealFor}</p>
                  <div className="price"><span>₹</span>{plan.price}<small>/month</small></div>
                  <ul>{plan.features.map(feature => <li key={feature}><Icon name="check" />{feature}</li>)}</ul>
                  <p className="plan-voip"><strong>VoIP:</strong> {plan.voipInfo}</p>
                  <button onClick={() => scrollTo('coverage')}>Check availability <Icon name="arrow" /></button>
                </article>
              ))}
            </div>
            <p className="plan-note">*Terms and conditions apply. VoIP is included with the 200 Mbps plan or a 1-year subscription; otherwise, it is available for an extra charge.</p>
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
              <span className="kicker">Service coverage</span>
              <h2>Request a new<br />connection</h2>
              <p>Share your details and our team will confirm service availability.</p>
              <form className="connection-form" onSubmit={submitConnectionRequest}>
                <label>
                  Name
                  <input name="name" autoComplete="name" required />
                </label>
                <label>
                  Mobile number
                  <input name="mobile" type="tel" autoComplete="tel" required />
                </label>
                <label>
                  Connection type
                  <select name="connectionType" defaultValue="" required>
                    <option value="" disabled>Select a service</option>
                    {connectionTypes.map(type => <option key={type}>{type}</option>)}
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
                  <select name="plan" defaultValue="" required>
                    <option value="" disabled>Select a plan</option>
                    {plans.map(plan => <option key={plan.name} value={`${plan.name} (${plan.speed})`}>{plan.name} — {plan.speed}</option>)}
                    <option>Not sure — please recommend</option>
                  </select>
                </label>
                <button className="primary" type="submit">Prepare request <Icon name="arrow" /></button>
              </form>
              <p className="connection-note">Your email app will open with the request details. Review and press Send to submit it to NOC.</p>
              <form className="pin-search-form" onSubmit={searchPinCode}>
                <label htmlFor="coverage-pin">Find coverage by PIN code</label>
                <div>
                  <input
                    id="coverage-pin"
                    name="pinCode"
                    type="search"
                    inputMode="numeric"
                    pattern="[0-9]{6}"
                    maxLength={6}
                    placeholder="Enter 6-digit PIN code"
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
                  <strong>Coverage is available for PIN code {searchedPinCode}</strong>
                </div>
              )}
              <p className="areas-title">Currently available</p>
              <div className="areas" aria-label="Currently available service PIN codes">
                {coveragePinCodes.map((pinCode, index) => (
                  <button
                    key={pinCode}
                    type="button"
                    className={searchedPinCode === pinCode ? 'selected' : ''}
                    style={{ animationDelay: `${index * 45}ms` }}
                    onClick={() => showPinCodeCoverage(pinCode)}
                  >
                    <strong>{pinCode}</strong>
                  </button>
                ))}
              </div>
            </div>
            <div className={searchedPinCode ? 'map-card zoomed' : 'map-card'}>
              <iframe
                key={searchedPinCode || 'new-delhi'}
                src={mapSrc}
                title={searchedPinCode ? `Map for PIN code ${searchedPinCode}` : 'New Delhi service coverage map'}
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
              <button className="text-link" onClick={() => scrollTo('support')}>Talk to our team <Icon name="arrow" /></button>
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
            <button className="primary" onClick={() => scrollTo('coverage')}><Icon name="phone" /> Contact support</button>
          </div>
        </section>
      </main>

      <footer>
        <div className="container footer-grid">
          <div>
            <a className="brand footer-brand" href="#home" onClick={(e) => { e.preventDefault(); scrollTo('home') }}>
              <img className="brand-logo" src="/nirija-logo.png" alt="Nirija Solutions" />
            </a>
            <p>Reliable internet service for homes and businesses in New Delhi.</p>
          </div>
          <div><h3>Company</h3><button onClick={() => scrollTo('about')}>About us</button><button onClick={() => scrollTo('coverage')}>Coverage</button><button onClick={() => scrollTo('support')}>Support</button></div>
          <div><h3>Services</h3><button onClick={() => scrollTo('plans')}>Broadband plans</button><button onClick={() => scrollTo('plans')}>Business internet</button><a className="footer-link" href="https://portal.nirija.com/customer_portal" target="_blank" rel="noopener noreferrer">Customer portal</a></div>
          <div><h3>Office</h3><p>A-49, Amar Colony,<br />Lajpat Nagar, Near MCD Park,<br />New Delhi, Delhi 110024</p></div>
        </div>
        <div className="container footer-bottom"><span>© 2026 Nirija Solutions Private Limited</span><div><button>Privacy</button><button>Terms</button></div></div>
      </footer>
    </div>
  )
}

export default App
