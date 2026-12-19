import { API_BASE, normalizeTransactionPage } from '../config.js'
import { useEffect, useRef, useState } from 'react'
import socket from '../socket'
import GuestAgent from './GuestAgent'
import SentinelLogo from './SentinelLogo'
import { ArrowRight, Building2, CreditCard, Moon, ShoppingBag, Sun } from 'lucide-react'

const integrationSteps = [
  ['01', 'Connect events', 'Payment, signup and account activity events arrive through the API or an event stream.'],
  ['02', 'Unify context', 'Sentinel adds amount, location, device, merchant history and user behavior.'],
  ['03', 'Score in real time', 'ML probability and explainable rules run together in milliseconds.'],
  ['04', 'Route the decision', 'Safe events continue automatically; risky cases enter review or block workflows.'],
]

const stageVisuals = {
  'Pre-onboarding': [
    ['Email risk', 'Disposable domain'],
    ['Device risk', 'Unknown device'],
    ['Location risk', 'IP mismatch'],
  ],
  'Onboarding': [
    ['Document', 'Verified'],
    ['Selfie match', '98.4%'],
    ['Address', 'Confirmed'],
  ],
  'Activity': [
    ['Device drift', 'Detected'],
    ['Session speed', 'Unusual'],
    ['Linked accounts', '3 matches'],
  ],
  'Payments': [
    ['Amount', '₹66,708'],
    ['Merchant', 'Unusual'],
    ['Final score', '83 / 100'],
  ],
  'Investigations': [
    ['Evidence', '4 signals'],
    ['Model', '87% confidence'],
    ['Decision', 'Escalate'],
  ],
}

const lifecycle = [
  ['01', 'Pre-onboarding', 'Screen new identities before onboarding begins.'],
  ['02', 'Onboarding', 'Verify identity with device and location context.'],
  ['03', 'Activity', 'Learn normal behavior and detect unusual patterns.'],
  ['04', 'Payments', 'Score each transaction before it is approved.'],
  ['05', 'Investigations', 'Turn evidence into a clear analyst decision.'],
]

export default function SentinelLandingFinal({ onOpenDashboard, isAuthenticated = false, theme = 'light', onToggleTheme }) {
  const [activeStep, setActiveStep] = useState(0)
  const [integrationStep, setIntegrationStep] = useState(0)
  const integrationPausedRef = useRef(false)
  const [demoScreen, setDemoScreen] = useState(0)
  const [liveTransactions, setLiveTransactions] = useState([])
  const heroTransaction = liveTransactions[0]
  const heroQueue = liveTransactions.slice(0, 4)
  const chartTransactions = [...liveTransactions].reverse().slice(-12)

  useEffect(() => {
    fetch(`${API_BASE}/transactions/demo-preview`, { credentials: 'omit' })
      .then((response) => response.ok ? response.json() : [])
      .then((payload) => setLiveTransactions(normalizeTransactionPage(payload).slice(0, 12)))
      .catch(() => setLiveTransactions([]))

    const handleTransaction = (transaction) => {
      setLiveTransactions((current) => [transaction, ...current].slice(0, 12))
    }
    socket.on('new-transaction', handleTransaction)

    const timer = window.setInterval(() => setActiveStep((value) => (value + 1) % lifecycle.length), 3200)
    const integrationTimer = window.setInterval(() => {
      setIntegrationStep((value) => integrationPausedRef.current ? value : (value + 1) % integrationSteps.length)
    }, 2600)
    const demoTimer = window.setInterval(() => setDemoScreen((value) => (value + 1) % 3), 4200)
    const sections = document.querySelectorAll('.final-page section')
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => entry.isIntersecting && entry.target.classList.add('section-visible'))
    }, { threshold: 0.12 })
    sections.forEach((section) => observer.observe(section))
    return () => {
      window.clearInterval(timer)
      window.clearInterval(integrationTimer)
      window.clearInterval(demoTimer)
      observer.disconnect()
      socket.off('new-transaction', handleTransaction)
    }
  }, [])

  return (
    <div className={`final-page min-h-screen overflow-hidden ${theme === 'dark' ? 'theme-dark' : 'theme-light'}`}>
      <header className="fixed inset-x-0 top-0 z-50 border-b border-[#e1e4e8] bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-[68px] max-w-[1180px] items-center justify-between px-6">
          <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="flex items-center gap-3">
            <SentinelLogo className="h-9 w-9 drop-shadow-[0_0_12px_rgba(124,86,217,0.28)]" />
            <span className="text-[15px] font-semibold">Sentinel</span>
          </button>
          <nav className="hidden items-center gap-7 text-[13px] font-medium text-[#5d695f] md:flex">
            <a href="#platform">Platform</a><a href="#workflow">How it works</a><a href="#industries">Industries</a>
          </nav>
          <div className="flex items-center gap-2">
            <button type="button" onClick={onToggleTheme} className="theme-toggle grid h-9 w-9 place-items-center rounded-full border border-[#d7ded8] bg-white text-[#526057]" title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'} aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}>{theme === 'dark' ? <Sun size={14} /> : <Moon size={14} />}</button>
            <button type="button" onClick={onOpenDashboard} className="hidden text-[13px] font-semibold text-[#526057] sm:block">{isAuthenticated ? 'Dashboard' : 'Sign in'}</button>
            <button type="button" onClick={onOpenDashboard} className="rounded-md bg-[#15171a] px-4 py-2.5 text-[13px] font-semibold text-white">{isAuthenticated ? 'Open dashboard' : 'Open console'}</button>
          </div>
        </div>
      </header>

      <main>
        <section className="border-b border-[#edf0ec] pt-[68px]">
          <div className="mx-auto grid min-h-[660px] max-w-[1180px] items-center gap-10 px-6 py-14 lg:grid-cols-[0.78fr_1.22fr]">
            <div>
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#d7ded8] bg-[#f8faf8] px-3 py-1.5 font-mono text-[9px] uppercase tracking-[0.14em] text-[#526057]">
                <span className="live-dot h-1.5 w-1.5 rounded-full bg-[#7c56d9]" /> Demo data · real ML pipeline
              </div>
              <h1 className="max-w-[560px] text-[48px] font-semibold leading-[0.98] tracking-[-0.055em] md:text-[62px]">
                Stop fraud.<br />Control friction.
              </h1>
              <p className="mt-6 max-w-[500px] text-[16px] leading-7 text-[#637068]">
Sentinel combines machine learning, behavioral rules and live transaction context so risk teams can act with confidence. Today, this demo uses synthetic transaction events and the trained fraud model; production systems connect your account data through API or webhook events.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <button type="button" onClick={onOpenDashboard} className="rounded-md bg-[#15171a] px-5 py-3 text-[13px] font-semibold text-white transition hover:-translate-y-0.5">View live monitor</button>
                <a href="#platform" className="rounded-md border border-[#cad4cc] px-5 py-3 text-[13px] font-semibold text-[#31503f]">Explore platform</a>
              </div>
              <div className="mt-9 flex gap-8 border-t border-[#e2e7e1] pt-5">
                <Metric value="0.96" label="Model precision" />
                <Metric value="80%" label="Fraud recall" />
                <Metric value="<1s" label="Live scoring" />
              </div>
            </div>

            <div className="relative h-[470px]">
              <DemoProductScreen screen={demoScreen} heroTransaction={heroTransaction} heroQueue={heroQueue} chartTransactions={chartTransactions} />
              <div className="absolute bottom-[-32px] left-1/2 flex -translate-x-1/2 gap-2">
                {[0, 1, 2].map((index) => <button key={index} type="button" onClick={() => setDemoScreen(index)} className={`h-1.5 rounded-full transition-all ${demoScreen === index ? 'w-7 bg-[#7c56d9]' : 'w-1.5 bg-[#bfc8c1]'}`} aria-label={`Show product screen ${index + 1}`} />)}
              </div>
            </div>
          </div>
        </section>

        <section id="platform" className="bg-[#15171a] px-6 py-20 text-white">
          <div className="mx-auto grid max-w-[1180px] items-end gap-8 md:grid-cols-[1fr_380px]">
            <div><div className="font-mono text-[9px] uppercase tracking-[0.14em] text-[#bdc9c1]">One decision platform</div><h2 className="mt-3 max-w-[700px] text-[42px] font-semibold leading-[1.02] tracking-[-0.04em]">See the signal. Understand the reason. Take action.</h2></div>
            <p className="mb-1 text-[14px] leading-6 text-[#c4cec7]">Risk scoring, explainable rules and analyst review in one real-time workflow.</p>
          </div>
        </section>

        <section id="workflow" className="px-6 py-24">
          <div className="mx-auto grid max-w-[1180px] gap-10 lg:grid-cols-[280px_1fr]">
            <div><div className="font-mono text-[9px] uppercase tracking-[0.14em] text-[#718078]">Customer lifecycle</div><h2 className="mt-3 text-[38px] font-semibold leading-[1.05] tracking-[-0.04em]">Protect every stage.</h2><p className="mt-5 max-w-[220px] text-[13px] leading-6 text-[#637068]">One continuous risk workflow from first identity check to final analyst decision.</p></div>
            <div className="lifecycle-shell overflow-hidden rounded-2xl border border-[#dfe4dc]">
              <div className="grid md:grid-cols-[230px_1fr]">
                <div className="lifecycle-rail border-b border-[#dfe4dc] p-3 md:border-b-0 md:border-r">
                  {lifecycle.map(([number, title], index) => (
                    <button key={number} type="button" onClick={() => setActiveStep(index)} className={`lifecycle-step mb-1 flex w-full items-center gap-3 rounded-xl px-3 py-3.5 text-left text-[12px] ${activeStep === index ? 'is-active' : ''}`}><span className="lifecycle-number grid h-7 w-7 place-items-center rounded-full font-mono text-[8px]">{number}</span><span className="flex-1 font-semibold">{title}</span>{activeStep === index && <span className="h-1.5 w-1.5 rounded-full bg-[#7c56d9]" />}</button>
                  ))}
                </div>
                <div key={activeStep} className="stage-enter lifecycle-content min-h-[330px] p-7">
                  <div className="flex items-start justify-between"><div><div className="font-mono text-[8px] uppercase tracking-[0.14em] text-[#718078]">Live workflow</div><h3 className="mt-3 text-[26px] font-semibold">{lifecycle[activeStep][1]}</h3></div><span className="lifecycle-status rounded-full px-3 py-1.5 font-mono text-[8px]">CONNECTED</span></div>
                  <p className="mt-3 max-w-[540px] text-[14px] leading-6 text-[#637068]">{lifecycle[activeStep][2]}</p>
                  <div className="mt-8 grid gap-3 sm:grid-cols-3">
                    {(stageVisuals[lifecycle[activeStep][1]] || []).map(([label, value], index) => (
                      <div key={label} className="stage-detail lifecycle-detail rounded-xl border p-4" style={{ animationDelay: `${index * 90}ms` }}>
                        <div className="flex items-center justify-between"><div className="text-[9px] text-[#718078]">{label}</div><span className="h-1.5 w-1.5 rounded-full bg-[#7c56d9]" /></div>
                        <div className="mt-6 text-[14px] font-semibold">{value}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="border-y border-[#dde2e7] bg-[#f5f6f7] px-6 py-24">
          <div className="mx-auto max-w-[1180px]">
            <div className="grid gap-10 lg:grid-cols-[0.38fr_0.62fr]">
              <div className="lg:sticky lg:top-28 lg:self-start">
                <div className="font-mono text-[9px] uppercase tracking-[0.14em] text-[#718078]">How companies integrate</div>
                <h2 className="mt-3 max-w-[430px] text-[42px] font-semibold leading-[1.02] tracking-[-0.04em]">From existing systems to live decisions.</h2>
                <p className="mt-5 max-w-[430px] text-[14px] leading-7 text-[#637068]">No need to replace your stack. Sentinel sits behind transaction systems, decisioning APIs and analyst workflows.</p>
                <div className="mt-8 space-y-1">
                  {integrationSteps.map(([number, title, copy], index) => (
                    <button key={number} type="button" onClick={() => setIntegrationStep(index)} className={`w-full rounded-lg border px-4 py-4 text-left transition ${integrationStep === index ? 'border-[#b9c7bd] bg-white shadow-[0_12px_35px_rgba(42,63,52,0.07)]' : 'border-transparent text-[#637068] hover:border-[#e1e6df] hover:bg-white/70'}`}>
                      <div className="flex gap-3"><span className="font-mono text-[9px] text-[#718078]">{number}</span><div><div className="text-[13px] font-semibold">{title}</div>{integrationStep === index && <p className="mt-2 text-[12px] leading-5 text-[#637068]">{copy}</p>}</div></div>
                    </button>
                  ))}
                </div>
              </div>

              <div onMouseEnter={() => { integrationPausedRef.current = true }} onMouseLeave={() => { integrationPausedRef.current = false }} className="relative min-h-[520px] overflow-hidden rounded-xl border border-[#cfd6dd] bg-[#080910] p-3 shadow-[0_24px_70px_rgba(8,22,47,0.16)]">
                <div className="flex h-11 items-center justify-between border-b border-white/10 px-3">
                  <div className="font-mono text-[8px] uppercase tracking-[0.14em] text-[#aab8ce]">Integration console</div>
                  <span className="flex items-center gap-1.5 font-mono text-[8px] text-[#c8d3e3]"><span className="live-dot h-1.5 w-1.5 rounded-full bg-[#7c56d9]" />LIVE EVENT</span>
                </div>
                <div key={integrationStep} className="demo-screen-enter grid h-[430px] grid-cols-[150px_1fr] overflow-hidden rounded-b-lg bg-white">
                  <aside className="border-r border-[#e4e8e3] bg-[#f7f9f7] p-3">
                    <div className="mb-3 font-mono text-[8px] uppercase tracking-[0.12em] text-[#718078]">Workflow</div>
                    {integrationSteps.map(([number, title], index) => (
                      <button key={number} type="button" onClick={() => setIntegrationStep(index)} className={`mb-1 flex w-full items-center gap-2 rounded-md px-2.5 py-2.5 text-left ${integrationStep === index ? 'bg-white font-semibold text-[#08162f] shadow-sm' : 'text-[#637068] hover:bg-white'}`}>
                        <span className="font-mono text-[8px] text-[#718078]">{number}</span><span className="text-[10px]">{title}</span>
                      </button>
                    ))}
                    <div className="mt-8 rounded-md border border-[#e1e6e1] bg-white p-3"><div className="text-[8px] text-[#718078]">Event status</div><div className="mt-2 flex items-center gap-1.5 text-[9px] font-semibold text-[#7c56d9]"><span className="h-1.5 w-1.5 rounded-full bg-[#7c56d9]" />Connected</div></div>
                  </aside>

                  <div className="relative overflow-hidden p-5">
                    <div className="flex items-start justify-between"><div><div className="font-mono text-[8px] uppercase tracking-[0.12em] text-[#718078]">{integrationSteps[integrationStep][1]}</div><h3 className="mt-2 text-[18px] font-semibold">{integrationSteps[integrationStep][0]}</h3></div><span className="rounded-full border border-[#dfe4dc] px-2.5 py-1 font-mono text-[8px] text-[#526359]">STEP {integrationStep + 1}/4</span></div>
                    <p className="mt-2 max-w-[420px] text-[10px] leading-5 text-[#637068]">{integrationSteps[integrationStep][2]}</p>

                    {integrationStep === 0 && (
                      <div className="mt-6 grid grid-cols-[1fr_170px] gap-3"><div className="rounded-lg border border-[#e2e6e2] bg-[#fafbfa] p-4"><div className="font-mono text-[8px] text-[#718078]">POST /api/events</div><div className="mt-3 space-y-2 font-mono text-[9px]"><div className="text-[#718078]">&#123;</div><div className="pl-3">&quot;event&quot;: &quot;payment.created&quot;,</div><div className="pl-3">&quot;amount&quot;: 62540,</div><div className="pl-3">&quot;merchant&quot;: &quot;Acme&quot;</div><div className="text-[#718078]">&#125;</div></div></div><div className="rounded-lg border border-[#dfe4dc] bg-white p-4"><div className="text-[8px] text-[#718078]">Response</div><div className="mt-3 text-[18px] font-semibold text-[#7c56d9]">200</div><div className="mt-1 text-[9px] text-[#637068]">Event accepted</div></div></div>
                    )}
                    {integrationStep === 1 && (
                      <div className="mt-6 grid grid-cols-3 gap-3">{[['Identity','Matched'],['Device','Known'],['Location','Verified']].map(([label,value]) => <div key={label} className="rounded-lg border border-[#e2e6e2] bg-[#fafbfa] p-4"><div className="text-[8px] text-[#718078]">{label}</div><div className="mt-4 text-[11px] font-semibold">{value}</div></div>)}</div>
                    )}
                    {integrationStep === 2 && (
                      <div className="mt-6 grid grid-cols-[1fr_170px] gap-3"><div className="flex h-40 items-end gap-2 rounded-lg border border-[#e2e6e2] bg-[#fafbfa] p-4">{[32,48,42,67,55,78,64,86,74,92].map((height,index) => <span key={index} className="risk-bar w-full rounded-t-sm bg-[#7c56d9]" style={{ height: `${height}%`, animationDelay: `${index*60}ms` }} />)}</div><div className="rounded-lg border border-[#dfe4dc] bg-white p-4"><div className="text-[8px] text-[#718078]">Risk score</div><div className="mt-3 text-[28px] font-semibold">83</div><div className="mt-1 rounded-full bg-[#fff0ec] px-2 py-1 text-center font-mono text-[8px] text-[#c84f38]">HIGH</div></div></div>
                    )}
                    {integrationStep === 3 && (
                      <div className="mt-6 grid grid-cols-3 gap-3">{[['Decision','Blocked'],['Reason','New device'],['Webhook','Sent']].map(([label,value]) => <div key={label} className="rounded-lg border border-[#e2e6e2] bg-[#fafbfa] p-4"><div className="text-[8px] text-[#718078]">{label}</div><div className="mt-4 text-[11px] font-semibold">{value}</div></div>)}</div>
                    )}

                    <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between border-t border-[#e7ebe7] pt-4"><button type="button" onClick={() => setIntegrationStep((value) => Math.max(0, value - 1))} disabled={integrationStep === 0} className="rounded-md border border-[#dfe4dc] px-3 py-2 text-[9px] font-semibold text-[#526359] disabled:opacity-40">Previous</button><div className="h-1.5 w-40 overflow-hidden rounded-full bg-[#edf0f3]"><div className="h-full rounded-full bg-[#7c56d9] transition-all duration-700" style={{ width: `${(integrationStep + 1) * 25}%` }} /></div><button type="button" onClick={() => setIntegrationStep((value) => Math.min(integrationSteps.length - 1, value + 1))} disabled={integrationStep === integrationSteps.length - 1} className="rounded-md bg-[#080910] px-3 py-2 text-[9px] font-semibold text-white disabled:opacity-40">Next</button></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="border-y border-[#dfe4dc] bg-white px-6 py-24">
          <div className="mx-auto max-w-[1180px]">
            <div className="grid items-end gap-8 md:grid-cols-[1fr_380px]">
              <div>
                <div className="font-mono text-[9px] uppercase tracking-[0.14em] text-[#718078]">Model operations</div>
                <h2 className="mt-3 max-w-[720px] text-[42px] font-semibold leading-[1.02] tracking-[-0.04em]">Trained on real patterns. Designed for human review.</h2>
              </div>
              <p className="mb-1 text-[14px] leading-6 text-[#637068]">This demo trained a Random Forest on the Kaggle credit-card benchmark. In production, retraining should use governed, approved and reviewed customer outcomes, not synthetic demo events, with the same explainable rule layer.</p>
            </div>

            <div className="mt-10 grid gap-5 lg:grid-cols-[1fr_330px]">
              <div className="model-panel rounded-2xl border p-5">
                <div className="flex items-center justify-between">
                  <div><div className="text-[13px] font-semibold">Model performance</div><div className="mt-1 text-[11px] text-[#718078]">Random Forest · test dataset</div></div>
                  <span className="model-status rounded-full px-3 py-1.5 font-mono text-[8px]">VALIDATED</span>
                </div>
                <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {[
                    ['0.96', 'Precision'], ['0.80', 'Recall'], ['0.87', 'F1 score'], ['0.962', 'ROC-AUC'],
                  ].map(([value, label]) => (
                    <div key={label} className="model-metric rounded-xl border p-4"><div className="text-[22px] font-semibold tracking-[-0.04em]">{value}</div><div className="mt-1 text-[9px] text-[#718078]">{label}</div></div>
                  ))}
                </div>
                <div className="mt-6 h-[240px] rounded-lg border border-[#e1e6df] bg-[#fbfcfb] p-5">
                  <div className="flex h-full items-end gap-3">
                    {[44,58,52,69,63,78,72,88,83,94,89,96].map((height, index) => (
                      <div key={index} className="flex h-full flex-1 items-end">
                        <span className="training-bar w-full rounded-t-sm bg-[#7c56d9]" style={{ '--training-height': `${height}%`, animationDelay: `${index * 80}ms` }} />
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="ai-investigation-card relative overflow-hidden rounded-2xl border p-5 text-white">
                <div className="flex items-center justify-between"><div className="font-mono text-[8px] uppercase tracking-[0.14em] text-[#d6dae2]">AI investigation</div><span className="ai-live-dot h-1.5 w-1.5 rounded-full bg-[#ef6a47]" /></div>
                <div className="mt-8 text-[28px] font-semibold tracking-[-0.03em]">Explain every alert.</div>
                <p className="mt-3 text-[13px] leading-6 text-[#c1ccc5]">Ranked evidence, plain-language summaries and recommended analyst actions.</p>
                <div className="mt-8 space-y-2">
                  {[
                    ['Risk summary', 'Generated'],
                    ['Device evidence', 'Matched'],
                    ['Travel anomaly', 'Confirmed'],
                    ['Next action', 'Review'],
                  ].map(([label, value]) => (
                    <div key={label} className="flex items-center justify-between rounded-md border border-white/10 bg-white/[0.04] px-3 py-3"><span className="text-[10px] text-[#bdc8c1]">{label}</span><span className="font-mono text-[9px] text-white">{value}</span></div>
                  ))}
                </div>
                <button type="button" onClick={onOpenDashboard} className="mt-5 w-full rounded-md bg-white px-4 py-3 text-[12px] font-semibold text-[#15171a]">Open risk assistant</button>
              </div>
            </div>
          </div>
        </section>

        <section className="border-b border-[#dfe4dc] bg-white px-6 py-24">
          <div className="mx-auto max-w-[1180px]">
            <div className="grid items-end gap-8 md:grid-cols-[1fr_380px]">
              <div><div className="font-mono text-[9px] uppercase tracking-[0.14em] text-[#718078]">Why Sentinel</div><h2 className="mt-3 max-w-[760px] text-[42px] font-semibold leading-[1.02] tracking-[-0.04em]">More context than point tools. Less friction than legacy systems.</h2></div>
              <p className="mb-1 text-[14px] leading-6 text-[#637068]">Sentinel combines rule transparency, ML probability and analyst workflow instead of forcing teams to connect separate products.</p>
            </div>
            <div className="mt-10 grid overflow-hidden rounded-xl border border-[#dfe4dc] md:grid-cols-4">
              {[
                ['Capability', 'Sentinel', 'Point tools', 'Legacy stack'],
                ['Explainable decisions', 'Included', 'Limited', 'Custom'],
                ['ML + rules together', 'Included', 'Often separate', 'Complex'],
                ['Live analyst workflow', 'Included', 'Add-on', 'Fragmented'],
                ['Fast integration', 'API-first', 'Varies', 'Months'],
              ].map((row, rowIndex) => (
                <div key={row[0]} className={`contents ${rowIndex === 0 ? 'font-mono text-[9px] uppercase tracking-[0.12em]' : 'text-[12px]'}`}>
                  {row.map((cell, cellIndex) => <div key={`${row[0]}-${cellIndex}`} className={`border-b border-r border-[#edf0ec] px-4 py-4 ${rowIndex === 0 ? 'bg-[#f4f5f7] text-[#718078]' : cellIndex === 1 ? 'bg-[#f1ecff] font-semibold text-[#15171a]' : 'bg-white text-[#637068]'}`}>{cell}</div>)}
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="industries" className="border-b border-[#dde2e7] bg-[#f5f6f7] px-6 py-24">
          <div className="mx-auto max-w-[1180px]"><div className="grid items-end gap-8 md:grid-cols-[1fr_360px]"><div><div className="font-mono text-[9px] uppercase tracking-[0.14em] text-[#718078]">Industries</div><h2 className="mt-3 max-w-[760px] text-[42px] font-semibold leading-[1.02] tracking-[-0.04em]">Built for risk teams with different operating realities.</h2></div><p className="mb-1 text-[13px] leading-6 text-[#637068]">Use one explainable risk layer across onboarding, payments and customer operations.</p></div>
            <div className="mt-10 grid gap-4 md:grid-cols-3">
              {[
                { title: 'Fintech', eyebrow: 'Digital banking', copy: 'Separate fraud risk from credit risk without slowing legitimate account activity.', value: 5, suffix: '% approval growth', icon: Building2 },
                { title: 'Payments', eyebrow: 'Merchant operations', copy: 'Protect payment activity across merchants, devices and checkout methods.', value: 500, suffix: '+ methods', icon: CreditCard },
                { title: 'Retail', eyebrow: 'Customer protection', copy: 'Reduce account abuse and unnecessary review while keeping customers moving.', value: 70, suffix: '% less review', icon: ShoppingBag },
              ].map((item) => {
                const Icon = item.icon
                return (
                  <article key={item.title} className="industry-card group relative min-h-[300px] overflow-hidden rounded-none bg-white p-7">
                    <div className="industry-card-glow" />
                    <div className="relative flex items-center justify-between">
                      <div>
                        <div className="font-mono text-[8px] uppercase tracking-[0.16em] text-[#718078]">{item.eyebrow}</div>
                        <div className="mt-2 text-[15px] font-semibold text-[#17201b]">{item.title}</div>
                      </div>
                      <div className="industry-icon grid h-10 w-10 place-items-center rounded-full"><Icon size={17} strokeWidth={1.7} /></div>
                    </div>
                    <div className="relative mt-12"><AnimatedMetric value={item.value} suffix={item.suffix} className="industry-metric block text-[38px] font-semibold leading-none tracking-[-0.05em]" /></div>
                    <p className="relative mt-5 max-w-[280px] text-[13px] leading-6 text-[#637068]">{item.copy}</p>
                    <div className="industry-link relative mt-6 flex items-center gap-2 text-[10px] font-semibold"><span>Explore use case</span><span className="transition-transform group-hover:translate-x-1">→</span></div>
                  </article>
                )
              })}
            </div>
          </div>
        </section>

        <section id="results" className="px-6 py-20"><div className="results-shell mx-auto max-w-[1180px] overflow-hidden rounded-3xl"><div className="results-grid relative grid min-h-[280px] items-center gap-8 px-8 py-10 md:grid-cols-[1fr_280px] md:px-12"><div className="relative"><div className="font-mono text-[9px] uppercase tracking-[0.16em] text-[#718078]">Fraud operations</div><h2 className="mt-4 max-w-[700px] text-[44px] font-semibold leading-[1.02] tracking-[-0.04em]">Give analysts context.<br /><span className="results-accent">Not just another alert.</span></h2></div><div className="relative flex flex-col gap-3"><div className="results-status rounded-xl border px-4 py-3"><div className="text-[9px] text-[#718078]">Review workspace</div><div className="mt-2 flex items-center gap-2 text-[12px] font-semibold"><span className="h-2 w-2 rounded-full bg-[#7c56d9]" />Live monitoring ready</div></div><button type="button" onClick={onOpenDashboard} className="results-button flex items-center justify-between rounded-xl px-5 py-4 text-[12px] font-semibold"><span>Open live dashboard</span><ArrowRight size={15} /></button></div></div></div></section>
      </main>

      <footer className="border-t border-[#e1e4e8] px-6 py-8"><div className="mx-auto flex max-w-[1180px] justify-between font-mono text-[9px] uppercase tracking-[0.12em] text-[#718078]"><span>© 2026 Sentinel</span><span>Fraud Risk Operations</span></div></footer>
      <GuestAgent onOpenDashboard={onOpenDashboard} />
    </div>
  )
}

function DemoProductScreen({ screen, heroTransaction, heroQueue, chartTransactions }) {
  const bars = chartTransactions.length ? chartTransactions : [{ riskScore: 0.12 }, { riskScore: 0.18 }, { riskScore: 0.09 }, { riskScore: 0.24 }, { riskScore: 0.15 }, { riskScore: 0.31 }, { riskScore: 0.22 }, { riskScore: 0.36 }]

  return (
    <div className="demo-product-frame absolute inset-0 overflow-hidden rounded-xl border border-[#ccd6ce] bg-[#fbfcfb] shadow-[0_28px_70px_rgba(42,63,52,0.14)]">
      <div className="flex h-12 items-center justify-between border-b border-[#e3e7e2] px-4">
        <div className="flex gap-1.5"><span className="h-2 w-2 rounded-full bg-[#d66a5d]" /><span className="h-2 w-2 rounded-full bg-[#d2a84b]" /><span className="h-2 w-2 rounded-full bg-[#65a47c]" /></div>
        <span className="font-mono text-[8px] uppercase tracking-[0.14em] text-[#7a877e]">Sentinel risk console</span>
        <span className="flex items-center gap-1.5 font-mono text-[8px] text-[#7c56d9]"><span className="live-dot h-1.5 w-1.5 rounded-full bg-[#7c56d9]" />LIVE</span>
      </div>

      {screen === 0 && (
        <div key="case" className="demo-screen-enter grid h-[418px] grid-cols-[150px_1fr]">
          <div className="border-r border-[#e3e7e2] p-3">
            <div className="mb-3 font-mono text-[8px] uppercase tracking-[0.12em] text-[#8a968e]">Review queue</div>
            {(heroQueue.length ? heroQueue : [{ _id: 'waiting1', riskScore: 0, status: 'ok' }]).map((transaction) => (
              <div key={transaction._id} className="mb-2 rounded-md border border-[#e2e7e1] bg-white p-3">
                <div className="flex justify-between"><span className="font-mono text-[8px] text-[#718078]">{transaction._id?.slice(-8) || 'WAITING'}</span><span className={`h-1.5 w-1.5 rounded-full ${transaction.status === 'high' ? 'bg-[#d66a5d]' : transaction.status === 'med' ? 'bg-[#d2a84b]' : 'bg-[#65a47c]'}`} /></div>
                <div className="mt-2 flex items-end justify-between"><span className="text-[13px] font-semibold">{Math.round((transaction.riskScore || 0) * 100)}</span><span className="text-[7px] text-[#8a968e]">RISK</span></div>
              </div>
            ))}
          </div>
          <div className="relative overflow-hidden p-5">
            <div className="flex items-start justify-between"><div><div className="font-mono text-[8px] uppercase tracking-[0.12em] text-[#718078]">Transaction risk</div><div className="mt-1 text-3xl font-semibold">{heroTransaction ? Math.round(heroTransaction.riskScore * 100) : '83'}</div></div><span className="rounded-full bg-[#fff0ec] px-3 py-1.5 font-mono text-[8px] text-[#c84f38]">{heroTransaction?.status === 'high' ? 'HIGH RISK' : 'HIGH RISK'}</span></div>
            <div className="mt-5 grid grid-cols-[180px_1fr] gap-4">
              <div className="grid h-32 place-items-center rounded-lg border border-[#e2e7e1] bg-white"><div className="relative grid h-24 w-24 place-items-center rounded-full border-[8px] border-[#edf0ed] border-t-[#d65e50] border-l-[#d65e50] -rotate-45"><div className="rotate-45 text-center"><div className="text-xl font-semibold">{heroTransaction ? Math.round(heroTransaction.riskScore * 100) : 83}</div><div className="text-[7px] text-[#718078]">RISK</div></div></div></div>
              <div className="grid grid-cols-2 gap-2"><MiniSignal label="Amount" value={heroTransaction ? `₹${heroTransaction.amount.toLocaleString()}` : '₹57,520'} /><MiniSignal label="Location" value={heroTransaction?.location || 'Mumbai, IN'} /><MiniSignal label="Merchant" value={heroTransaction?.merchant || 'Flipkart'} /><MiniSignal label="Status" value={heroTransaction?.status === 'high' ? 'High risk' : 'High risk'} /></div>
            </div>
            <div className="mt-4"><div className="text-[10px] font-semibold">Risk reasons</div><div className="mt-2 grid grid-cols-2 gap-2"><div className="rounded-md border border-[#e2e7e1] p-2 text-[8px] text-[#637068]">Impossible travel</div><div className="rounded-md border border-[#e2e7e1] p-2 text-[8px] text-[#637068]">Rapid transactions</div></div></div>
          </div>
        </div>
      )}

      {screen === 1 && (
        <div key="graph" className="demo-screen-enter h-[418px] p-5">
          <div className="flex items-start justify-between"><div><div className="font-mono text-[8px] uppercase tracking-[0.12em] text-[#718078]">Live transaction volume</div><h3 className="mt-1 text-xl font-semibold">Risk distribution</h3></div><div className="flex items-center gap-3 text-[8px] text-[#718078]"><span>High</span><span>Medium</span><span>Normal</span></div></div>
          <div className="mt-6 flex h-[280px] items-end gap-3 border-b border-l border-[#e1e6e1] px-4 pb-0">
            {bars.map((transaction, index) => {
              const risk = Math.max(12, Math.round((transaction.riskScore || 0.15) * 100))
              const status = transaction.status || (index % 5 === 0 ? 'high' : index % 3 === 0 ? 'med' : 'ok')
              const color = status === 'high' ? '#d65e50' : status === 'med' ? '#d2a84b' : '#65a47c'
              return <div key={index} className="flex h-full flex-1 items-end"><span className="risk-bar w-full rounded-t-sm" style={{ height: `${risk}%`, backgroundColor: color, animationDelay: `${index * 70}ms` }} /></div>
            })}
          </div>
          <div className="mt-3 flex justify-between font-mono text-[8px] text-[#718078]"><span>10:20</span><span>10:25</span><span>10:30</span><span>10:35</span><span>10:40</span></div>
        </div>
      )}

      {screen === 2 && (
        <div key="agent" className="demo-screen-enter grid h-[418px] grid-cols-[150px_1fr]">
          <div className="border-r border-[#e3e7e2] bg-[#fafbfa] p-3"><div className="font-mono text-[8px] uppercase tracking-[0.12em] text-[#718078]">Agents</div>{['Sentinel AI','Rule Assistant','Data Analyst'].map((agent, index) => <div key={agent} className={`mt-2 rounded-md px-3 py-3 text-[9px] ${index === 0 ? 'bg-white font-semibold shadow-sm' : 'text-[#637068]'}`}>{agent}</div>)}</div>
          <div className="flex flex-col p-5"><div className="flex items-center justify-between border-b border-[#e7ebe7] pb-3"><div><div className="text-[12px] font-semibold">Sentinel AI</div><div className="mt-1 font-mono text-[8px] text-[#718078]">Streaming · v2.1.0</div></div><span className="rounded-md bg-[#f1ecff] px-2 py-1 font-mono text-[8px] text-[#7c56d9]">Analyzing</span></div>
            <div className="flex-1 py-5"><div className="max-w-[360px] rounded-lg border border-[#e2e6e2] p-3 text-[10px] leading-5 text-[#526359]">The high-risk transaction shows impossible travel, a new device and rapid transaction activity. Review the linked account history before blocking.</div></div>
            <div className="flex h-10 items-center rounded-lg border border-[#dfe4dc] px-3 text-[9px] text-[#718078]">Ask about alerts, rules, or the queue...<span className="ml-auto grid h-7 w-7 place-items-center rounded-md bg-[#080910] text-[9px] text-white">→</span></div>
          </div>
        </div>
      )}
    </div>
  )
}

function AnimatedMetric({ value, prefix = '', suffix = '', className = '' }) {
  const [display, setDisplay] = useState(0)
  const ref = useRef(null)

  useEffect(() => {
    const node = ref.current
    if (!node) return
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      const startedAt = performance.now()
      const duration = 1400
      const animate = (now) => {
        const progress = Math.min((now - startedAt) / duration, 1)
        const eased = 1 - Math.pow(1 - progress, 3)
        setDisplay(Math.round(value * eased))
        if (progress < 1) requestAnimationFrame(animate)
      }
      requestAnimationFrame(animate)
      observer.disconnect()
    }, { threshold: 0.35 })
    observer.observe(node)
    return () => observer.disconnect()
  }, [value])

  const separator = suffix.startsWith('%') || suffix.startsWith('+') ? '' : ' '
  return <span ref={ref} className={className}>{prefix}{display.toLocaleString()}{separator}{suffix}</span>
}

function Metric({ value, label }) { return <div><div className="text-[18px] font-semibold">{value}</div><div className="mt-1 text-[9px] text-[#718078]">{label}</div></div> }
function MiniSignal({ label, value }) { return <div className="rounded-md border border-[#e2e7e1] bg-[#fbfcfb] px-2 py-2"><div className="text-[8px] text-[#718078]">{label}</div><div className="mt-1 text-[9px] font-semibold">{value}</div></div> }
