import { API_BASE } from './config.js'
import { lazy, Suspense, useEffect, useState } from 'react'
import Sidebar from './components/Sidebar'
const Overview = lazy(() => import('./components/Overview'))
const LiveFeedProduct = lazy(() => import('./components/LiveFeedProduct'))
const CaseScreen = lazy(() => import('./components/CaseScreen'))
const Agents = lazy(() => import('./components/Agents'))
import Onboarding from './components/Onboarding'
import SentinelLandingFinal from './components/SentinelLandingFinal'
import AuthModal from './components/AuthModal'
import { Moon, Sun } from 'lucide-react'
import GuestAgent from './components/GuestAgent'

const PAGES = {
  overview: Overview,
  feed: LiveFeedProduct,
  alerts: CaseScreen,
  agents: Agents,
}

export default function App() {
  const [view, setView] = useState('landing')
  const [active, setActive] = useState(() => {
    const hash = window.location.hash.replace('#', '')
    return ['overview', 'feed', 'alerts', 'agents'].includes(hash) ? hash : 'alerts'
  })
  const [onboardingOpen, setOnboardingOpen] = useState(false)
  const [authOpen, setAuthOpen] = useState(false)
  const [user, setUser] = useState(null)
  const [demoStreamStatus, setDemoStreamStatus] = useState('off')
  const [period, setPeriod] = useState(() => localStorage.getItem('sentinel.period') || 'Last 24 hours')
  const [profileMenuOpen, setProfileMenuOpen] = useState(false)
  const [theme, setTheme] = useState(() => localStorage.getItem('sentinel.theme') || 'light')
  const Page = PAGES[active]

  useEffect(() => {
    fetch(`${API_BASE}/auth/me`, { credentials: 'include' })
      .then((response) => response.ok ? response.json() : null)
      .then((data) => data && setUser(data.user))
      .catch(() => setUser(null))
  }, [])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem('sentinel.theme', theme)
  }, [theme])

  useEffect(() => {
    window.location.hash = active
  }, [active])

  useEffect(() => {
    const onPeriodChange = () => window.dispatchEvent(new Event('resize'))
    window.addEventListener('sentinel-period-change', onPeriodChange)
    return () => window.removeEventListener('sentinel-period-change', onPeriodChange)
  }, [])

  useEffect(() => {
    if (!import.meta.env.DEV || view !== 'dashboard' || !user) return

    let active = true
    let startRequested = false
    const timer = setTimeout(async () => {
      startRequested = true
      setDemoStreamStatus('starting')
      try {
        const response = await fetch(`${API_BASE}/transactions/demo-stream/start`, {
          method: 'POST',
          credentials: 'include',
        })
        if (!response.ok) throw new Error(`Demo stream returned HTTP ${response.status}`)
        if (!active) {
          await fetch(`${API_BASE}/transactions/demo-stream/stop`, { method: 'POST', credentials: 'include' })
          return
        }
        setDemoStreamStatus('live')
      } catch {
        if (active) setDemoStreamStatus('offline')
      }
    }, 500)

    return () => {
      active = false
      clearTimeout(timer)
      if (startRequested) {
        void fetch(`${API_BASE}/transactions/demo-stream/stop`, {
          method: 'POST',
          credentials: 'include',
          keepalive: true,
        })
      }
    }
  }, [view, user])

  const handleProfile = async () => {
    if (!user) {
      setAuthOpen(true)
      return
    }
    await fetch(`${API_BASE}/auth/logout`, {
      method: 'POST',
      credentials: 'include',
    })
    setUser(null)
    setAuthOpen(true)
  }

  if (view === 'dashboard' && !user) {
    return <AuthModal open={true} onClose={() => setView('landing')} onAuthenticated={setUser} theme={theme} />
  }

  if (view === 'landing') {
    return (
      <>
        <SentinelLandingFinal isAuthenticated={Boolean(user)} theme={theme} onToggleTheme={() => setTheme((current) => current === 'dark' ? 'light' : 'dark')} onOpenDashboard={() => {
          setActive('alerts')
          setView('dashboard')
        }} />
        <GuestAgent onOpenDashboard={() => {
          setActive('alerts')
          setView('dashboard')
        }} />
      </>
    )
  }

  return (
    <div className={`sentinel-dashboard flex h-screen ${theme === 'dark' ? 'theme-dark' : 'theme-light'}`}>
      <Sidebar active={active} onSelect={setActive} onOpenLanding={() => setView('landing')} />
      <main className="flex-1 overflow-y-auto bg-transparent p-3 pl-0">
        <div className="min-h-full rounded-[14px] bg-white">
        <header className="sticky top-0 z-30 flex h-[72px] items-center justify-between border-b border-[#e7ebe8] bg-white/95 px-8 backdrop-blur">
          <div className="flex items-center gap-2 text-[12px] text-[#718078]"><span className="h-1.5 w-1.5 rounded-full bg-[#7c56d9]" />Demo environment · synthetic transactions{import.meta.env.DEV && view === 'dashboard' && user && <span className={`ml-1 ${demoStreamStatus === 'live' ? 'text-[#4f8065]' : demoStreamStatus === 'offline' ? 'text-[#b84a40]' : 'text-[#9a7420]'}`}>{demoStreamStatus === 'live' ? '· Live' : demoStreamStatus === 'offline' ? '· Feed unavailable' : '· Starting feed…'}</span>}</div>
          <div className="relative flex items-center gap-2"><button type="button" onClick={() => setTheme((current) => current === 'dark' ? 'light' : 'dark')} className="grid h-9 w-9 place-items-center rounded-md border border-[#dfe4dc] bg-white text-[#526359]" title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'} aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}>{theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}</button><button type="button" onClick={() => setOnboardingOpen(true)} className="rounded-md border border-[#dfe4dc] bg-white px-3 py-2 text-[12px] text-[#526359]">Workspace setup</button><button type="button" onClick={() => setPeriod((current) => {
            const next = current === 'Last 24 hours' ? 'Last 7 days' : current === 'Last 7 days' ? 'Last 30 days' : 'Last 24 hours'
            localStorage.setItem('sentinel.period', next)
            window.dispatchEvent(new CustomEvent('sentinel-period-change', { detail: next }))
            return next
          })} className="rounded-md border border-[#dfe4dc] bg-white px-3 py-2 text-[12px] text-[#526359]">{period}</button><button type="button" onClick={() => setProfileMenuOpen((open) => !open)} className="grid h-8 w-8 place-items-center rounded-full bg-[#24153f] text-[10px] font-semibold text-white" title={user ? user.email : 'Sign in'}>{user ? user.name.slice(0, 2).toUpperCase() : 'AO'}</button>{profileMenuOpen && <div className="absolute right-0 top-11 z-50 w-56 rounded-lg border border-[#dfe4dc] bg-white p-2 shadow-[0_16px_40px_rgba(17,32,24,0.12)]"><div className="border-b border-[#edf0ec] px-3 py-2"><div className="text-[11px] font-semibold">{user ? user.organization || user.name : 'Guest user'}</div><div className="mt-1 text-[9px] text-[#718078]">{user ? user.email : 'Sign in to manage cases'}</div></div>{user ? <button type="button" onClick={async () => { await handleProfile(); setProfileMenuOpen(false) }} className="mt-1 w-full rounded-md px-3 py-2 text-left text-[11px] text-[#b84a40] hover:bg-[#fff5f3]">Sign out</button> : <button type="button" onClick={() => { setProfileMenuOpen(false); setAuthOpen(true) }} className="mt-1 w-full rounded-md px-3 py-2 text-left text-[11px] text-[#526359] hover:bg-[#f5f6f7]">Sign in</button>}</div>}</div>
        </header>
        <div className="p-4 md:p-8"><Suspense fallback={<div className="grid min-h-[400px] place-items-center text-[12px] text-[#718078]">Loading console…</div>}><Page /></Suspense></div>
        </div>
      </main>
      <Onboarding open={onboardingOpen} onClose={() => setOnboardingOpen(false)} theme={theme} />
      <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} onAuthenticated={setUser} theme={theme} />
    </div>
  )
}
