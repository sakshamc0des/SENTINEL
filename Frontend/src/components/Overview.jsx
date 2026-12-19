import { API_BASE, normalizeTransactionPage, periodDays } from '../config.js'
import { useEffect, useState } from 'react'
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip } from 'recharts'
import socket from '../socket'

export default function Overview() {
  const [period, setPeriod] = useState(localStorage.getItem('sentinel.period') || 'Last 24 hours')
  const [transactions, setTransactions] = useState([])
  const [summary, setSummary] = useState(null)
  const [loading, setLoading] = useState(true)
  const [demoStreamActive, setDemoStreamActive] = useState(false)
  const [demoStreamLoading, setDemoStreamLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const listener = (event) => setPeriod(event.detail)
    window.addEventListener('sentinel-period-change', listener)
    return () => window.removeEventListener('sentinel-period-change', listener)
  }, [])

  useEffect(() => {
    const days = periodDays()
    Promise.all([
      fetch(`${API_BASE}/transactions?days=${days}&limit=100`, { credentials: 'include' }),
      fetch(`${API_BASE}/transactions/summary?days=${days}`, { credentials: 'include' }),
    ]).then(async ([transactionsResponse, summaryResponse]) => {
      if (!transactionsResponse.ok || !summaryResponse.ok) throw new Error('Could not load dashboard data')
      const [transactionsPayload, summaryPayload] = await Promise.all([transactionsResponse.json(), summaryResponse.json()])
      setTransactions(normalizeTransactionPage(transactionsPayload))
      setSummary(summaryPayload)
    }).catch(() => setError('Dashboard data is temporarily unavailable.'))
      .finally(() => setLoading(false))

    function handleNewTransaction(txn) {
      setTransactions((prev) => [txn, ...prev].slice(0, 200))
      setSummary((prev) => {
        const summary = prev || { total: 0, normal: 0, medium: 0, high: 0, blocked: 0, flagged: 0, amountAtRisk: 0 }
        const next = { ...summary, total: summary.total + 1 }
        if (txn.status === 'ok') next.normal += 1
        if (txn.status === 'med') next.medium += 1
        if (txn.status === 'high') next.high += 1
        if (txn.status === 'blocked') next.blocked += 1
        if (['med', 'high', 'blocked'].includes(txn.status)) {
          next.flagged += 1
          next.amountAtRisk += txn.amount
        }
        return next
      })
    }
    function handleDemoStreamComplete() {
      setDemoStreamActive(false)
    }

    socket.on('new-transaction', handleNewTransaction)
    socket.on('demo-stream-complete', handleDemoStreamComplete)
    return () => {
      socket.off('new-transaction', handleNewTransaction)
      socket.off('demo-stream-complete', handleDemoStreamComplete)
    }
  }, [period])

  async function setDemoStream(action) {
    setDemoStreamLoading(true)
    setError('')
    try {
      const response = await fetch(`${API_BASE}/transactions/demo-stream/${action}`, {
        method: 'POST',
        credentials: 'include',
      })
      const contentType = response.headers.get('content-type') || ''
      const payload = contentType.includes('application/json') ? await response.json() : null
      if (!response.ok) throw new Error(payload?.error || `Demo stream endpoint returned HTTP ${response.status}. Redeploy the backend and try again.`)
      setDemoStreamActive(payload.running)
    } catch (err) {
      setError(err.message || 'Could not control the demo stream.')
    } finally {
      setDemoStreamLoading(false)
    }
  }

  const total = summary?.total ?? transactions.length
  const flagged = summary?.flagged ?? transactions.filter((t) => t.status === 'high' || t.status === 'med').length
  const blocked = summary?.blocked ?? transactions.filter((t) => t.status === 'blocked').length
  const amountAtRisk = summary?.amountAtRisk ?? transactions
    .filter((t) => ['med', 'high', 'blocked'].includes(t.status))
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
      high: bucket.filter((t) => t.status === 'high').length,
      medium: bucket.filter((t) => t.status === 'med').length,
      normal: bucket.filter((t) => t.status === 'ok').length,
    })
  }

  const STATS = [
    { label: period === 'Last 24 hours' ? 'Transactions today' : `Transactions · ${period}`, value: total.toLocaleString(), hint: 'period transaction count' },
    { label: 'Flagged suspicious', value: flagged.toLocaleString(), hint: 'medium, high, or blocked' },
    { label: 'Blocked', value: blocked.toLocaleString(), hint: 'analyst-confirmed blocked cases' },
    { label: 'Amount at risk', value: `₹${amountAtRisk.toLocaleString()}`, hint: 'medium, high, and blocked transactions' },
  ]

  const highTransactions = transactions.filter((t) => t.status === 'high').slice(0, 6)

  return (
    <div>
      <div className="flex items-end justify-between">
        <div>
          <div className="font-mono text-[9px] uppercase tracking-[0.14em] text-[#718078]">Risk operations</div>
          <h1 className="mt-1 text-[24px] font-semibold tracking-[-0.02em] text-[#17201b]">Overview</h1>
        </div>
        <div className="flex items-center gap-2 text-[11px] text-[#718078]"><span className="h-1.5 w-1.5 rounded-full bg-[#4f8065]" />Auto-refreshing</div>
      </div>

      {loading && <div role="status" className="mt-4 rounded-lg border border-[#dde3dc] bg-[#fafbfa] px-4 py-3 text-[12px] text-[#718078]">Loading risk data…</div>}
      {error && <div role="alert" className="mt-4 rounded-lg border border-[#f2c4bd] bg-[#fff5f3] px-4 py-3 text-[12px] text-[#b84a40]">{error}</div>}
      {!loading && !error && (total === 0 || demoStreamActive) && (
        <div className="mt-5 flex flex-col gap-4 rounded-xl border border-[#ded7f1] bg-[#f8f6fc] p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="text-[13px] font-semibold text-[#24153f]">{demoStreamActive ? 'Live demo stream is running' : 'Your workspace is ready for data'}</div>
            <p className="mt-1 max-w-[620px] text-[12px] leading-5 text-[#6b6478]">{demoStreamActive ? 'Synthetic transactions are flowing through the same risk scoring and live-feed pipeline. The stream stops automatically after 60 events.' : 'Start the generator.js synthetic stream to see transactions arrive live, or connect your own event stream from Workspace setup.'}</p>
          </div>
          <button type="button" onClick={() => setDemoStream(demoStreamActive ? 'stop' : 'start')} disabled={demoStreamLoading} className="shrink-0 rounded-md bg-[#24153f] px-4 py-2.5 text-[12px] font-semibold text-white disabled:cursor-wait disabled:opacity-60">
            {demoStreamLoading ? 'Please wait…' : demoStreamActive ? 'Stop demo stream' : 'Start live demo stream'}
          </button>
        </div>
      )}
      <div className="mt-6 grid grid-cols-1 gap-px overflow-hidden rounded-lg border border-[#dde3dc] bg-[#dde3dc] sm:grid-cols-2 xl:grid-cols-4">
        {STATS.map((s) => (
          <div key={s.label} className="bg-white p-5">
            <div className="text-[10px] font-mono uppercase tracking-[0.12em] text-[#718078]">{s.label}</div>
            <div className="mt-3 text-[26px] font-semibold tracking-[-0.03em] text-[#17201b]">{s.value}</div>
            <div className="mt-1 text-[11px] text-[#718078]">{s.hint}</div>
          </div>
        ))}
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1fr)_330px]">
        <div className="rounded-lg border border-[#dde3dc] bg-white p-5">
          <div className="flex items-center justify-between">
            <div><div className="text-[13px] font-semibold">Transaction volume</div><div className="mt-1 text-[11px] text-[#718078]">Risk distribution over live buckets</div></div>
            <div className="flex items-center gap-4 text-[10px] text-[#718078]"><span className="flex items-center gap-1.5"><i className="h-2 w-2 rounded-sm bg-[#f0483e]" />High</span><span className="flex items-center gap-1.5"><i className="h-2 w-2 rounded-sm bg-[#d29922]" />Medium</span><span className="flex items-center gap-1.5"><i className="h-2 w-2 rounded-sm bg-[#4f8065]" />Normal</span></div>
          </div>
          <div className="mt-5">
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={chartData} barCategoryGap="28%">
                <XAxis dataKey="name" stroke="#718078" fontSize={10} tickLine={false} axisLine={false} />
                <YAxis stroke="#718078" fontSize={10} tickLine={false} axisLine={false} />
                <Tooltip cursor={{ fill: '#f3f5f2' }} contentStyle={{ background: '#ffffff', border: '1px solid #dfe4dc', borderRadius: 6, color: '#17201b', fontSize: 11 }} />
                <Bar dataKey="high" stackId="risk" fill="#d95d50" name="High" radius={[0,0,2,2]} />
                <Bar dataKey="medium" stackId="risk" fill="#d2a84b" name="Medium" />
                <Bar dataKey="normal" stackId="risk" fill="#86a08f" name="Normal" radius={[2,2,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-lg border border-[#dde3dc] bg-white">
          <div className="flex h-12 items-center justify-between border-b border-[#e7ebe6] px-4"><div className="text-[12px] font-semibold">Priority queue</div><span className="rounded-full bg-[#fdeceb] px-2 py-1 font-mono text-[9px] text-[#b84a40]">{blocked} open</span></div>
          <div className="divide-y divide-[#edf0ec]">
            {highTransactions.length === 0 ? <div className="px-4 py-10 text-center text-[12px] text-[#718078]">No high-risk alerts</div> : highTransactions.map((txn) => (
              <div key={txn._id} className="flex items-center justify-between px-4 py-3.5">
                <div><div className="font-mono text-[9px] text-[#718078]">{txn._id.slice(-8)}</div><div className="mt-1 text-[12px] font-semibold">₹{txn.amount.toLocaleString()}</div></div>
                <div className="text-right"><div className="font-mono text-[12px] font-semibold text-[#c84f43]">{Math.round(txn.riskScore * 100)}</div><div className="mt-1 text-[9px] text-[#718078]">{txn.location}</div></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}