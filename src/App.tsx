import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { StoreProvider, useStore } from './store'
import { TabBar, type Tab } from './components/TabBar'
import { Today } from './screens/Today'
import { Cards } from './screens/Cards'
import { Practice } from './screens/Practice'
import { Stats } from './screens/Stats'
import { Profile } from './screens/Profile'
import { Session } from './screens/Session'
import { Onboarding } from './screens/Onboarding'
import type { Plan } from './data/types'

export default function App() {
  return <StoreProvider><Shell /></StoreProvider>
}

function Shell() {
  const { s } = useStore()
  const [tab, setTab] = useState<Tab>('today')
  const [plan, setPlan] = useState<Plan | null>(null)
  const [msg, setMsg] = useState<string | null>(null)
  const toast = (t: string) => { setMsg(t); setTimeout(() => setMsg(m => (m === t ? null : m)), 2400) }
  const start = (p: Plan) => { if (p.steps.length) setPlan(p); else toast('Пока нечего повторять ✓') }

  return (
    <div className="app">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.div key={tab} style={{ position: 'absolute', inset: 0 }}
          initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}>
          {tab === 'today' && <Today onStart={start} toast={toast} />}
          {tab === 'cards' && <Cards onStart={start} />}
          {tab === 'practice' && <Practice onStart={start} toast={toast} />}
          {tab === 'stats' && <Stats onStart={start} toast={toast} />}
          {tab === 'profile' && <Profile toast={toast} />}
        </motion.div>
      </AnimatePresence>
      <TabBar tab={tab} onChange={setTab} />
      <AnimatePresence>
        {plan && <Session key="s" plan={plan} onClose={() => setPlan(null)} />}
      </AnimatePresence>
      <AnimatePresence>{!s.onboarded && <Onboarding key="o" />}</AnimatePresence>
      <AnimatePresence>
        {msg && (
          <motion.div key={msg} initial={{ y: -40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -40, opacity: 0 }}
            style={{ position: 'absolute', top: 'calc(env(safe-area-inset-top) + 12px)', left: 18, right: 18, zIndex: 99, background: 'var(--surface-2)', border: '1px solid var(--line)', borderRadius: 16, padding: '12px 16px', fontWeight: 800, textAlign: 'center', pointerEvents: 'none' }}>
            {msg}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
