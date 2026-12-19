import { useEffect, useState } from 'react'
import { API_BASE } from '../config.js'

const steps = [
  { title: 'Workspace', detail: 'Set up the team and operating region.' },
  { title: 'Data connection', detail: 'Choose how transaction events enter Sentinel.' },
  { title: 'Risk policy', detail: 'Configure review and block thresholds.' },
  { title: 'Ready', detail: 'Review the live monitoring setup.' },
]

export default function Onboarding({ open, onClose, theme = 'light' }) {
  const [step, setStep] = useState(0)
  const [workspace, setWorkspace] = useState('Fraud Operations')
  const [region, setRegion] = useState('India')
  const [source, setSource] = useState(() => localStorage.getItem('sentinel.source') || 'Demo transaction stream')

  useEffect(() => {
    if (!open) return
    fetch(`${API_BASE}/workspaces`, { credentials: 'include' })
      .then((response) => response.ok ? response.json() : null)
      .then((workspaceData) => {
        if (!workspaceData) return
        setWorkspace(workspaceData.name)
        setRegion(workspaceData.region)
        setSource(workspaceData.source)
      })
      .catch(() => {})
  }, [open])

  if (!open) return null

  const next = async () => {
    if (step === 1) localStorage.setItem('sentinel.source', source)
    if (step === steps.length - 1) {
      try {
        await fetch(`${API_BASE}/workspaces`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({
            name: workspace,
            region,
            source,
            riskPolicy: { manualReview: 25, blockRecommendation: 50, mlWeight: 70 },
          }),
        })
      } catch {
        // The setup remains usable locally when the API is temporarily unavailable.
      }
      onClose()
    } else {
      setStep((value) => value + 1)
    }
  }

  return (
    <div className={`onboarding fixed inset-0 z-[80] grid place-items-center px-4 backdrop-blur-sm ${theme === 'dark' ? 'theme-dark bg-[#080910]/75' : 'bg-[#101713]/45'}`}>
      <div className="w-full max-w-[860px] overflow-hidden rounded-xl border border-[#dfe4dc] bg-[#fbfcfa] shadow-[0_30px_90px_rgba(16,23,19,0.22)]">
        <div className="grid md:grid-cols-[230px_1fr]">
          <aside className="border-b border-[#dfe4dc] bg-[#f2f5f1] p-6 md:border-b-0 md:border-r">
            <div className="text-[13px] font-semibold">Workspace setup</div>
            <div className="mt-7 space-y-1">
              {steps.map((item, index) => (
                <button
                  key={item.title}
                  type="button"
                  onClick={() => index <= step && setStep(index)}
                  className={`flex w-full items-center gap-3 rounded-md px-3 py-3 text-left text-[12px] ${index === step ? 'bg-white text-[#18382c] shadow-sm' : index < step ? 'text-[#526359]' : 'text-[#9aa49d]'}`}
                >
                  <span className={`grid h-6 w-6 place-items-center rounded-full border font-mono text-[9px] ${index <= step ? 'border-[#18382c] bg-[#18382c] text-white' : 'border-[#ccd5ce]'}`}>{index + 1}</span>
                  {item.title}
                </button>
              ))}
            </div>
          </aside>

          <div className="min-h-[430px] p-7 md:p-9">
            <div className="flex items-center justify-between">
              <div className="font-mono text-[9px] uppercase tracking-[0.14em] text-[#718078]">Step {step + 1} of {steps.length}</div>
              <button type="button" onClick={onClose} className="text-[12px] text-[#718078] hover:text-[#17201b]">Skip for now</button>
            </div>

            <div className="mt-8 sentinel-stage">
              {step === 0 && (
                <>
                  <h2 className="text-3xl font-semibold tracking-[-0.04em]">Create your workspace</h2>
                  <p className="mt-3 text-sm leading-6 text-[#637068]">Use a workspace name that matches the team or product you will monitor.</p>
                  <div className="mt-8 grid gap-4 sm:grid-cols-2">
                    <label className="text-[12px] text-[#526359]">Workspace name
                      <input value={workspace} onChange={(event) => setWorkspace(event.target.value)} className="mt-2 h-11 w-full rounded-md border border-[#d4ddd6] bg-white px-3 text-sm outline-none focus:border-[#718f7d]" />
                    </label>
                    <label className="text-[12px] text-[#526359]">Operating region
                      <select value={region} onChange={(event) => setRegion(event.target.value)} className="mt-2 h-11 w-full rounded-md border border-[#d4ddd6] bg-white px-3 text-sm outline-none focus:border-[#718f7d]">
                        <option>India</option><option>United States</option><option>United Kingdom</option><option>European Union</option>
                      </select>
                    </label>
                  </div>
                </>
              )}

              {step === 1 && (
                <>
                  <h2 className="text-3xl font-semibold tracking-[-0.04em]">Connect transaction data</h2>
                  <div className="mt-3 rounded-md border border-[#dfe4dc] bg-[#f7f9f7] px-3 py-2 text-[11px] text-[#526359]">Demo mode uses artificial transactions. API and webhook modes connect real customer events.</div>
                  <p className="mt-3 text-sm leading-6 text-[#637068]">Start with demo traffic, or connect an event endpoint later.</p>
                  <div className="mt-8 grid gap-3">
                    {[['Demo transaction stream', 'Live synthetic events for this workspace'], ['REST API', 'POST transaction payloads from an application'], ['Event webhook', 'Receive payment and onboarding events']].map(([title, detail]) => (
                      <button key={title} type="button" onClick={() => setSource(title)} className={`flex items-center justify-between rounded-md border p-4 text-left ${source === title ? 'border-[#18382c] bg-[#f2f6f3]' : 'border-[#dfe4dc] bg-white'}`}>
                        <span><span className="block text-sm font-semibold">{title}</span><span className="mt-1 block text-[11px] text-[#718078]">{detail}</span></span>
                        <span className={`h-3 w-3 rounded-full border ${source === title ? 'border-[#18382c] bg-[#18382c]' : 'border-[#bac6bd]'}`} />
                      </button>
                    ))}
                  </div>
                  {(source === 'REST API' || source === 'Event webhook') && (
                    <div className="mt-5 rounded-lg border border-[#dfe4dc] bg-[#fafbfa] p-4 text-[10px] leading-5 text-[#526359]">
                      <div className="font-semibold">Required integration payload</div>
                      <code className="mt-2 block whitespace-pre-wrap">POST /transactions<br />x-api-key: &lt;INGESTION_API_KEY&gt;<br />userId, amount, location, lat, lon, deviceId, merchant, mlFeatures</code>
                      <div className="mt-2 text-[#718078]">Amounts must be positive; latitude −90 to 90; longitude −180 to 180. `mlFeatures` requires Time, Amount, and V1–V28.</div>
                    </div>
                  )}
                </>
              )}

              {step === 2 && (
                <>
                  <h2 className="text-3xl font-semibold tracking-[-0.04em]">Set initial risk policy</h2>
                  <p className="mt-3 text-sm leading-6 text-[#637068]">These thresholds can be tuned after live performance is visible.</p>
                  <div className="mt-8 space-y-6">
                    <PolicyRow label="Manual review" value="25%" />
                    <PolicyRow label="Block recommendation" value="50%" />
                    <PolicyRow label="ML weight" value="70%" />
                  </div>
                </>
              )}

              {step === 3 && (
                <>
                  <div className="grid h-12 w-12 place-items-center rounded-full bg-[#18382c] font-mono text-sm text-white">✓</div>
                  <h2 className="mt-5 text-3xl font-semibold tracking-[-0.04em]">Workspace ready</h2>
                  <p className="mt-3 text-sm leading-6 text-[#637068]">Sentinel is configured for monitoring and live decision review.</p>
                  <div className="mt-8 grid gap-3 sm:grid-cols-3">
                    <Summary label="Workspace" value={workspace} />
                    <Summary label="Region" value={region} />
                    <Summary label="Source" value={source} />
                  </div>
                </>
              )}
            </div>

            <div className="mt-8 flex justify-end border-t border-[#e3e7e1] pt-5">
              <button type="button" onClick={next} className="rounded-full bg-[#18382c] px-5 py-2.5 text-[12px] font-semibold text-white">{step === steps.length - 1 ? 'Open workspace' : 'Continue'}</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function PolicyRow({ label, value }) {
  return <div className="flex items-center justify-between border-b border-[#e3e7e1] pb-5"><div><div className="text-sm font-semibold">{label}</div><div className="mt-1 h-1.5 w-48 overflow-hidden rounded-full bg-[#edf1ed]"><div className="h-full w-[55%] rounded-full bg-[#6d927b]" /></div></div><span className="rounded-md border border-[#dfe4dc] bg-white px-3 py-2 font-mono text-[11px]">{value}</span></div>
}

function Summary({ label, value }) {
  return <div className="rounded-md border border-[#dfe4dc] bg-white p-4"><div className="text-[10px] text-[#718078]">{label}</div><div className="mt-2 text-[12px] font-semibold">{value}</div></div>
}
