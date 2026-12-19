import { API_BASE, normalizeTransactionPage, periodDays } from '../config.js'
import { useEffect, useState } from 'react'
import socket from '../socket'

const RISK_STYLES = {
  ok: 'text-[#4f8065]',
  med: 'text-[#d29922]',
  high: 'text-[#f0483e]',
}

export default function LiveFeed() {
  const [period, setPeriod] = useState(localStorage.getItem('sentinel.period') || 'Last 24 hours')
  const [transactions, setTransactions] = useState([])

  useEffect(() => {
    const listener = (event) => setPeriod(event.detail)
    window.addEventListener('sentinel-period-change', listener)
    return () => window.removeEventListener('sentinel-period-change', listener)
  }, [])

  useEffect(() => {
    // Load existing transactions when the page first loads
    fetch(`${API_BASE}/transactions?days=${periodDays()}&limit=100`, { credentials: 'include' })
      .then((res) => res.json())
      .then((data) => setTransactions(normalizeTransactionPage(data).slice(0, 20)))

    // Listen for new ones pushed live
    function handleNewTransaction(txn) {
      setTransactions((prev) => [txn, ...prev].slice(0, 20))
    }

    socket.on('new-transaction', handleNewTransaction)

    return () => {
      socket.off('new-transaction', handleNewTransaction)
    }
  }, [period])

  return (
    <div>
      <div className="flex items-baseline justify-between">
        <h1 className="text-lg font-semibold text-[#17201b]">Live Feed</h1>
        <div className="font-mono text-[11px] text-[#718078]">
          {transactions.length} transactions shown · live
        </div>
      </div>

      <div className="mt-4 border border-[#dfe4dc] bg-white">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[#dfe4dc] text-left text-[11px] font-mono uppercase tracking-wide text-[#718078]">
              <th className="px-4 py-2.5 font-medium">Transaction</th>
              <th className="px-4 py-2.5 font-medium">User</th>
              <th className="px-4 py-2.5 font-medium">Amount</th>
              <th className="px-4 py-2.5 font-medium">Location</th>
              <th className="px-4 py-2.5 font-medium">Merchant</th>
              <th className="px-4 py-2.5 font-medium text-right">Risk score</th>
            </tr>
          </thead>
          <tbody>
            {transactions.map((r) => (
              <tr key={r._id} className="border-b border-[#edf1ed] last:border-0 hover:bg-[#f7f9f6]">
                <td className="px-4 py-2.5 font-mono text-[#718078]">{r._id.slice(-8)}</td>
                <td className="px-4 py-2.5 text-[#526359]">{r.userId}</td>
                <td className="px-4 py-2.5 text-[#17201b]">₹{r.amount}</td>
                <td className="px-4 py-2.5 text-[#526359]">{r.location}</td>
                <td className="px-4 py-2.5 text-[#526359]">{r.merchant}</td>
                <td className={`px-4 py-2.5 text-right font-mono font-medium ${RISK_STYLES[r.status]}`}>
                  {Math.round(r.riskScore * 100)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}