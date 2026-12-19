import SentinelLogo from './SentinelLogo'

export default function LandingPage({ onOpenDashboard }) {
  return (
    <div className="min-h-screen overflow-hidden bg-[#f7f9f6] text-[#17201b]">
      <header className="fixed inset-x-0 top-0 z-50 border-b border-[#dfe6e1] bg-[#fbfcfb]/90 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-[1180px] items-center justify-between px-6">
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="flex items-center gap-2.5 text-left"
          >
            <SentinelLogo className="h-9 w-9" />
            <span>
              <span className="block text-[15px] font-semibold leading-none">Sentinel</span>
              <span className="mt-1 block font-mono text-[9px] uppercase tracking-[0.14em] text-[#718078]">Risk Operations</span>
            </span>
          </button>

          <nav className="hidden items-center gap-7 text-sm text-[#5b685f] md:flex">
            <a href="#platform" className="transition hover:text-[#18382c]">Platform</a>
            <a href="#how-it-works" className="transition hover:text-[#18382c]">How it works</a>
            <a href="#results" className="transition hover:text-[#18382c]">Results</a>
          </nav>

          <button
            type="button"
            onClick={onOpenDashboard}
            className="rounded-md bg-[#18382c] px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-px hover:bg-[#10291f]"
          >
            Open console
          </button>
        </div>
      </header>

      <main className="pt-16">
        <section className="relative mx-auto grid min-h-[680px] max-w-[1180px] items-center gap-12 px-6 pb-16 pt-14 lg:grid-cols-[0.82fr_1.18fr] lg:pt-20">
          <div className="pointer-events-none absolute -left-40 top-32 h-72 w-72 rounded-full bg-[#1f6f50]/[0.06] blur-3xl" />
          <div>
            <div className="animate-sentinel-rise mb-5 inline-flex items-center gap-2 rounded-full border border-[#c9d6ce] bg-white px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[#526359]">
              <span className="animate-sentinel-pulse h-1.5 w-1.5 rounded-full bg-[#1f9d68]" />
              Live risk decisions
            </div>
            <h1 className="animate-sentinel-rise max-w-[650px] text-[48px] font-semibold leading-[0.98] tracking-[-0.055em] text-[#17201b] md:text-[68px]">
              Make every transaction decision with context.
            </h1>
            <p className="mt-7 max-w-[540px] text-[17px] leading-7 text-[#5b685f]">
              Sentinel combines machine-learning fraud scores with explainable behavioral rules, giving risk teams a clear reason behind every alert.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onOpenDashboard}
                className="rounded-md bg-[#18382c] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-[#10291f]"
              >
                View live monitor
              </button>
              <a
                href="#how-it-works"
                className="rounded-md border border-[#bdc9c1] bg-white px-5 py-3 text-sm font-semibold text-[#31503f] transition hover:border-[#8fa799]"
              >
                See how it works
              </a>
            </div>
            <div className="mt-8 flex gap-8 border-t border-[#dfe6e1] pt-5">
              <div>
                <div className="text-xl font-semibold">0.96</div>
                <div className="mt-1 text-xs text-[#7f8d84]">Model precision</div>
              </div>
              <div>
                <div className="text-xl font-semibold">80%</div>
                <div className="mt-1 text-xs text-[#7f8d84]">Fraud recall</div>
              </div>
              <div>
                <div className="text-xl font-semibold">4</div>
                <div className="mt-1 text-xs text-[#7f8d84]">Explainable rules</div>
              </div>
            </div>
          </div>

          <div className="animate-sentinel-float relative">
            <div className="overflow-hidden rounded-lg border border-[#cfd8d2] bg-white shadow-[0_32px_90px_rgba(31,54,42,0.14)]">
              <div className="flex h-11 items-center justify-between border-b border-[#e5ebe7] px-4">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-[#d66a5d]" />
                  <span className="h-2 w-2 rounded-full bg-[#d2a84b]" />
                  <span className="h-2 w-2 rounded-full bg-[#65a47c]" />
                </div>
                <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-[#7f9187]">Transaction monitor</span>
              </div>

              <div className="grid grid-cols-[1fr_190px]">
                <div className="relative overflow-hidden border-r border-[#e5ebe7] p-5">
                  <div className="animate-sentinel-scan pointer-events-none absolute inset-x-0 h-16 bg-gradient-to-b from-transparent via-[#1f6f50]/10 to-transparent" />
                  <div className="mb-4 flex items-end justify-between">
                    <div>
                      <div className="text-xs text-[#7b8880]">Risk volume</div>
                      <div className="mt-1 text-2xl font-semibold">₹941.9K</div>
                    </div>
                    <div className="rounded border border-[#dfe6e1] px-2 py-1 font-mono text-[9px] text-[#718078]">LIVE · 1S</div>
                  </div>

                  <div className="flex h-36 items-end gap-2 border-b border-l border-[#dde6e0] px-3 pb-0">
                    {[42, 58, 36, 64, 48, 78, 54, 88, 66, 96, 72, 82].map((height, index) => (
                      <div key={index} className="flex flex-1 items-end gap-[2px]">
                        <div className="w-full rounded-t-sm bg-[#4f8f72]" style={{ height: `${height}px` }} />
                      </div>
                    ))}
                  </div>

                  <div className="mt-4 grid grid-cols-3 gap-3">
                    <div className="border-l-2 border-[#55a071] pl-2">
                      <div className="text-lg font-semibold">1,284</div>
                      <div className="text-[10px] text-[#7b8880]">Reviewed</div>
                    </div>
                    <div className="border-l-2 border-[#d2a84b] pl-2">
                      <div className="text-lg font-semibold">38</div>
                      <div className="text-[10px] text-[#7b8880]">Escalated</div>
                    </div>
                    <div className="border-l-2 border-[#d66a5d] pl-2">
                      <div className="text-lg font-semibold">12</div>
                      <div className="text-[10px] text-[#7b8880]">Blocked</div>
                    </div>
                  </div>
                </div>

                <div className="bg-[#fafcfb] p-4">
                  <div className="mb-3 font-mono text-[9px] uppercase tracking-[0.12em] text-[#8c9b93]">Review queue</div>
                  {[
                    ['TX-82941', '₹66,708', 'High', 'Risk 83'],
                    ['TX-82935', '₹15,265', 'High', 'Risk 84'],
                    ['TX-82929', '₹2,448', 'Medium', 'Risk 31'],
                  ].map(([id, amount, level, risk]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={onOpenDashboard}
                      className="mb-2 w-full border-b border-[#e5ebe7] pb-2 text-left last:border-0"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[10px] text-[#93a198]">{id}</span>
                        <span className={`h-1.5 w-1.5 rounded-full ${level === 'High' ? 'bg-[#d66a5d]' : 'bg-[#d2a84b]'}`} />
                      </div>
                      <div className="mt-1 flex items-end justify-between">
                        <span className="text-sm font-semibold text-[#17201b]">{amount}</span>
                        <span className="text-[10px] text-[#718078]">{risk}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="overflow-hidden border-y border-[#dfe6e1] bg-white">
          <div className="flex w-max animate-sentinel-marquee py-5">
            {[0, 1].map((copy) => (
              <div key={copy} className="flex shrink-0 items-center">
                {['CARD NETWORKS', 'PAYMENTS', 'MARKETPLACE', 'BANKING', 'RISK OPERATIONS', 'FRAUD ANALYSIS'].map((item) => (
                  <span key={`${copy}-${item}`} className="mx-8 flex items-center gap-8 font-mono text-[10px] uppercase tracking-[0.16em] text-[#829087]">
                    {item}<span className="text-[#557f69]">◆</span>
                  </span>
                ))}
              </div>
            ))}
          </div>
        </section>

        <section id="platform" className="border-b border-[#dfe6e1] bg-white px-6 py-24">
          <div className="mx-auto max-w-[1180px]">
            <div className="max-w-[680px]">
              <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#718078]">Explore the platform</div>
              <h2 className="mt-3 text-4xl font-semibold leading-tight tracking-[-0.04em]">One platform. One decision foundation.</h2>
              <p className="mt-5 max-w-[620px] text-base leading-7 text-[#637068]">Launch risk operations quickly, then expand to new products and geographies through a unified transaction, device and identity data layer.</p>
            </div>
            <div className="mt-12 grid gap-4 lg:grid-cols-3">
              {[
                ['01', 'Fraud prevention', 'Stop account abuse, suspicious payments and chargebacks with real-time ML and rules.'],
                ['02', 'Risk operations', 'Replace disconnected reviews with a shared queue, clear reasons and auditable decisions.'],
                ['03', 'Identity context', 'Connect device, location, merchant and behavioral signals before a transaction is approved.'],
              ].map(([number, title, copy]) => (
                <article key={number} className="group rounded-lg border border-[#dfe6e1] bg-[#f8faf8] p-7 transition duration-300 hover:-translate-y-1 hover:border-[#aebdb4] hover:bg-white hover:shadow-[0_20px_50px_rgba(31,54,42,0.08)]">
                  <div className="font-mono text-[10px] text-[#718078]">{number}</div>
                  <div className="mt-10 h-28 rounded-md border border-[#dfe6e1] bg-white p-4">
                    <div className="h-2 w-16 rounded-full bg-[#18382c]" />
                    <div className="mt-4 flex items-end gap-2">
                      {[55, 72, 44, 82, 62, 94].map((height, index) => <span key={index} className="w-full rounded-sm bg-[#91a79a]" style={{ height: `${height / 3}px` }} />)}
                    </div>
                  </div>
                  <h3 className="mt-6 text-xl font-semibold">{title}</h3>
                  <p className="mt-3 text-sm leading-6 text-[#637068]">{copy}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="border-b border-[#dfe6e1] bg-[#f7f9f6] px-6 py-24">
          <div className="mx-auto max-w-[1180px]">
            <div className="max-w-[620px]">
              <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#718078]">End-to-end protection</div>
              <h2 className="mt-3 text-4xl font-semibold leading-tight tracking-[-0.04em]">Protect revenue at every step.</h2>
            </div>
            <div className="mt-12 grid overflow-hidden rounded-lg border border-[#dfe6e1] bg-white lg:grid-cols-[280px_1fr]">
              <div className="border-b border-[#dfe6e1] p-3 lg:border-b-0 lg:border-r">
                {[
                  ['01', 'Pre-onboarding'],
                  ['02', 'Onboarding'],
                  ['03', 'Activity monitoring'],
                  ['04', 'Payments'],
                  ['05', 'Investigations'],
                  ['06', 'Reporting'],
                ].map(([number, title], index) => (
                  <div key={number} className={`flex items-center gap-3 rounded-md px-4 py-3 text-sm ${index === 0 ? 'bg-[#18382c] text-white' : 'text-[#526359]'}`}>
                    <span className="font-mono text-[10px] opacity-70">{number}</span>{title}
                  </div>
                ))}
              </div>
              <div className="min-h-[380px] p-8 lg:p-10">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#718078]">Pre-onboarding</div>
                    <h3 className="mt-3 max-w-[500px] text-2xl font-semibold">Identify risk before an account reaches review.</h3>
                  </div>
                  <span className="rounded-full border border-[#cbd7cf] bg-[#f4f7f5] px-3 py-1 font-mono text-[9px] text-[#526359]">LIVE CHECK</span>
                </div>
                <div className="mt-10 grid gap-3 sm:grid-cols-3">
                  {[
                    ['Device reputation', 'Verified', 'good'],
                    ['Location pattern', 'Consistent', 'good'],
                    ['New account risk', 'Elevated', 'risk'],
                  ].map(([title, value, type]) => (
                    <div key={title} className="rounded-md border border-[#dfe6e1] p-4">
                      <div className="text-xs text-[#718078]">{title}</div>
                      <div className={`mt-3 font-mono text-sm ${type === 'risk' ? 'text-[#c94f43]' : 'text-[#2e7655]'}`}>{value}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="how-it-works" className="mx-auto max-w-[1180px] px-6 py-24">
          <div className="grid gap-10 lg:grid-cols-[280px_1fr]">
            <div>
              <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#718078]">Decision pipeline</div>
              <h2 className="mt-3 text-3xl font-semibold leading-tight tracking-[-0.025em]">Evidence before escalation.</h2>
            </div>
            <div className="grid gap-px overflow-hidden rounded-lg border border-[#dfe6e1] bg-[#dfe6e1] md:grid-cols-3">
              {[
                ['01', 'Capture', 'Transaction amount, device, location, merchant and behavior context.'],
                ['02', 'Score', 'ML probability and independent rules are evaluated together.'],
                ['03', 'Act', 'Review, approve, escalate or block with a traceable reason.'],
              ].map(([number, title, copy]) => (
                <div key={number} className="bg-white p-6 transition duration-300 hover:bg-[#f7faf8]">
                  <div className="font-mono text-[10px] text-[#718078]">{number}</div>
                  <h3 className="mt-8 text-lg font-semibold">{title}</h3>
                  <p className="mt-2 text-sm leading-6 text-[#637068]">{copy}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="border-y border-[#dfe6e1] bg-[#f7f9f6] px-6 py-24">
          <div className="mx-auto max-w-[1180px]">
            <div className="max-w-[680px]">
              <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#718078]">Investigate with AI</div>
              <h2 className="mt-3 text-4xl font-semibold leading-tight tracking-[-0.04em]">Turn complex alerts into clear next steps.</h2>
            </div>
            <div className="mt-12 grid overflow-hidden rounded-lg border border-[#dfe6e1] bg-white lg:grid-cols-[330px_1fr]">
              <div className="border-b border-[#dfe6e1] p-6 lg:border-b-0 lg:border-r">
                {[
                  ['01', 'Get instant clarity', 'Plain-language summaries explain every decision.'],
                  ['02', 'Find what others miss', 'Surface linked devices, behavior and anomalies.'],
                  ['03', 'Automate the work', 'Prepare case notes and route repeatable reviews.'],
                ].map(([number, title, copy], index) => (
                  <div key={number} className={`border-b border-[#edf1ee] py-5 last:border-0 ${index === 0 ? 'text-[#18382c]' : 'text-[#637068]'}`}>
                    <div className="font-mono text-[10px]">{number}</div>
                    <div className="mt-2 text-sm font-semibold">{title}</div>
                    <p className="mt-2 text-xs leading-5">{copy}</p>
                  </div>
                ))}
              </div>
              <div className="p-7">
                <div className="rounded-md border border-[#dfe6e1] bg-[#fbfcfb] p-5">
                  <div className="flex items-center justify-between border-b border-[#e7ece8] pb-4">
                    <div><div className="font-mono text-[10px] text-[#718078]">AI CASE SUMMARY</div><div className="mt-1 text-sm font-semibold">Transaction TX-82941</div></div>
                    <span className="rounded-full bg-[#fdeceb] px-2.5 py-1 font-mono text-[9px] text-[#b84a40]">HIGH RISK</span>
                  </div>
                  <div className="mt-5 grid gap-3 sm:grid-cols-2">
                    <div className="rounded-md border border-[#e3e8e4] bg-white p-4"><div className="text-xs text-[#718078]">Primary signal</div><div className="mt-2 text-sm font-semibold">New device + impossible travel</div></div>
                    <div className="rounded-md border border-[#e3e8e4] bg-white p-4"><div className="text-xs text-[#718078]">Recommended action</div><div className="mt-2 text-sm font-semibold">Escalate for review</div></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-white px-6 py-24">
          <div className="mx-auto max-w-[1180px]">
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <div>
                <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#718078]">Industries</div>
                <h2 className="mt-3 max-w-[700px] text-4xl font-semibold leading-tight tracking-[-0.04em]">Built for risk teams with different operating realities.</h2>
              </div>
              <div className="flex flex-wrap gap-2">
                {['Fintech', 'Payments', 'Retail', 'Banking'].map((industry, index) => <button key={industry} className={`rounded-full border px-4 py-2 text-xs ${index === 0 ? 'border-[#18382c] bg-[#18382c] text-white' : 'border-[#dfe6e1] bg-white text-[#526359]'}`}>{industry}</button>)}
              </div>
            </div>
            <div className="mt-10 grid gap-4 md:grid-cols-3">
              {[
                ['Fintech', 'See account abuse and credit risk in one decision context.', 'UP TO 5% growth'],
                ['Payments', 'Block fraud across merchants and payment methods.', '500+ methods'],
                ['Retail', 'Stop fake accounts and refund abuse without adding friction.', '2,000+ daily'],
              ].map(([title, copy, metric]) => (
                <article key={title} className="rounded-lg border border-[#dfe6e1] p-6">
                  <div className="text-xs text-[#718078]">{title}</div>
                  <div className="mt-8 text-2xl font-semibold">{metric}</div>
                  <p className="mt-3 text-sm leading-6 text-[#637068]">{copy}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="results" className="relative overflow-hidden border-t border-[#dfe6e1] bg-[#edf3ef] text-[#17201b]">
          <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full border-[40px] border-[#101712]/[0.05]" />
          <div className="mx-auto flex max-w-[1180px] flex-col items-start justify-between gap-8 px-6 py-14 md:flex-row md:items-center">
            <div>
              <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#4a5c50]">Fraud operations</div>
              <h2 className="mt-3 max-w-[620px] text-3xl font-semibold tracking-[-0.025em]">Give analysts context, not just another alert.</h2>
            </div>
            <button
              type="button"
              onClick={onOpenDashboard}
              className="shrink-0 rounded-md bg-[#18382c] px-5 py-3 text-sm font-semibold text-white transition hover:-translate-y-px hover:bg-[#10291f]"
            >
              Open live dashboard
            </button>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#dfe6e1] bg-[#f7f9f6]">
        <div className="mx-auto max-w-[1180px] px-6 py-14">
          <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-5">
            {[
              ['Platform', 'Fraud prevention', 'Rule engine', 'ML scoring', 'Case management'],
              ['Solutions', 'Payments', 'Retail', 'Fintech', 'Banking'],
              ['Resources', 'Documentation', 'Case studies', 'Risk dictionary', 'API reference'],
              ['Company', 'About', 'Security', 'Careers', 'Contact'],
              ['Sentinel', 'AI-powered real-time fraud operations', 'Live console', 'Status'],
            ].map(([heading, ...links]) => (
              <div key={heading}>
                <div className="text-sm font-semibold">{heading}</div>
                <div className="mt-4 space-y-2.5">
                  {links.map((link) => <div key={link} className="text-xs text-[#718078]">{link}</div>)}
                </div>
              </div>
            ))}
          </div>
          <div className="mt-12 flex flex-col justify-between gap-4 border-t border-[#dfe6e1] pt-6 text-xs text-[#718078] md:flex-row">
            <span>© 2026 Sentinel Risk Operations</span>
            <div className="flex gap-5"><span>Privacy</span><span>Security</span><span>Terms</span></div>
          </div>
        </div>
      </footer>
    </div>
  )
}
