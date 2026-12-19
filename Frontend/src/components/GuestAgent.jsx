import { API_BASE } from '../config.js'
import { useState } from 'react'
import { Bot, Send, X } from 'lucide-react'

const prompts = ['What does Sentinel do?', 'Give me setup steps', 'How accurate is the model?', 'Why should my company use it?']

export default function GuestAgent({ onOpenDashboard }) {
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState('')
  const [messages, setMessages] = useState([
    { role: 'agent', text: 'Hi. I can explain Sentinel, the integration flow, model accuracy, and how a company can get started.' },
  ])
  const [loading, setLoading] = useState(false)

  const send = async (text) => {
    const message = text.trim()
    if (!message || loading) return
    setDraft('')
    setMessages((current) => [...current, { role: 'user', text: message }])
    setLoading(true)
    try {
      const response = await fetch(`${API_BASE}/ai/guest`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message }),
      })
      const data = await response.json()
      setMessages((current) => [...current, { role: 'agent', text: response.ok ? data.reply : 'I can explain the product now. Sign in to view live risk data.' }])
    } catch {
      setMessages((current) => [...current, { role: 'agent', text: 'I can explain the product, setup, integration, model accuracy, and company benefits. For live transaction data and account actions, sign in.' }])
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      {!open && (
        <button type="button" onClick={() => setOpen(true)} className="fixed bottom-5 right-5 z-[70] flex h-12 items-center gap-2 rounded-full bg-[#080910] px-4 text-[12px] font-semibold text-white shadow-[0_16px_40px_rgba(8,22,47,0.20)]">
          <Bot size={16} /> Ask Sentinel
        </button>
      )}
      {open && (
        <div className="fixed bottom-5 right-5 z-[70] flex h-[520px] w-[390px] max-w-[calc(100vw-32px)] flex-col overflow-hidden rounded-xl border border-[#dfe4dc] bg-white shadow-[0_24px_70px_rgba(8,22,47,0.18)]">
          <div className="flex h-14 items-center justify-between border-b border-[#e7ebe7] px-4">
            <div className="flex items-center gap-2"><span className="grid h-8 w-8 place-items-center rounded-md bg-[#f1ecff] text-[#7c56d9]"><Bot size={15} /></span><div><div className="text-[12px] font-semibold">Sentinel Guide</div><div className="font-mono text-[8px] text-[#718078]">PUBLIC ASSISTANT</div></div></div>
            <button type="button" onClick={() => setOpen(false)} className="grid h-8 w-8 place-items-center text-[#718078]" aria-label="Close assistant"><X size={16} /></button>
          </div>
          <div className="flex-1 overflow-y-auto p-4">
            <div className="space-y-3">
              {messages.map((message, index) => (
                <div key={index} className={`max-w-[88%] rounded-lg px-3.5 py-3 text-[12px] leading-5 ${message.role === 'user' ? 'ml-auto bg-[#080910] text-white' : 'border border-[#e2e6e2] bg-[#fafbfa] text-[#526359]'}`}>{message.text}</div>
              ))}
              {loading && <div className="w-fit rounded-lg border border-[#e2e6e2] bg-[#fafbfa] px-3.5 py-3 text-[11px] text-[#718078]">Analyzing…</div>}
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2">
              {prompts.map((prompt) => <button key={prompt} type="button" onClick={() => send(prompt)} className="rounded-md border border-[#dfe4dc] px-2.5 py-2 text-left text-[9px] text-[#526359] hover:border-[#7c56d9]">{prompt}</button>)}
            </div>
            <div className="mt-4 rounded-lg border border-[#dfe4dc] bg-[#f7f9f7] p-3">
              <div className="text-[10px] font-semibold">Explore live data</div>
              <div className="mt-1 text-[9px] leading-4 text-[#718078]">Sign in to see live risk queues, charts, case evidence, and account actions.</div>
              <button type="button" onClick={onOpenDashboard} className="mt-3 w-full rounded-md bg-[#080910] px-3 py-2 text-[10px] font-semibold text-white">Sign in to explore</button>
            </div>
          </div>
          <div className="border-t border-[#e7ebe7] p-3">
            <form onSubmit={(event) => { event.preventDefault(); send(draft) }} className="flex gap-2">
              <input value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="Ask about Sentinel..." className="h-10 min-w-0 flex-1 rounded-md border border-[#dfe4dc] px-3 text-[11px] outline-none" />
              <button type="submit" disabled={loading || !draft.trim()} className="grid h-10 w-10 place-items-center rounded-md bg-[#080910] text-white disabled:opacity-40"><Send size={14} /></button>
            </form>
          </div>
        </div>
      )}
    </>
  )
}
