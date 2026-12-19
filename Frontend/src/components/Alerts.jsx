import { API_BASE, normalizeTransactionPage, periodDays } from '../config.js'
import { useEffect, useState } from 'react'
import socket from '../socket'

export default function Alerts() {
  const [period, setPeriod] = useState(localStorage.getItem('sentinel.period') || 'Last 24 hours')
  const [alerts, setAlerts] = useState([])

  useEffect(() => {
    const listener = (event) => setPeriod(event.detail)
    window.addEventListener('sentinel-period-change', listener)
    return () => window.removeEventListener('sentinel-period-change', listener)
  }, [])

  useEffect(() => {
    fetch(`${API_BASE}/transactions?days=${periodDays()}&limit=100`, { credentials: 'include' })
      .then((res) => res.json())
      .then((data) => {
        const transactions = normalizeTransactionPage(data)
        const flagged = transactions.filter((t) => t.riskScore > 0.25).slice(0, 20)
        setAlerts(flagged)
      })

    function handleNewTransaction(txn) {
      if (txn.riskScore > 0.25) {
        setAlerts((prev) => [txn, ...prev].slice(0, 20))
      }
    }

    socket.on('new-transaction', handleNewTransaction)

    return () => {
      socket.off('new-transaction', handleNewTransaction)
    }
  }, [period])

  return (
    <div>
      <h1 className="text-lg font-semibold text-[#17201b]">Alerts</h1>
      <p className="text-sm text-[#718078] mt-1">
        Transactions flagged by the rule engine and ML model, with the reasons that triggered them.
      </p>

      <div className="mt-5 space-y-3">
        {alerts.length === 0 && (
          <div className="text-sm text-[#718078] font-mono py-8 text-center border border-[#dfe4dc] bg-white">
            No alerts yet — waiting for suspicious activity...
          </div>
        )}

        {alerts.map((a) => (
          <div key={a._id} className="border border-[#dfe4dc] bg-white p-4 flex items-start justify-between">
            <div>
              <div className="flex items-center gap-3">
                <span className="font-mono text-sm text-[#526359]">{a._id.slice(-8)}</span>
                <span className="text-sm text-[#637068]">{a.userId}</span>
                <span className="text-sm text-[#637068]">₹{a.amount}</span>
              </div>
              <ul className="mt-2 space-y-1">
                {(a.fraudReasons || []).map((r) => (
                  <li key={r} className="text-[13px] text-[#637068] before:content-['—'] before:mr-2 before:text-[#aab5ad]">
                    {r}
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex flex-col items-end gap-2">
              <span className={`font-mono text-lg font-semibold ${a.status === 'high' ? 'text-[#f0483e]' : 'text-[#d29922]'}`}>
                {Math.round(a.riskScore * 100)}
              </span>
              <div className="flex gap-2">
                <button className="text-[11px] font-mono px-2.5 py-1 border border-[#dfe4dc] text-[#637068] hover:text-[#18382c] hover:border-[#9dafA2]">
                  Mark safe
                </button>
                <button className="text-[11px] font-mono px-2.5 py-1 border border-[#f0483e]/40 text-[#f0483e] hover:bg-[#f0483e]/10">
                  Block
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}