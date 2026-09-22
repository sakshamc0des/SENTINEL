import { useEffect, useState } from 'react'
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip } from 'recharts'
import socket from '../socket'

export default function Overview() {
  const [transactions, setTransactions] = useState([])

  useEffect(() => {
    fetch('http://localhost:4000/transactions')
      .then((res) => res.json())
      .then((data) => setTransactions(data))

    function handleNewTransaction(txn) {
      setTransactions((prev) => [txn, ...prev].slice(0, 200))
    }

    socket.on('new-transaction', handleNewTransaction)
    return () => socket.off('new-transaction', handleNewTransaction)
  }, [])

  const total = transactions.length
  const flagged = transactions.filter((t) => t.riskScore > 0.25).length
  const blocked = transactions.filter((t) => t.status === 'high').length
  const amountAtRisk = transactions
    .filter((t) => t.riskScore > 0.25)
    .reduce((sum, t) => sum + t.amount, 0)

  // Group transactions into buckets of 10 (oldest to newest) for the volume chart
  const chartData = []
  const bucketSize = 10
  const ordered = [...transactions].reverse() // oldest first
  for (let i = 0; i < ordered.length; i += bucketSize) {
    const bucket = ordered.slice(i, i + bucketSize)
    chartData.push({
      name: `${i + 1}-${i + bucket.length}`,
      count: bucket.length,
      flagged: bucket.filter((t) => t.riskScore > 0.25).length,
    })
  }

  const STATS = [
    { label: 'Transactions today', value: total.toLocaleString(), hint: 'live count' },
    { label: 'Flagged suspicious', value: flagged.toLocaleString(), hint: 'rule + ML score' },
    { label: 'Blocked', value: blocked.toLocaleString(), hint: 'high risk (>50)' },
    { label: 'Amount at risk', value: `₹${amountAtRisk.toLocaleString()}`, hint: 'sum of flagged' },
  ]

  return (
    <div>
      <h1 className="text-lg font-semibold text-neutral-100">Overview</h1>
      <p className="text-sm text-neutral-500 mt-1">
        Live snapshot of monitoring activity, updated in real time.
      </p>

      <div className="grid grid-cols-4 gap-px bg-line mt-6 border border-line">
        {STATS.map((s) => (
          <div key={s.label} className="bg-base p-4">
            <div className="text-[11px] font-mono uppercase tracking-wide text-neutral-500">
              {s.label}
            </div>
            <div className="text-2xl font-semibold text-neutral-100 mt-2">
              {s.value}
            </div>
            <div className="text-[11px] text-neutral-600 mt-1">{s.hint}</div>
          </div>
        ))}
      </div>

      <div className="mt-6 border border-line bg-panel p-4">
        <div className="text-[11px] font-mono uppercase tracking-wide text-neutral-500 mb-3">
          Transaction volume (grouped, oldest → newest)
        </div>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={chartData}>
            <XAxis dataKey="name" stroke="#525a66" fontSize={11} />
            <YAxis stroke="#525a66" fontSize={11} />
            <Tooltip
              contentStyle={{ background: '#12161c', border: '1px solid #232a34', fontSize: 12 }}
            />
            <Bar dataKey="count" fill="#ffffff1a" name="Total" />
            <Bar dataKey="flagged" fill="#f0483e" name="Flagged" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}