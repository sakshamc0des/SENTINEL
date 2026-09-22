import { useEffect, useState } from 'react'
import socket from '../socket'

const RISK_STYLES = {
  ok: 'text-[#3fb950]',
  med: 'text-[#d29922]',
  high: 'text-[#f0483e]',
}

export default function LiveFeed() {
  const [transactions, setTransactions] = useState([])

  useEffect(() => {
    // Load existing transactions when the page first loads
    fetch('http://localhost:4000/transactions')
      .then((res) => res.json())
      .then((data) => setTransactions(data.slice(0, 20)))

    // Listen for new ones pushed live
    function handleNewTransaction(txn) {
      setTransactions((prev) => [txn, ...prev].slice(0, 20))
    }

    socket.on('new-transaction', handleNewTransaction)

    return () => {
      socket.off('new-transaction', handleNewTransaction)
    }
  }, [])

  return (
    <div>
      <div className="flex items-baseline justify-between">
        <h1 className="text-lg font-semibold text-neutral-100">Live Feed</h1>
        <div className="font-mono text-[11px] text-neutral-500">
          {transactions.length} transactions shown · live
        </div>
      </div>

      <div className="mt-4 border border-line">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-line text-left text-[11px] font-mono uppercase tracking-wide text-neutral-500">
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
              <tr key={r._id} className="border-b border-line last:border-0 hover:bg-white/[0.02]">
                <td className="px-4 py-2.5 font-mono text-neutral-400">{r._id.slice(-8)}</td>
                <td className="px-4 py-2.5 text-neutral-300">{r.userId}</td>
                <td className="px-4 py-2.5 text-neutral-200">₹{r.amount}</td>
                <td className="px-4 py-2.5 text-neutral-300">{r.location}</td>
                <td className="px-4 py-2.5 text-neutral-300">{r.merchant}</td>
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