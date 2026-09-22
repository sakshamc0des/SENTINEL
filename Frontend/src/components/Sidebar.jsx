const NAV_ITEMS = [
  { id: 'overview', label: 'Overview' },
  { id: 'feed', label: 'Live Feed' },
  { id: 'alerts', label: 'Alerts' },
]

export default function Sidebar({ active, onSelect }) {
  return (
    <aside className="w-56 shrink-0 border-r border-line bg-panel flex flex-col">
      <div className="px-5 py-5 border-b border-line">
        <div className="font-mono text-xs tracking-wide text-risk.med" style={{ color: '#d29922' }}>
          SENTINEL
        </div>
        <div className="font-sans text-sm text-neutral-300 mt-0.5">
          Fraud Monitoring
        </div>
      </div>

      <nav className="flex-1 py-3">
        {NAV_ITEMS.map((item) => {
          const isActive = active === item.id
          return (
            <button
              key={item.id}
              onClick={() => onSelect(item.id)}
              className={`w-full text-left px-5 py-2.5 text-sm font-medium border-l-2 transition-colors ${
                isActive
                  ? 'border-l-[#d29922] bg-white/[0.04] text-neutral-100'
                  : 'border-l-transparent text-neutral-400 hover:text-neutral-200 hover:bg-white/[0.02]'
              }`}
            >
              {item.label}
            </button>
          )
        })}
      </nav>

      <div className="px-5 py-4 border-t border-line font-mono text-[11px] text-neutral-500 leading-relaxed">
        <div className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-[#3fb950] inline-block" />
          engine online
        </div>
        <div className="mt-1">model v0.1 · rules v0.1</div>
      </div>
    </aside>
  )
}
