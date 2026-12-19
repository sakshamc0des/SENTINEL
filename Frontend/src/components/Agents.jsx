import { API_BASE } from '../config.js'
import { useEffect, useRef, useState } from 'react'
import { Bot, Database, FileCheck2, Send, Sparkles, Workflow } from 'lucide-react'

const AGENTS = [
  {
    id: 'data-analyst',
    name: 'Data Analyst',
    version: 'v1.0.0',
    status: 'Streaming',
    skills: ['Data Analysis'],
    welcome: 'I calculate queue totals, distributions, currency exposure, and trends from the organization data.',
    prompts: ['Summarize transaction volumes', 'Which locations have the most medium-risk activity?', 'Compare high-risk amount exposure'],
    icon: Database,
  },
  {
    id: 'sentinel-ai',
    name: 'Sentinel AI',
    version: 'v2.1.0',
    status: 'Streaming',
    skills: ['Risk Explanation', 'Queue Summary', 'Rule Guidance'],
    welcome: 'I explain why a score increased and rank evidence before suggesting review actions.',
    prompts: ['Summarize the current risk queue', 'Explain the strongest high-risk signal', 'What should be reviewed next?'],
    icon: Bot,
  },
  {
    id: 'rule-assistant',
    name: 'Rule Assistant',
    version: 'v1.0.0',
    status: 'Streaming',
    skills: ['Rule Building', 'Feature Search'],
    welcome: 'I explain rule thresholds, tuning tradeoffs, and false-positive risk. I do not change live policy by itself.',
    prompts: ['Explain impossible travel', 'How can rapid-transaction thresholds reduce false positives?', 'Show rule weights'],
    icon: Workflow,
  },
  {
    id: 'case-analyst',
    name: 'Case Analyst',
    version: 'v1.3.0',
    status: 'Streaming',
    skills: ['Case Review', 'Evidence Summary'],
    welcome: 'I structure analyst decisions by evidence, missing context, customer impact, and recommended next action.',
    prompts: ['Prepare a case review', 'What evidence is missing?', 'Should this case be blocked?'],
    icon: FileCheck2,
  },
]

function cleanAgentText(text) {
  return String(text || '')
    .replace(/\*\*/g, '')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/^#{1,6}\s*/gm, '')
    .replace(/^[-*]\s+/gm, '• ')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

export default function Agents() {
  const [selected, setSelected] = useState(AGENTS[1])
  const [draft, setDraft] = useState('')
  const [thinking, setThinking] = useState(false)
  const [summary, setSummary] = useState(null)
  const [chart, setChart] = useState([])
  const conversationRef = useRef(null)
  const [messages, setMessages] = useState([
    { role: 'agent', text: 'I explain why a score increased and rank evidence before suggesting review actions.' },
  ])

  useEffect(() => {
    if (conversationRef.current) {
      conversationRef.current.scrollTop = conversationRef.current.scrollHeight
    }
  }, [messages, thinking])

  const sendMessage = async () => {
    const message = draft.trim()
    if (!message || thinking) return
    setDraft('')
    setMessages((current) => [...current, { role: 'user', text: message }])
    setThinking(true)

    try {
      const response = await fetch(`${API_BASE}/ai/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ message, agent: selected.id }),
      })
      const contentType = response.headers.get('content-type') || ''
      const data = contentType.includes('application/json') ? await response.json() : { reply: 'The AI service returned an invalid response. Check backend logs.' }
      setMessages((current) => [...current, {
        role: 'agent',
        text: response.ok ? data.reply : 'I could not reach the AI service just now. The live risk queue is still available, so you can continue reviewing alerts and transactions normally.',
      }])
      if (data.summary) setSummary(data.summary)
      if (data.chart) setChart(data.chart)
    } catch {
      setMessages((current) => [...current, { role: 'agent', text: 'I could not reach the AI service just now. Please try again shortly; the live queue and case controls remain available.' }])
    } finally {
      setThinking(false)
    }
  }

  const SelectedIcon = selected.icon

  return (
    <div className="h-[calc(100vh-148px)] min-h-[620px] overflow-hidden">
      <div className="grid h-full grid-cols-1 overflow-hidden rounded-xl border border-[#e1e6e1] bg-white md:grid-cols-[210px_1fr]">
        <aside className="hidden border-r border-[#e7ebe7] bg-[#fafbfa] p-3 md:block">
          <div className="px-2 pb-3 pt-1">
            <div className="font-mono text-[9px] uppercase tracking-[0.14em] text-[#718078]">Agent library</div>
          </div>
          <div className="space-y-1">
            {AGENTS.map((agent) => {
              const Icon = agent.icon
              const active = selected.name === agent.name
              return (
                <button key={agent.name} type="button" onClick={() => { setSelected(agent); setMessages([{ role: 'agent', text: agent.welcome }]); setSummary(null); setChart([]) }} className={`flex w-full items-center gap-2.5 rounded-md px-3 py-3 text-left ${active ? 'bg-white text-[#17201b] shadow-[0_4px_16px_rgba(17,32,24,0.07)]' : 'text-[#637068] hover:bg-white'}`}>
                  <span className={`grid h-8 w-8 place-items-center rounded-md ${active ? 'bg-[#f1ecff] text-[#7c56d9]' : 'bg-[#f1f3f1] text-[#718078]'}`}><Icon size={15} strokeWidth={1.7} /></span>
                  <span className="min-w-0 flex-1"><span className="block truncate text-[12px] font-semibold">{agent.name}</span><span className="mt-1 block text-[9px] text-[#718078]">{agent.status}</span></span>
                  {active && <span className="h-1.5 w-1.5 rounded-full bg-[#7c56d9]" />}
                </button>
              )
            })}
          </div>
        </aside>

        <div className="flex min-w-0 flex-col">
          <header className="flex h-16 items-center justify-between border-b border-[#e7ebe7] px-5">
            <div className="flex items-center gap-3">
              <span className="grid h-9 w-9 place-items-center rounded-md bg-[#f1ecff] text-[#7c56d9]"><SelectedIcon size={17} strokeWidth={1.7} /></span>
              <div><h1 className="text-[14px] font-semibold">{selected.name}</h1><div className="mt-1 flex items-center gap-1.5 font-mono text-[8px] text-[#718078]"><span className="h-1.5 w-1.5 rounded-full bg-[#7c56d9]" />{selected.status} · {selected.version}</div></div>
            </div>
            <div className="flex items-center gap-2">
              <select aria-label="Select agent" value={selected.id} onChange={(event) => {
                const next = AGENTS.find((agent) => agent.id === event.target.value)
                if (next) { setSelected(next); setMessages([{ role: 'agent', text: next.welcome }]); setSummary(null); setChart([]) }
              }} className="h-9 rounded-md border border-[#dfe4dc] bg-white px-2 text-[10px] md:hidden">
                {AGENTS.map((agent) => <option key={agent.id} value={agent.id}>{agent.name}</option>)}
              </select>
              {selected.skills.slice(0, 3).map((skill) => <span key={skill} className="rounded-md border border-[#e5e9e4] bg-[#fafbfa] px-2.5 py-1.5 text-[9px] text-[#526359]">{skill}</span>)}
            </div>
          </header>

          <div ref={conversationRef} className="flex-1 overflow-y-auto px-5 py-5" aria-live="polite">
            {summary && (
              <div className="mx-auto mb-4 max-w-[760px]">
                <div className="grid grid-cols-4 gap-2">
                  {[['Transactions', summary.total], ['High risk', summary.high], ['Medium', summary.medium], ['Amount at risk', `₹${summary.amountAtRisk.toLocaleString()}`]].map(([label, value]) => (
                    <div key={label} className="rounded-lg border border-[#e2e6e2] bg-white p-3"><div className="text-[9px] text-[#718078]">{label}</div><div className="mt-2 text-[16px] font-semibold">{value}</div></div>
                  ))}
                </div>
                {chart.length > 0 && (
                  <div className="mt-3 rounded-lg border border-[#e2e6e2] bg-white p-4">
                    <div className="text-[10px] font-semibold">Latest risk distribution</div>
                    <div className="mt-4 flex h-24 items-end gap-2 border-b border-l border-[#e2e6e2] px-3">
                      {chart.map((item, index) => <span key={`${item.timestamp}-${index}`} className={`w-full rounded-t-sm ${item.status === 'high' ? 'bg-[#d65e50]' : item.status === 'med' ? 'bg-[#d2a84b]' : 'bg-[#65a47c]'}`} style={{ height: `${Math.max(8, item.risk)}%` }} />)}
                    </div>
                  </div>
                )}
              </div>
            )}
            {!summary && messages.length === 1 && (
              <div className="agent-welcome mx-auto mb-7 flex max-w-[760px] flex-col items-center py-7 text-center">
                <div className="agent-nebula-orb mb-4" aria-hidden="true" />
                <h2 className="text-[18px] font-semibold text-[#17201b]">How can I help with your risk review?</h2>
                <p className="mt-1 text-[11px] text-[#718078]">Choose a starting prompt or ask a question in your own words.</p>
              </div>
            )}
            {!summary && messages.length === 1 && <div className="mx-auto mb-5 grid max-w-[760px] grid-cols-1 gap-3 md:grid-cols-3">
              {selected.prompts.map((prompt, index) => {
                const Icon = index === 0 ? Sparkles : index === 1 ? Workflow : FileCheck2
                return (
                  <button key={prompt} type="button" onClick={() => setDraft(prompt)} className="agent-quick-card group min-h-[82px] rounded-xl border border-[#dde3dc] bg-white p-3 text-left transition hover:-translate-y-0.5">
                    <div className="flex items-center gap-2 text-[11px] font-semibold text-[#31503f]"><Icon size={13} />{index === 0 ? 'Start analysis' : index === 1 ? 'Explore evidence' : 'Review next step'}</div>
                    <p className="mt-2 text-[9px] leading-4 text-[#718078]">{prompt}</p>
                  </button>
                )
              })}
            </div>}
            <div className="mx-auto max-w-[760px] space-y-4">
              {messages.map((message, index) => (
                <div key={`${message.role}-${index}`} className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  {message.role === 'agent' && <span className="mr-2 mt-1 grid h-7 w-7 shrink-0 place-items-center rounded-full border border-[#dfe4df] bg-white"><Sparkles size={12} className="text-[#7c56d9]" /></span>}
                  <div className={`max-w-[88%] whitespace-pre-wrap break-words rounded-xl px-4 py-3 text-[12px] leading-6 ${message.role === 'user' ? 'bg-gradient-to-r from-[#8058df] to-[#5d36b8] text-white' : 'border border-[#e2e6e2] bg-[#fbfcfb] text-[#526359]'}`}>{cleanAgentText(message.text)}</div>
                </div>
              ))}
              {thinking && (
                <div className="flex justify-start"><span className="mr-2 mt-1 grid h-7 w-7 shrink-0 place-items-center rounded-full border border-[#dfe4df] bg-white"><Sparkles size={12} className="text-[#7c56d9]" /></span><div className="rounded-xl border border-[#e2e6e2] bg-[#fbfcfb] px-4 py-3 text-[11px] text-[#718078]">Analyzing…</div></div>
              )}
            </div>
          </div>

          <div className="border-t border-[#e7ebe7] p-4">
            <div className="mx-auto flex max-w-[760px] items-center gap-2 rounded-xl border border-[#dfe4df] bg-white p-2 shadow-[0_8px_30px_rgba(17,32,24,0.05)]">
              <input value={draft} onChange={(event) => setDraft(event.target.value)} onKeyDown={(event) => event.key === 'Enter' && sendMessage()} placeholder="Ask about alerts, rules, or the current queue..." className="h-10 min-w-0 flex-1 px-3 text-[12px] outline-none" />
              <button type="button" onClick={sendMessage} disabled={thinking || !draft.trim()} className="grid h-10 w-10 place-items-center rounded-lg bg-gradient-to-r from-[#8058df] to-[#5d36b8] text-white shadow-[0_8px_24px_rgba(104,66,210,0.24)] disabled:opacity-40" aria-label="Send message"><Send size={15} /></button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
