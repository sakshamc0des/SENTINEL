import { LayoutDashboard, Radio, TriangleAlert, Bot } from 'lucide-react'
import SentinelLogo from './SentinelLogo'

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'feed', label: 'Live feed', icon: Radio },
  { id: 'alerts', label: 'Alerts', icon: TriangleAlert },
  { id: 'agents', label: 'Agents', icon: Bot },
]

export default function Sidebar({ active, onSelect, onOpenLanding }) {
  return (
    <aside className="w-[68px] shrink-0 border-r border-[#241a3c] bg-[#080910] flex flex-col">
      <button type="button" onClick={onOpenLanding} aria-label="Open Sentinel home" className="h-[72px] flex items-center justify-center border-b border-white/10">
        <SentinelLogo className="h-10 w-10 drop-shadow-[0_0_12px_rgba(124,86,217,0.28)] transition-transform duration-200 hover:scale-105" />
      </button>

      <nav className="flex-1 px-2 py-4">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon
          const isActive = active === item.id
          return (
            <button
              key={item.id}
              onClick={() => onSelect(item.id)}
              className={`mb-1 flex h-11 w-full items-center justify-center rounded-md transition-colors ${
                isActive
                  ? 'bg-[#f1ecff] text-[#5a3ba8]'
                  : 'text-[#b9b1ce] hover:text-white hover:bg-white/[0.06]'
              }`}
            >
              <Icon size={17} strokeWidth={1.8} />
              <span className="sr-only">{item.label}</span>
            </button>
          )
        })}
      </nav>

      <div className="px-2 pb-3"><div className="mx-auto h-2 w-2 rounded-full bg-[#7c56d9]" title="Engine online" /></div>
    </aside>
  )
}
