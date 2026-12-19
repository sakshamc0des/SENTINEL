import { useEffect, useState } from 'react'
import SentinelLogo from './SentinelLogo'

const lifecycle = [
  {
    number: '01',
    title: 'Pre-onboarding',
    copy: 'Screen the identity, device and digital footprint the moment a user begins a signup.',
    focus: 'First signal',
  },
  {
    number: '02',
    title: 'Onboarding',
    copy: 'Combine document, liveness and behavior checks without slowing trusted users.',
    focus: 'Identity context',
  },
  {
    number: '03',
    title: 'Activity monitoring',
    copy: 'Learn normal behavior and surface linked accounts, devices or unusual actions.',
    focus: 'Behavior drift',
  },
  {
    number: '04',
    title: 'Payments',
    copy: 'Score every payment with merchant, amount, velocity and machine-learning context.',
    focus: 'Live decision',
  },
  {
    number: '05',
    title: 'Investigations',
    copy: 'Give analysts a single case view with ranked evidence and recommended actions.',
    focus: 'Case clarity',
  },
  {
    number: '06',
    title: 'Reporting',
    copy: 'Record decisions, outcomes and model performance for review and compliance.',
    focus: 'Audit trail',
  },
]

const industries = [
  {
    name: 'Fintech',
    metric: '5%',
    label: 'growth in loan approvals',
    copy: 'Separate credit risk from fraud risk, so legitimate customers move faster.',
  },
  {
    name: 'Payments',
    metric: '500+',
    label: 'payment methods protected',
    copy: 'Detect linked fraud across merchants, accounts and payment instruments.',
  },
  {
    name: 'Retail',
    metric: '70%',
    label: 'less manual review',
    copy: 'Stop account abuse and refund fraud without punishing genuine shoppers.',
  },
]

export default function SentinelLanding({ onOpenDashboard }) {
  const [activeLifecycle, setActiveLifecycle] = useState(0)
  const [activeIndustry, setActiveIndustry] = useState(0)

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveLifecycle((value) => (value + 1) % lifecycle.length)
    }, 3800)

    const sections = document.querySelectorAll('.sentinel-page section')
    sections.forEach((section) => section.classList.add('sentinel-reveal-section'))
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) entry.target.classList.add('is-visible')
      })
    }, { threshold: 0.12 })
    sections.forEach((section) => observer.observe(section))

    return () => {
      window.clearInterval(timer)
      observer.disconnect()
    }
  }, [])

  const activeStage = lifecycle[activeLifecycle]
  const activeMarket = industries[activeIndustry]

  return (
    <div className="sentinel-page min-h-screen overflow-hidden bg-[#f7f8f5] text-[#17201b]">
      <header className="fixed inset-x-0 top-0 z-50 border-b border-[#dfe4dc] bg-[#f7f8f5]/92 backdrop-blur-xl">
        <div className="mx-auto flex h-[72px] max-w-[1240px] items-center justify-between px-6">
          <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="flex items-center gap-3">
            <SentinelLogo className="h-10 w-10" />
            <span className="text-left">
              <span className="block text-[16px] font-semibold leading-none">Sentinel</span>
              <span className="mt-1 block font-mono text-[8px] uppercase tracking-[0.18em] text-[#718078]">Risk Operations</span>
            </span>
          </button>

          <nav className="hidden items-center gap-8 text-[13px] font-medium text-[#59665e] lg:flex">
            <a className="transition hover:text-[#18382c]" href="#platform">Platform</a>
            <a className="transition hover:text-[#18382c]" href="#lifecycle">Solutions</a>
            <a className="transition hover:text-[#18382c]" href="#industries">Industries</a>
            <a className="transition hover:text-[#18382c]" href="#results">Results</a>
          </nav>

          <div className="flex items-center gap-2">
            <button type="button" onClick={onOpenDashboard} className="hidden rounded-full px-4 py-2 text-[13px] font-semibold text-[#43544a] sm:block">Sign in</button>
            <button type="button" onClick={onOpenDashboard} className="rounded-full bg-[#18382c] px-5 py-2.5 text-[13px] font-semibold text-white shadow-[0_8px_24px_rgba(24,56,44,0.12)] transition hover:-translate-y-0.5 hover:bg-[#10291f]">Open console <span className="ml-1">→</span></button>
          </div>
        </div>
      </header>

      <main>
        <section className="relative min-h-[760px] pt-[72px]">
          <div className="sentinel-grid pointer-events-none absolute inset-0 opacity-55" />
          <div className="sentinel-orbit absolute left-1/2 top-[48%] h-[620px] w-[620px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#dfe5dc]" />
          <div className="mx-auto grid min-h-[688px] max-w-[1240px] items-center gap-10 px-6 py-16 lg:grid-cols-[0.78fr_1.22fr]">
            <div className="relative z-10 animate-sentinel-reveal">
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#ccd7cf] bg-white px-3 py-1.5 font-mono text-[9px] uppercase tracking-[0.16em] text-[#526359]">
                <span className="sentinel-live-dot h-1.5 w-1.5 rounded-full bg-[#2f8060]" /> Live decision intelligence
              </div>
              <h1 className="sentinel-display max-w-[620px] text-[52px] font-semibold leading-[0.96] tracking-[-0.06em] md:text-[74px]">
                Stop fraud.<br />Control friction.
              </h1>
              <p className="mt-7 max-w-[520px] text-[17px] leading-7 text-[#637068]">
                Sentinel connects transaction behavior, machine learning and explainable rules in one real-time risk platform.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <button type="button" onClick={onOpenDashboard} className="rounded-full bg-[#18382c] px-6 py-3.5 text-[13px] font-semibold text-white transition hover:-translate-y-0.5">View live monitor</button>
                <a href="#platform" className="rounded-full border border-[#bdc8bf] bg-white px-6 py-3.5 text-[13px] font-semibold text-[#31503f] transition hover:border-[#83978a]">Explore the platform</a>
              </div>
              <div className="mt-10 flex gap-9 border-t border-[#dde4dc] pt-5">
                <Metric value="0.96" label="Precision" />
                <Metric value="80%" label="Fraud recall" />
                <Metric value="<1s" label="Signal score" />
              </div>
            </div>

            <div className="relative z-10 h-[520px] max-w-[760px] lg:justify-self-end">
              <div className="sentinel-ambient absolute right-[8%] top-[8%] h-44 w-44 rounded-full bg-[#b9cabf]/45 blur-3xl" />
              <div className="sentinel-product absolute inset-x-[6%] top-[9%] h-[390px] overflow-hidden rounded-[18px] border border-[#ccd5cc] bg-white/92 shadow-[0_34px_90px_rgba(54,74,62,0.16)] backdrop-blur">
                <div className="flex h-12 items-center justify-between border-b border-[#e3e7e1] px-5">
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full border border-[#bac6bc]" /><span className="h-2 w-2 rounded-full border border-[#bac6bc]" /><span className="h-2 w-2 rounded-full border border-[#bac6bc]" />
                  </div>
                  <span className="font-mono text-[8px] uppercase tracking-[0.16em] text-[#7b8880]">Sentinel decision console</span>
                  <span className="flex items-center gap-1.5 font-mono text-[8px] text-[#52705f]"><span className="sentinel-live-dot h-1.5 w-1.5 rounded-full bg-[#2f8060]" />LIVE</span>
                </div>
                <div className="grid h-[338px] grid-cols-[170px_1fr]">
                  <div className="border-r border-[#e3e7e1] p-4">
                    <span className="mb-5 block font-mono text-[8px] uppercase tracking-[0.14em] text-[#98a29a]">Risk queue</span>
                    {[['TX-82941', '83', true], ['TX-82935', '74', true], ['TX-82929', '31', false], ['TX-82918', '18', false]].map(([id, score, risk]) => (
                      <div key={id} className="mb-2 rounded-md border border-[#e2e7e1] bg-[#fafbf9] p-3">
                        <div className="flex items-center justify-between"><span className="font-mono text-[9px] text-[#718078]">{id}</span><span className={`h-1.5 w-1.5 rounded-full ${risk ? 'bg-[#d65e50]' : 'bg-[#d2a84b]'}`} /></div>
                        <div className="mt-2 flex items-end justify-between"><span className="text-[12px] font-semibold">{score}</span><span className="text-[8px] text-[#8b978f]">RISK</span></div>
                      </div>
                    ))}
                  </div>
                  <div className="relative p-5">
                    <div className="sentinel-scan absolute inset-x-0 h-20 bg-gradient-to-b from-transparent via-[#6e9a80]/10 to-transparent" />
                    <div className="flex items-start justify-between">
                      <div><span className="font-mono text-[8px] uppercase tracking-[0.14em] text-[#8b978f]">Transaction score</span><div className="mt-1 text-3xl font-semibold">83</div></div>
                      <span className="rounded-full bg-[#fdeceb] px-3 py-1.5 font-mono text-[8px] text-[#b84a40]">HIGH RISK</span>
                    </div>
                    <div className="mt-6 h-[190px] rounded-lg border border-[#e2e7e1] bg-[#fbfcfa] p-4">
                      <div className="flex h-full items-end gap-2">
                        {[28, 38, 32, 48, 41, 62, 54, 76, 68, 88, 72, 94].map((height, index) => <span key={index} className="sentinel-bar w-full rounded-t-sm bg-[#5f8b72]" style={{ '--bar-height': `${height}%`, animationDelay: `${index * 90}ms` }} />)}
                      </div>
                    </div>
                    <div className="mt-4 grid grid-cols-3 gap-2">
                      <Signal label="Device" value="New" />
                      <Signal label="Travel" value="Impossible" />
                      <Signal label="Amount" value="Elevated" />
                    </div>
                  </div>
                </div>
              </div>

              <div className="sentinel-float-card absolute -right-1 bottom-[38px] w-[210px] rounded-xl border border-[#ccd5cc] bg-white p-4 shadow-[0_18px_50px_rgba(54,74,62,0.14)]">
                <div className="flex items-center justify-between"><span className="font-mono text-[8px] uppercase text-[#718078]">Why this alert</span><span className="text-[#b84a40]">●</span></div>
                <div className="mt-3 space-y-2">
                  <Reason text="New device detected" />
                  <Reason text="Impossible travel" />
                  <Reason text="Rapid transaction sequence" />
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="border-y border-[#dfe4dc] bg-white">
          <div className="mx-auto flex max-w-[1240px] items-center justify-between px-6 py-5">
            <span className="font-mono text-[8px] uppercase tracking-[0.18em] text-[#718078]">Built for</span>
            <div className="flex flex-1 flex-wrap items-center justify-between gap-6 pl-8 text-[12px] font-semibold text-[#7e8a82]">
              <span>FINTECH</span><span>PAYMENTS</span><span>MARKETPLACE</span><span>BANKING</span><span>RETAIL</span>
            </div>
          </div>
        </section>

        <section id="platform" className="bg-[#f7f8f5] px-6 py-28">
          <div className="mx-auto max-w-[1240px]">
            <div className="grid items-end gap-8 md:grid-cols-[1fr_360px]">
              <div><Eyebrow>Explore the platform</Eyebrow><h2 className="sentinel-display mt-4 max-w-[760px] text-[44px] font-semibold leading-[1] tracking-[-0.045em] md:text-[58px]">One platform. One data foundation.</h2></div>
              <p className="mb-2 text-[15px] leading-7 text-[#637068]">Launch in days, then scale risk and compliance across every customer interaction.</p>
            </div>
            <div className="mt-14 grid gap-4 lg:grid-cols-3">
              {[
                ['01', 'Fraud prevention', 'Stop account abuse and payment fraud with ML and explainable rules.'],
                ['02', 'Risk operations', 'Give every analyst one queue, shared context and traceable decisions.'],
                ['03', 'Identity verification', 'Connect digital footprint, device and behavior before onboarding.'],
              ].map(([number, title, copy], index) => (
                <article key={number} className="sentinel-card group rounded-[14px] border border-[#dfe4dc] bg-white p-6">
                  <div className="flex items-center justify-between"><span className="font-mono text-[9px] text-[#718078]">{number}</span><span className="text-[#718078] transition group-hover:translate-x-1">↗</span></div>
                  <div className="sentinel-mini-ui mt-8 h-48 overflow-hidden rounded-lg border border-[#e2e7e1] bg-[#fafbf9] p-4">
                    {index === 0 && <MiniBars />}
                    {index === 1 && <MiniQueue />}
                    {index === 2 && <MiniIdentity />}
                  </div>
                  <h3 className="mt-6 text-xl font-semibold">{title}</h3><p className="mt-3 text-[14px] leading-6 text-[#637068]">{copy}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="lifecycle" className="border-y border-[#dfe4dc] bg-white px-6 py-28">
          <div className="mx-auto max-w-[1240px]">
            <div className="grid gap-12 lg:grid-cols-[290px_1fr]">
              <div><Eyebrow>End-to-end protection</Eyebrow><h2 className="sentinel-display mt-4 text-[42px] font-semibold leading-[1.02] tracking-[-0.04em]">Protect revenue at every step.</h2></div>
              <div className="overflow-hidden rounded-[16px] border border-[#dfe4dc] bg-[#f8faf7]">
                <div className="grid lg:grid-cols-[220px_1fr]">
                  <div className="border-b border-[#dfe4dc] p-3 lg:border-b-0 lg:border-r">
                    {lifecycle.map((stage, index) => (
                      <button key={stage.number} type="button" onClick={() => setActiveLifecycle(index)} className={`sentinel-lifecycle-item flex w-full items-center gap-3 rounded-md px-3 py-3 text-left text-[13px] transition ${activeLifecycle === index ? 'active bg-[#18382c] text-white' : 'text-[#526359] hover:bg-white'}`}>
                        <span className="font-mono text-[8px] opacity-70">{stage.number}</span><span>{stage.title}</span>
                      </button>
                    ))}
                  </div>
                  <div key={activeStage.number} className="sentinel-stage min-h-[430px] p-8 lg:p-10">
                    <div className="flex items-start justify-between"><div><Eyebrow>{activeStage.focus}</Eyebrow><h3 className="mt-3 text-[28px] font-semibold">{activeStage.title}</h3></div><span className="rounded-full border border-[#cfd8d1] bg-white px-3 py-1.5 font-mono text-[8px] text-[#526359]">LIVE SIGNAL</span></div>
                    <p className="mt-4 max-w-[500px] text-[14px] leading-6 text-[#637068]">{activeStage.copy}</p>
                    <div className="relative mt-12 h-[240px] overflow-hidden rounded-xl border border-[#dfe4dc] bg-white p-5">
                      <div className="sentinel-flow-line absolute left-[12%] right-[12%] top-1/2 h-px bg-[#cad5cd]" />
                      {[['Identity', 'checked'], ['Device', 'matched'], ['Behavior', 'scored'], ['Decision', 'ready']].map(([title, status], index) => (
                        <div key={title} className="sentinel-flow-node absolute top-[50%] -translate-y-1/2" style={{ left: `${12 + index * 25}%` }}>
                          <div className="grid h-14 w-14 place-items-center rounded-full border border-[#bdcabf] bg-white text-[12px] font-semibold shadow-sm">{index + 1}</div>
                          <div className="mt-3 w-20 text-center"><div className="text-[11px] font-semibold">{title}</div><div className="mt-1 text-[8px] text-[#718078]">{status}</div></div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-[#18382c] px-6 py-28 text-white">
          <div className="mx-auto max-w-[1240px]">
            <div className="grid items-start gap-12 lg:grid-cols-[360px_1fr]">
              <div><Eyebrow dark>Why Sentinel</Eyebrow><h2 className="sentinel-display mt-4 text-[44px] font-semibold leading-[1.02] tracking-[-0.045em]">Deeper context. Faster decisions.</h2></div>
              <div className="grid gap-px overflow-hidden rounded-[14px] border border-white/10 bg-white/10 md:grid-cols-3">
                {[
                  ['Data', 'One behavioral view', 'Bring transaction, device and risk signals together instead of managing scattered tools.'],
                  ['Control', 'Rules and AI together', 'Tune thresholds and inspect exactly what influenced every score.'],
                  ['Speed', 'From event to action', 'Move from transaction capture to review or escalation in seconds.'],
                ].map(([tag, title, copy]) => (
                  <article key={tag} className="min-h-[260px] bg-[#18382c] p-7"><div className="font-mono text-[8px] uppercase tracking-[0.16em] text-[#a9bdae]">{tag}</div><h3 className="mt-16 text-lg font-semibold">{title}</h3><p className="mt-3 text-[13px] leading-6 text-[#bdc8c1]">{copy}</p></article>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section id="industries" className="bg-white px-6 py-28">
          <div className="mx-auto max-w-[1240px]">
            <div className="grid gap-8 md:grid-cols-[1fr_440px]"><div><Eyebrow>Built for your industry</Eyebrow><h2 className="sentinel-display mt-4 max-w-[720px] text-[44px] font-semibold leading-[1.02] tracking-[-0.045em] md:text-[56px]">Risk looks different everywhere.</h2></div><div className="flex flex-wrap items-end gap-2 md:justify-end">{industries.map((industry, index) => <button key={industry.name} type="button" onClick={() => setActiveIndustry(index)} className={`rounded-full border px-4 py-2 text-[12px] ${activeIndustry === index ? 'border-[#18382c] bg-[#18382c] text-white' : 'border-[#dfe4dc] text-[#526359] hover:border-[#adbab0]'}`}>{industry.name}</button>)}</div></div>
            <div key={activeMarket.name} className="sentinel-stage mt-12 grid overflow-hidden rounded-[16px] border border-[#dfe4dc] md:grid-cols-[1fr_360px]">
              <div className="p-8 md:p-12"><div className="text-[12px] text-[#718078]">{activeMarket.name}</div><blockquote className="mt-16 max-w-[660px] text-[28px] font-semibold leading-[1.25] tracking-[-0.02em]">“{activeMarket.copy}”</blockquote><div className="mt-10 text-[12px] text-[#718078]">Sentinel risk operations</div></div>
              <div className="flex min-h-[300px] flex-col justify-end border-t border-[#dfe4dc] bg-[#f7f9f6] p-8 md:border-l md:border-t-0"><div className="text-[54px] font-semibold tracking-[-0.05em]">{activeMarket.metric}</div><div className="mt-2 max-w-[220px] text-[13px] leading-5 text-[#637068]">{activeMarket.label}</div></div>
            </div>
          </div>
        </section>

        <section id="results" className="border-t border-[#dfe4dc] bg-[#edf2ec] px-6 py-24">
          <div className="mx-auto flex max-w-[1240px] flex-col items-start justify-between gap-8 md:flex-row md:items-end"><div><Eyebrow>Fraud operations</Eyebrow><h2 className="sentinel-display mt-4 max-w-[760px] text-[44px] font-semibold leading-[1.02] tracking-[-0.045em] md:text-[58px]">Give every analyst context.<br />Not just another alert.</h2></div><button type="button" onClick={onOpenDashboard} className="shrink-0 rounded-full bg-[#18382c] px-7 py-4 text-[13px] font-semibold text-white transition hover:-translate-y-0.5">Open live dashboard <span className="ml-2">→</span></button></div>
        </section>
      </main>

      <footer className="border-t border-[#dfe4dc] bg-[#f7f8f5] px-6 py-12">
        <div className="mx-auto max-w-[1240px]">
          <div className="grid gap-10 md:grid-cols-5">{[['Platform','Fraud prevention','Rules & AI','Case management'],['Solutions','Payments','Retail','Fintech'],['Resources','Documentation','Case studies','Risk dictionary'],['Company','About','Security','Contact'],['Sentinel','Live console','Status','Privacy']].map(([heading,...links]) => <div key={heading}><div className="text-[13px] font-semibold">{heading}</div><div className="mt-4 space-y-2">{links.map((link) => <div key={link} className="text-[12px] text-[#718078]">{link}</div>)}</div></div>)}</div>
          <div className="mt-12 flex justify-between border-t border-[#dfe4dc] pt-6 font-mono text-[9px] uppercase tracking-[0.12em] text-[#718078]"><span>© 2026 Sentinel</span><span>Fraud Risk Operations</span></div>
        </div>
      </footer>
    </div>
  )
}

function Metric({ value, label }) { return <div><div className="text-[20px] font-semibold">{value}</div><div className="mt-1 text-[10px] text-[#718078]">{label}</div></div> }
function Eyebrow({ children, dark = false }) { return <div className={`font-mono text-[9px] uppercase tracking-[0.16em] ${dark ? 'text-[#b0beb5]' : 'text-[#718078]'}`}>{children}</div> }
function Signal({ label, value }) { return <div className="rounded-md border border-[#e2e7e1] bg-[#fafbf9] px-2 py-2"><div className="text-[8px] text-[#718078]">{label}</div><div className="mt-1 text-[9px] font-semibold">{value}</div></div> }
function Reason({ text }) { return <div className="flex items-center gap-2 text-[10px] text-[#637068]"><span className="h-1.5 w-1.5 rounded-full bg-[#d65e50]" />{text}</div> }
function MiniBars() { return <div className="flex h-full items-end gap-2">{[38,62,44,76,58,88,68].map((height,index) => <span key={index} className="w-full rounded-t-sm bg-[#758f7e]" style={{ height: `${height}%` }} />)}</div> }
function MiniQueue() { return <div className="space-y-2">{[['TX-118','83'],['TX-104','61'],['TX-097','28']].map(([id,score]) => <div key={id} className="flex items-center justify-between rounded-md border border-[#e2e7e1] bg-white px-3 py-3"><span className="font-mono text-[9px] text-[#718078]">{id}</span><span className="font-mono text-[10px]">{score}</span></div>)}</div> }
function MiniIdentity() { return <div className="grid h-full place-items-center"><div className="sentinel-identity-ring grid h-28 w-28 place-items-center rounded-full border border-[#bdcabf]"><div className="grid h-16 w-16 place-items-center rounded-full border border-[#d9e1da] font-mono text-[10px]">VERIFIED</div></div></div> }
