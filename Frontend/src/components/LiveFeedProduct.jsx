import { API_BASE, normalizeTransactionPage, periodDays } from '../config.js'
import { useEffect, useState } from 'react'
import { Radio, Search } from 'lucide-react'
import socket from '../socket'

export default function LiveFeedProduct() {
  const [period, setPeriod] = useState(localStorage.getItem('sentinel.period') || 'Last 24 hours')
  const [transactions, setTransactions] = useState([])
  const [filter, setFilter] = useState('all')
  const [query, setQuery] = useState('')

  useEffect(() => {
    const listener = (event) => setPeriod(event.detail)
    window.addEventListener('sentinel-period-change', listener)
    return () => window.removeEventListener('sentinel-period-change', listener)
  }, [])

  useEffect(() => {
    fetch(`${API_BASE}/transactions?days=${periodDays()}&limit=100`, { credentials: 'include' })
      .then((response) => response.json())
      .then((data) => setTransactions(normalizeTransactionPage(data).slice(0, 100)))

    const handleTransaction = (transaction) => {
      setTransactions((current) => [transaction, ...current].slice(0, 100))
    }
    socket.on('new-transaction', handleTransaction)
    return () => socket.off('new-transaction', handleTransaction)
  }, [period])

  const visible = transactions.filter((transaction) => {
    if (filter === 'high' && transaction.status !== 'high') return false
    if (filter === 'medium' && transaction.status !== 'med') return false
    if (filter === 'normal' && transaction.status !== 'ok') return false
    if (!query) return true
    const haystack = `${transaction.userId} ${transaction.location} ${transaction.merchant} ${transaction.deviceId}`.toLowerCase()
    return haystack.includes(query.toLowerCase())
  })

  return (
    <div>
      <div className="flex items-end justify-between">
        <div>
          <div className="flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.14em] text-[#718078]"><Radio size={11} className="text-[#7c56d9]" />Live event stream</div>
          <h1 className="mt-1 text-[24px] font-semibold tracking-[-0.02em]">Live feed</h1>
        </div>
        <div className="flex items-center gap-2 text-[11px] text-[#718078]"><span className="h-1.5 w-1.5 rounded-full bg-[#7c56d9]" />Streaming · {transactions.length} events</div>
      </div>

      <div className="mt-5 overflow-hidden rounded-xl border border-[#dde3dc] bg-white">
        <div className="flex h-14 items-center justify-between border-b border-[#e7ebe6] px-4">
          <div className="flex items-center gap-1.5">
            {[
              ['all', 'All'], ['high', 'High risk'], ['medium', 'Medium'], ['normal', 'Normal'],
            ].map(([value, label]) => (
              <button key={value} type="button" onClick={() => setFilter(value)} className={`rounded-md px-3 py-1.5 text-[11px] ${filter === value ? 'bg-[#f1ecff] font-semibold text-[#7c56d9]' : 'text-[#637068] hover:bg-[#f5f6f7]'}`}>{label}</button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <label className="flex h-9 items-center gap-2 rounded-md border border-[#dfe4dc] bg-white px-3"><Search size={13} className="text-[#718078]" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search events" className="w-40 text-[11px] outline-none" /></label>
          </div>
        </div>

        <table className="w-full text-[12px]">
          <thead>
            <tr className="border-b border-[#edf0ec] text-left font-mono text-[9px] uppercase tracking-[0.10em] text-[#718078]">
              <th className="px-4 py-3 font-medium">Event</th>
              <th className="px-4 py-3 font-medium">User</th>
              <th className="px-4 py-3 font-medium">Amount</th>
              <th className="px-4 py-3 font-medium">Location</th>
              <th className="px-4 py-3 font-medium">Merchant</th>
              <th className="px-4 py-3 font-medium">Risk</th>
              <th className="px-4 py-3 text-right font-medium">Time</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((transaction) => (
              <tr key={transaction._id} className="border-b border-[#f0f2ef] last:border-0 hover:bg-[#f8faf8]">
                <td className="px-4 py-3 font-mono text-[10px] text-[#718078]">{transaction._id.slice(-8)}</td>
                <td className="px-4 py-3"><div className="font-medium text-[#526359]">{transaction.userId}</div><div className="mt-0.5 font-mono text-[8px] text-[#718078]">{transaction.deviceId}</div></td>
                <td className="px-4 py-3 font-semibold">₹{transaction.amount.toLocaleString()}</td>
                <td className="px-4 py-3 text-[#637068]">{transaction.location}</td>
                <td className="px-4 py-3 text-[#637068]">{transaction.merchant}</td>
                <td className="px-4 py-3"><span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-[9px] ${transaction.status === 'high' ? 'bg-[#fdeceb] text-[#c84f43]' : transaction.status === 'med' ? 'bg-[#fff6dc] text-[#9a7420]' : 'bg-[#edf6f0] text-[#4f8065]'}`}><span className={`h-1.5 w-1.5 rounded-full ${transaction.status === 'high' ? 'bg-[#d65e50]' : transaction.status === 'med' ? 'bg-[#d2a84b]' : 'bg-[#65a47c]'}`} />{Math.round(transaction.riskScore * 100)}</span></td>
                <td className="px-4 py-3 text-right font-mono text-[9px] text-[#718078]">{new Date(transaction.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {visible.length === 0 && <div className="py-16 text-center text-[12px] text-[#718078]">No matching events</div>}
      </div>
    </div>
  )
}
