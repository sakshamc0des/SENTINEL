import { API_BASE, normalizeTransactionPage, periodDays } from '../config.js'
import { useEffect, useState } from 'react'
import { BarChart, Bar, CartesianGrid, Line, XAxis, YAxis, ResponsiveContainer, Tooltip } from 'recharts'
import socket from '../socket'

export default function Overview() {
  const [period, setPeriod] = useState(localStorage.getItem('sentinel.period') || 'Last 24 hours')
  const [transactions, setTransactions] = useState([])
  const [summary, setSummary] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    const listener = (event) => setPeriod(event.detail)
    window.addEventListener('sentinel-period-change', listener)
    return () => window.removeEventListener('sentinel-period-change', listener)
  }, [])

  useEffect(() => {
    const days = periodDays()
    let active = true
    async function refreshDashboard() {
      try {
        const [transactionsResponse, summaryResponse] = await Promise.all([
          fetch(`${API_BASE}/transactions?days=${days}&limit=200`, { credentials: 'include' }),
          fetch(`${API_BASE}/transactions/summary?days=${days}`, { credentials: 'include' }),
        ])
        if (!transactionsResponse.ok || !summaryResponse.ok) {
          throw new Error(`Dashboard API returned HTTP ${!transactionsResponse.ok ? transactionsResponse.status : summaryResponse.status}`)
        }
        const [transactionsPayload, summaryPayload] = await Promise.all([transactionsResponse.json(), summaryResponse.json()])
        if (!active) return
        setTransactions(normalizeTransactionPage(transactionsPayload).slice(0, 200))
        setSummary(summaryPayload)
        setError('')
      } catch {
        if (active) setError('Dashboard data is unavailable. Check that the backend is running, then retry.')
      } finally {
        if (active) setLoading(false)
      }
    }

    refreshDashboard()
    const refreshInterval = setInterval(refreshDashboard, 15000)

    function handleNewTransaction(txn) {
      setTransactions((prev) => [txn, ...prev].slice(0, 200))
    }

    socket.on('new-transaction', handleNewTransaction)
    return () => {
      active = false
      clearInterval(refreshInterval)
      socket.off('new-transaction', handleNewTransaction)
    }
  }, [period, refreshKey])

  const total = summary?.total ?? transactions.length
  const flagged = summary?.flagged ?? transactions.filter((t) => ['high', 'med', 'blocked'].includes(t.status)).length
  const blocked = summary?.blocked ?? transactions.filter((t) => t.status === 'blocked').length
  const amountAtRisk = summary?.amountAtRisk ?? transactions
    .slice(0, 200)
    .filter((t) => ['med', 'high', 'blocked'].includes(t.status))
    .reduce((sum, t) => sum + t.amount, 0)

  const chartTimestamp = summary?.end || transactions[0]?.timestamp
  const currentMinute = Math.floor(new Date(chartTimestamp || 0).getTime() / 60_000) * 60_000
  const chartData = Array.from({ length: 10 }, (_, index) => {
    const bucketStart = currentMinute - (9 - index) * 60_000
    const bucketEnd = bucketStart + 60_000
    const bucket = transactions.filter((transaction) => {
      const timestamp = new Date(transaction.timestamp).getTime()
      return timestamp >= bucketStart && timestamp < bucketEnd
    })
    return {
      name: new Date(bucketStart).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      count: bucket.length,
      high: bucket.filter((transaction) => ['high', 'blocked'].includes(transaction.status)).length,
      medium: bucket.filter((transaction) => transaction.status === 'med').length,
      normal: bucket.filter((transaction) => ['ok', 'safe'].includes(transaction.status)).length,
    }
  })

  const dashboardUnavailable = summary === null && !loading
  const statsAwaitingData = summary === null
  const STATS = [
    { label: period === 'Last 24 hours' ? 'Transactions today' : `Transactions · ${period}`, value: statsAwaitingData ? '—' : total.toLocaleString(), hint: 'retained workspace transactions' },
    { label: 'Flagged suspicious', value: statsAwaitingData ? '—' : flagged.toLocaleString(), hint: 'medium, high, or blocked' },
    { label: 'Blocked', value: statsAwaitingData ? '—' : blocked.toLocaleString(), hint: 'analyst-confirmed blocked cases' },
    { label: 'Amount at risk', value: statsAwaitingData ? '—' : `₹${amountAtRisk.toLocaleString()}`, hint: 'flagged amount · latest 200 records' },
  ]

  const openAlerts = summary ? summary.high + summary.medium : transactions.filter((t) => ['high', 'med'].includes(t.status)).length
  const priorityTransactions = transactions.filter((t) => ['high', 'med'].includes(t.status)).slice(0, 6)
  const chartGridStroke = document.documentElement.dataset.theme === 'dark' ? '#302943' : '#edf0ec'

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
      {error && <div role="alert" className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#f2c4bd] bg-[#fff5f3] px-4 py-3 text-[12px] text-[#b84a40]"><span>{error}</span><button type="button" onClick={() => { setLoading(true); setRefreshKey((key) => key + 1) }} className="rounded-md border border-[#e6b5ad] px-3 py-1.5 font-semibold">Retry</button></div>}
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
            <div><div className="text-[13px] font-semibold">Transaction volume</div><div className="mt-1 text-[11px] text-[#718078]">Transactions per minute · last 10 minutes · live</div></div>
            <div className="flex items-center gap-4 text-[10px] text-[#718078]"><span className="flex items-center gap-1.5"><i className="h-2 w-2 rounded-sm bg-[#f0483e]" />High</span><span className="flex items-center gap-1.5"><i className="h-2 w-2 rounded-sm bg-[#d29922]" />Medium</span><span className="flex items-center gap-1.5"><i className="h-2 w-2 rounded-sm bg-[#4f8065]" />Normal</span><span className="flex items-center gap-1.5"><i className="h-[2px] w-3 rounded bg-[#7c56d9]" />Total</span></div>
          </div>
          <div className="relative mt-5">
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={chartData} barCategoryGap="28%">
                <CartesianGrid vertical={false} stroke={chartGridStroke} strokeDasharray="3 3" />
                <XAxis dataKey="name" stroke="#718078" fontSize={10} tickLine={false} axisLine={false} />
                <YAxis stroke="#718078" fontSize={10} tickLine={false} axisLine={false} />
                <Tooltip cursor={{ fill: '#f3f5f2' }} contentStyle={{ background: '#ffffff', border: '1px solid #dfe4dc', borderRadius: 6, color: '#17201b', fontSize: 11 }} />
                <Bar dataKey="high" stackId="risk" fill="#d95d50" name="High" radius={[0,0,2,2]} />
                <Bar dataKey="medium" stackId="risk" fill="#d2a84b" name="Medium" />
                <Bar dataKey="normal" stackId="risk" fill="#86a08f" name="Normal" radius={[2,2,0,0]} />
                <Line dataKey="count" name="Transactions" type="monotone" stroke="#7c56d9" strokeWidth={3} dot={{ r: 3, fill: '#7c56d9', strokeWidth: 0 }} activeDot={{ r: 5 }} />
              </BarChart>
            </ResponsiveContainer>
            {(dashboardUnavailable || (transactions.length === 0 && !loading)) && (
              <div className="absolute inset-0 grid place-items-center rounded-md bg-white/90 px-6 text-center text-[12px] leading-5 text-[#718078] dark:bg-[#11101c]/90">
                {dashboardUnavailable ? 'Chart unavailable until the backend reconnects.' : 'No transactions in this period yet.'}
              </div>
            )}
          </div>
        </div>

        <div className="rounded-lg border border-[#dde3dc] bg-white">
          <div className="flex h-12 items-center justify-between border-b border-[#e7ebe6] px-4"><div className="text-[12px] font-semibold">Priority queue</div><span className="rounded-full bg-[#fdeceb] px-2 py-1 font-mono text-[9px] text-[#b84a40]">{openAlerts} open</span></div>
          <div className="divide-y divide-[#edf0ec]">
            {priorityTransactions.length === 0 ? <div className="px-4 py-10 text-center text-[12px] text-[#718078]">No open alerts</div> : priorityTransactions.map((txn) => (
              <div key={txn._id} className="flex items-center justify-between px-4 py-3.5">
                <div><div className="font-mono text-[9px] text-[#718078]">{txn._id.slice(-8)}</div><div className="mt-1 text-[12px] font-semibold">₹{txn.amount.toLocaleString()}</div></div>
                <div className="text-right"><div className={`font-mono text-[12px] font-semibold ${txn.status === 'high' ? 'text-[#c84f43]' : 'text-[#9a7420]'}`}>{Math.round(txn.riskScore * 100)}</div><div className="mt-1 text-[9px] text-[#718078]">{txn.location}</div></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}