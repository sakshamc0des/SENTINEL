import { API_BASE } from '../config.js'
import { useState } from 'react'

export default function AuthModal({ open, onClose, onAuthenticated, theme = 'light' }) {
  const [company, setCompany] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [mode, setMode] = useState('signin')

  if (!open) return null

  const submit = async (event) => {
    event.preventDefault()
    setLoading(true)
    setError('')
    try {
      const endpoint = mode === 'signup' ? '/auth/signup' : '/auth/login'
      const response = await fetch(`${API_BASE}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(mode === 'signup' ? { email, password, company } : { email, password }),
      })
      const contentType = response.headers.get('content-type') || ''
      const data = contentType.includes('application/json')
        ? await response.json()
        : null
      if (!response.ok) throw new Error(data?.error || `Authentication server returned ${response.status}`)
      onAuthenticated(data?.user)
      onClose()
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={`auth-modal fixed inset-0 z-[90] grid place-items-center px-4 backdrop-blur-sm ${theme === 'dark' ? 'theme-dark bg-[#080910]/75' : 'bg-[#080910]/35'}`}>
      <form onSubmit={submit} className="w-full max-w-[400px] rounded-xl border border-[#dfe4dc] bg-white p-6 shadow-[0_30px_90px_rgba(8,22,47,0.18)]">
        <div className="flex items-center justify-between"><div><div className="font-mono text-[9px] uppercase tracking-[0.14em] text-[#718078]">Sentinel</div><h2 className="mt-1 text-[22px] font-semibold">{mode === 'signup' ? 'Create account' : 'Sign in'}</h2></div><button type="button" onClick={onClose} className="grid h-8 w-8 place-items-center rounded-md text-[#718078] hover:bg-[#f2f4f1]">×</button></div>
        {mode === 'signup' && (
          <label className="mt-7 block text-[12px] text-[#526359]">Company / institution name<input type="text" value={company} onChange={(event) => setCompany(event.target.value)} required className="mt-2 h-11 w-full rounded-md border border-[#d7ded8] px-3 text-[13px] outline-none focus:border-[#7c56d9]" placeholder="Your company" /></label>
        )}
        <label className={`${mode === 'signup' ? 'mt-4' : 'mt-7'} block text-[12px] text-[#526359]`}>Work email<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required className="mt-2 h-11 w-full rounded-md border border-[#d7ded8] px-3 text-[13px] outline-none focus:border-[#7c56d9]" placeholder="analyst@company.com" /></label>
        <label className="mt-4 block text-[12px] text-[#526359]">Password<input type="password" value={password} onChange={(event) => setPassword(event.target.value)} required className="mt-2 h-11 w-full rounded-md border border-[#d7ded8] px-3 text-[13px] outline-none focus:border-[#7c56d9]" placeholder="••••••••••••" /></label>
        {error && <div className="mt-4 rounded-md border border-[#f2c4bd] bg-[#fff5f3] px-3 py-2 text-[11px] text-[#b84a40]">{error}</div>}
        <button type="submit" disabled={loading} className="mt-5 h-11 w-full rounded-md bg-[#080910] text-[12px] font-semibold text-white disabled:opacity-60">{loading ? (mode === 'signup' ? 'Creating account...' : 'Signing in...') : (mode === 'signup' ? 'Create account' : 'Sign in')}</button>
        <button type="button" onClick={() => setMode((current) => current === 'signup' ? 'signin' : 'signup')} className="mt-3 w-full text-center text-[11px] text-[#526359]">{mode === 'signup' ? 'Already have an account? Sign in' : 'New to Sentinel? Create account'}</button>
      </form>
    </div>
  )
}
