import { API_BASE, normalizeTransactionPage, periodDays } from '../config.js'
import { useEffect, useState } from 'react'
import { ArrowLeft, Check, FileText, ListFilter, ShieldAlert } from 'lucide-react'
import socket from '../socket'

export default function CaseScreen() {
  const [period, setPeriod] = useState(localStorage.getItem('sentinel.period') || 'Last 24 hours')
  const [alerts, setAlerts] = useState([])
  const [selectedId, setSelectedId] = useState(null)
  const [actionMessage, setActionMessage] = useState('')
  const [actionLoading, setActionLoading] = useState(false)
  const [auditLogs, setAuditLogs] = useState([])

  useEffect(() => {
    const listener = (event) => setPeriod(event.detail)
    window.addEventListener('sentinel-period-change', listener)
    return () => window.removeEventListener('sentinel-period-change', listener)
  }, [])

  useEffect(() => {
    fetch(`${API_BASE}/transactions?days=${periodDays()}&limit=100`, { credentials: 'include' })
      .then((response) => {
        if (!response.ok) throw new Error(`Could not load alerts (HTTP ${response.status})`)
        return response.json()
      })
      .then((payload) => {
        const transactions = normalizeTransactionPage(payload)
        const flagged = transactions.filter((transaction) => transaction.riskScore > 0.25 && ['high', 'med'].includes(transaction.status)).slice(0, 30)
        setAlerts(flagged)
        setSelectedId((current) => current || flagged[0]?._id || null)
      })
      .catch((error) => setActionMessage(error.message))

    const handleTransaction = (transaction) => {
      if (transaction.riskScore <= 0.25 || !['high', 'med'].includes(transaction.status)) return
      setAlerts((current) => [transaction, ...current.filter((item) => item._id !== transaction._id)].slice(0, 30))
      setSelectedId((current) => current || transaction._id)
    }

    socket.on('new-transaction', handleTransaction)
    return () => socket.off('new-transaction', handleTransaction)
  }, [period])

  const selected = alerts.find((alert) => alert._id === selectedId) || alerts[0]

  useEffect(() => {
    if (!selected?._id) return
    fetch(`${API_BASE}/cases/${selected._id}/audit`, { credentials: 'include' })
      .then((response) => response.ok ? response.json() : [])
      .then(setAuditLogs)
      .catch(() => setAuditLogs([]))
  }, [selected?._id])

  const updateStatus = async (status) => {
    if (!selected) return
    const confirmed = window.confirm(status === 'safe' ? 'Mark this case safe? This decision will be audited.' : 'Block this case? This decision will be audited.')
    if (!confirmed) return
    setActionMessage('')
    setActionLoading(true)
    try {
      const response = await fetch(`${API_BASE}/cases/${selected._id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ status, note: status === 'safe' ? 'Marked safe by analyst' : 'Blocked for review' }),
      })
      const contentType = response.headers.get('content-type') || ''
      const data = contentType.includes('application/json') ? await response.json() : {}
      if (!response.ok) {
        setActionMessage(data.error === 'Authentication required' ? 'Sign in required before changing case status.' : data.error || `Could not update case (HTTP ${response.status}).`)
        return
      }
      const remainingAlerts = alerts.filter((alert) => alert._id !== data._id && ['high', 'med'].includes(alert.status))
      setAlerts(remainingAlerts)
      setSelectedId(remainingAlerts[0]?._id || null)
      setAuditLogs([])
      setActionMessage(status === 'safe' ? 'Case marked safe.' : 'Case blocked.')
    } catch {
      setActionMessage('Could not reach the case service.')
    } finally {
      setActionLoading(false)
    }
  }

  return (
    <div className="h-[calc(100vh-148px)] min-h-[620px] overflow-hidden rounded-xl border border-[#e1e6e1] bg-white">
      {alerts.length === 0 ? (
        <div className="grid h-full place-items-center"><div className="text-center">{actionMessage && <div role="status" className="mb-5 rounded-md border border-[#dfe4dc] bg-[#fafbfa] px-4 py-3 text-[11px] text-[#526359]">{actionMessage}</div>}<ShieldAlert size={28} className="mx-auto text-[#a2aaa4]" /><h1 className="mt-3 text-[16px] font-semibold">No alerts to investigate</h1><p className="mt-1 text-[12px] text-[#718078]">Waiting for suspicious activity.</p></div></div>
      ) : (
        <div className="grid h-full grid-cols-[210px_1fr]">
          <aside className="border-r border-[#e7ebe7] bg-[#fafbfa]">
            <div className="flex h-14 items-center justify-between border-b border-[#e7ebe7] px-3">
              <div className="flex items-center gap-2 text-[12px] font-semibold"><ArrowLeft size={14} /> Alerts</div>
              <button type="button" className="grid h-8 w-8 place-items-center rounded-md border border-[#e1e6e1] bg-white"><ListFilter size={14} /></button>
            </div>
            <div className="p-2">
              {alerts.map((alert) => (
                <button key={alert._id} type="button" onClick={() => setSelectedId(alert._id)} className={`mb-1 w-full rounded-md px-3 py-3 text-left ${selected?._id === alert._id ? 'bg-white shadow-[0_4px_16px_rgba(17,32,24,0.07)]' : 'hover:bg-white'}`}>
                  <div className="flex items-center justify-between"><span className="font-mono text-[9px] text-[#718078]">{alert._id.slice(-8)}</span><span className={`h-1.5 w-1.5 rounded-full ${alert.status === 'high' ? 'bg-[#d65e50]' : 'bg-[#d2a84b]'}`} /></div>
                  <div className="mt-2 flex items-end justify-between"><span className="text-[12px] font-semibold">₹{alert.amount.toLocaleString()}</span><span className="font-mono text-[10px] font-semibold text-[#c84f43]">{Math.round(alert.riskScore * 100)}</span></div>
                </button>
              ))}
            </div>
          </aside>

          {selected && (
            <div className="min-w-0 overflow-y-auto">
              {actionMessage && <div className="mx-5 mt-3 rounded-md border border-[#dfe4dc] bg-[#fafbfa] px-3 py-2 text-[11px] text-[#526359]">{actionMessage}</div>}
              <header className="flex h-16 items-center justify-between border-b border-[#e7ebe7] px-5">
                <div className="flex items-center gap-3"><div className="grid h-9 w-9 place-items-center rounded-full bg-[#f1ecff] text-[11px] font-semibold text-[#7c56d9]">{selected.userId.slice(-2)}</div><div><div className="text-[13px] font-semibold">{selected.userId}</div><div className="mt-0.5 font-mono text-[8px] text-[#718078]">{selected._id.slice(-12)}</div></div></div>
                <div className="flex items-center gap-2">
                  <button type="button" disabled={actionLoading} onClick={() => updateStatus('safe')} className="flex h-9 items-center gap-2 rounded-md border border-[#dfe4dc] px-3 text-[11px] text-[#526359] disabled:opacity-50"><Check size={13} /> Mark safe</button>
                  <button type="button" disabled={actionLoading} onClick={() => updateStatus('blocked')} className="flex h-9 items-center gap-2 rounded-md bg-[#c84f43] px-3 text-[11px] font-semibold text-white disabled:opacity-50"><ShieldAlert size={13} /> Block</button>
                </div>
              </header>

              <div className="grid grid-cols-[minmax(0,1fr)_300px]">
                <div className="border-r border-[#e7ebe7] p-5">
                  <div className="grid grid-cols-[180px_1fr] items-center border-b border-[#edf0ec] pb-5">
                    <RiskGauge score={Math.round(selected.riskScore * 100)} />
                    <div className="grid grid-cols-2 gap-3">
                      <Detail label="Transaction amount" value={`₹${selected.amount.toLocaleString()}`} />
                      <Detail label="Merchant" value={selected.merchant} />
                      <Detail label="Location" value={selected.location} />
                      <Detail label="Device" value={selected.deviceId} />
                    </div>
                  </div>

                  <div className="mt-5">
                    <div className="mb-3 flex items-center gap-2 text-[12px] font-semibold"><FileText size={14} /> Customer details</div>
                    <div className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-[#e1e6e1] bg-[#e1e6e1]">
                      <DetailPanel label="User ID" value={selected.userId} />
                      <DetailPanel label="Transaction ID" value={selected._id.slice(-12)} />
                      <DetailPanel label="Status" value={{ high: 'High risk', med: 'Medium risk', blocked: 'Blocked', safe: 'Marked safe', ok: 'Normal' }[selected.status] || selected.status} />
                      <DetailPanel label="Timestamp" value={new Date(selected.timestamp).toLocaleString()} />
                    </div>
                  </div>
                </div>

                <aside className="p-4">
                  <div className="text-[11px] font-semibold">Risk reasons</div>
                  <div className="mt-3 space-y-2">
                    {(selected.fraudReasons || []).length === 0 ? <div className="rounded-md border border-[#e1e6e1] p-3 text-[11px] text-[#718078]">No rule reasons recorded</div> : selected.fraudReasons.map((reason) => (
                      <div key={reason} className="rounded-md border border-[#e1e6e1] bg-[#fafbfa] p-3"><div className="flex items-start gap-2 text-[11px] leading-5 text-[#526359]"><span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#d65e50]" />{reason}</div></div>
                    ))}
                  </div>
                  <div className="mt-5 rounded-lg border border-[#e1e6e1] p-4"><div className="text-[10px] text-[#718078]">Model probability</div><div className="mt-2 text-[22px] font-semibold">{selected.mlProbability == null ? 'Unavailable' : `${Math.round(selected.mlProbability * 100)}%`}</div><div className="mt-1 text-[9px] text-[#718078]">{selected.mlProbability == null ? 'ML service offline · rules-only score' : 'Trained model prediction'}</div><div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#edf0ed]"><div className="h-full rounded-full bg-[#7c56d9]" style={{ width: `${selected.mlProbability == null ? 0 : selected.mlProbability * 100}%` }} /></div></div>
                  <div className="mt-5 rounded-lg border border-[#e1e6e1] p-4">
                    <div className="text-[10px] font-semibold">Audit history</div>
                    {auditLogs.length === 0 ? <div className="mt-2 text-[10px] text-[#718078]">No recorded decisions</div> : auditLogs.map((log) => <div key={log._id} className="mt-2 border-t border-[#edf0ec] pt-2 text-[9px] text-[#718078]"><div className="font-semibold text-[#526359]">{log.action}</div><div>{log.actorEmail}</div><div>{new Date(log.createdAt).toLocaleString()}</div></div>)}
                  </div>
                </aside>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

function RiskGauge({ score }) {
  return <div className="relative grid h-36 w-36 place-items-center"><div className="absolute h-28 w-28 rounded-full border-[10px] border-[#edf0ed] border-t-[#d65e50] border-l-[#d65e50] -rotate-45" /><div className="text-center"><div className="text-[32px] font-semibold tracking-[-0.04em]">{score}</div><div className="text-[9px] uppercase text-[#718078]">Risk level</div></div></div>
}

function Detail({ label, value }) {
  return <div className="rounded-md border border-[#edf0ec] p-3"><div className="text-[9px] text-[#718078]">{label}</div><div className="mt-1 truncate text-[12px] font-semibold">{value}</div></div>
}

function DetailPanel({ label, value }) {
  return <div className="bg-white p-3"><div className="text-[9px] text-[#718078]">{label}</div><div className="mt-1 truncate text-[11px] font-medium">{value}</div></div>
}
