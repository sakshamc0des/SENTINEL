const localApiUrl = import.meta.env.DEV ? 'http://localhost:4000' : window.location.origin
export const API_BASE = (import.meta.env.VITE_API_URL || localApiUrl).replace(/\/$/, '')
export const SOCKET_URL = (import.meta.env.VITE_SOCKET_URL || API_BASE).replace(/\/$/, '')

export function periodDays() {
  const period = localStorage.getItem('sentinel.period') || 'Last 24 hours'
  return period === 'Last 7 days' ? 7 : period === 'Last 30 days' ? 30 : 1
}

export function normalizeTransactionPage(payload) {
  if (Array.isArray(payload)) return payload
  return Array.isArray(payload?.transactions) ? payload.transactions : []
}
