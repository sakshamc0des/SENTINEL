import { API_BASE } from '../config.js'
import { useState } from 'react'

const initialMessages = [
  { role: 'agent', text: 'I can help explain a risk score, summarize the live queue, or suggest the next review step.' },
]

function responseFor(message) {
  const text = message.toLowerCase()
  if (text.includes('high') || text.includes('alert') || text.includes('risk')) {
    return 'The high-risk queue should be prioritized by score, transaction value and rule triggers. Start with impossible travel or new-device evidence, then verify the linked user history before blocking.'
  }
  if (text.includes('summary') || text.includes('queue')) {
    return 'The live queue is being monitored continuously. Focus on high-risk transactions first, then review medium-risk cases for patterns such as rapid transactions or unusual amounts.'
  }
  if (text.includes('block') || text.includes('approve')) {
    return 'I would recommend escalate-to-review for a first high-risk event. Require stronger confirmation before blocking when the evidence is based on only one low-confidence rule.'
  }
  if (text.includes('ml') || text.includes('model')) {
    return 'The model contributes 70% of the final score, while explainable rules contribute 30%. Displaying each rule reason keeps model decisions reviewable.'
  }
  return 'I can help with that. Ask me to summarize the queue, explain a high-risk alert, compare ML and rule evidence, or recommend a review action.'
}

export default function AiAssistant() {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState(initialMessages)
  const [draft, setDraft] = useState('')
  const [loading, setLoading] = useState(false)

  const sendMessage = async (text) => {
    const cleanText = text.trim()
    if (!cleanText || loading) return
    setMessages((current) => [...current, { role: 'user', text: cleanText }])
    setLoading(true)

    try {
      const response = await fetch(`${API_BASE}/ai/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: cleanText }),
      })
      const data = await response.json()
      if (!response.ok) {
        setMessages((current) => [...current, { role: 'agent', text: responseFor(cleanText) }])
      } else {
        setMessages((current) => [...current, { role: 'agent', text: data.reply }])
      }
    } catch {
      setMessages((current) => [...current, { role: 'agent', text: responseFor(cleanText) }])
    } finally {
      setLoading(false)
    }
  }

  const send = (event) => {
    event.preventDefault()
    if (!draft.trim()) return
    const text = draft
    setDraft('')
    sendMessage(text)
  }

  return (
    <>
      {!open && (
        <button type="button" onClick={() => setOpen(true)} className="fixed bottom-5 right-5 z-[60] flex h-12 items-center gap-2 rounded-full border border-[#cbd6ce] bg-[#18382c] px-4 text-[12px] font-semibold text-white shadow-[0_16px_40px_rgba(24,56,44,0.22)] transition hover:-translate-y-1">
          <span className="grid h-5 w-5 place-items-center rounded-full border border-white/30 font-mono text-[8px]">AI</span>
          Ask Sentinel
        </button>
      )}

      {open && (
        <div className="fixed bottom-5 right-5 z-[60] flex h-[560px] w-[390px] max-w-[calc(100vw-32px)] flex-col overflow-hidden rounded-xl border border-[#d8dfd8] bg-[#fbfcfa] shadow-[0_24px_70px_rgba(16,23,19,0.22)]">
          <header className="flex h-14 items-center justify-between border-b border-[#e3e7e1] px-4">
            <div className="flex items-center gap-2"><span className="grid h-7 w-7 place-items-center rounded-full bg-[#18382c] font-mono text-[8px] text-white">AI</span><div><div className="text-[12px] font-semibold">Sentinel Assistant</div><div className="mt-0.5 flex items-center gap-1 font-mono text-[8px] text-[#718078]"><span className="h-1.5 w-1.5 rounded-full bg-[#3f9b68]" />RISK COPILOT</div></div></div>
            <button type="button" onClick={() => setOpen(false)} className="grid h-8 w-8 place-items-center rounded-md text-[#718078] hover:bg-[#eef2ed]" aria-label="Close AI assistant">×</button>
          </header>

          <div className="flex-1 space-y-3 overflow-y-auto p-4">
            {messages.map((message, index) => (
              <div key={`${message.role}-${index}`} className={`max-w-[88%] rounded-lg px-3.5 py-3 text-[12px] leading-5 ${message.role === 'agent' ? 'border border-[#dfe4dc] bg-white text-[#526359]' : 'ml-auto bg-[#18382c] text-white'}`}>
                {message.text}
              </div>
            ))}
          </div>

          <div className="border-t border-[#e3e7e1] p-3">
            <div className="mb-2 flex gap-1.5 overflow-x-auto">
              {['Summarize queue', 'Explain high risk', 'How should I review?'].map((prompt) => (
                <button key={prompt} type="button" onClick={() => sendMessage(prompt)} className="shrink-0 rounded-full border border-[#dfe4dc] bg-white px-2.5 py-1.5 text-[9px] text-[#526359] hover:border-[#9fafA3]">{prompt}</button>
              ))}
            </div>
            <form onSubmit={send} className="flex gap-2">
              <input value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="Ask about alerts or risk policy..." className="h-10 min-w-0 flex-1 rounded-md border border-[#dfe4dc] bg-white px-3 text-[12px] outline-none focus:border-[#718f7d]" />
              <button type="submit" disabled={loading} className="h-10 rounded-md bg-[#18382c] px-3 text-[11px] font-semibold text-white disabled:opacity-60">{loading ? 'Thinking' : 'Send'}</button>
            </form>
          </div>
        </div>
      )}
    </>
  )
}
