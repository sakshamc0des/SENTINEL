import { useState } from 'react'
import Sidebar from './components/Sidebar'
import Overview from './components/Overview'
import LiveFeed from './components/LiveFeed'
import Alerts from './components/Alerts'

const PAGES = {
  overview: Overview,
  feed: LiveFeed,
  alerts: Alerts,
}

export default function App() {
  const [active, setActive] = useState('overview')
  const Page = PAGES[active]

  return (
    <div className="flex h-screen bg-base">
      <Sidebar active={active} onSelect={setActive} />
      <main className="flex-1 overflow-y-auto p-8">
        <Page />
      </main>
    </div>
  )
}
