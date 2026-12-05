import { motion } from 'motion/react'
import { IcCards, IcPractice, IcProfile, IcStats, IcToday } from './Icons'
import { buzz } from '../lib/fx'

export type Tab = 'today' | 'cards' | 'practice' | 'stats' | 'profile'
const TABS: { id: Tab; label: string; Icon: (p: { size?: number }) => React.ReactNode }[] = [
  { id: 'today', label: 'Сегодня', Icon: IcToday },
  { id: 'cards', label: 'Карточки', Icon: IcCards },
  { id: 'practice', label: 'Практика', Icon: IcPractice },
  { id: 'stats', label: 'Статистика', Icon: IcStats },
  { id: 'profile', label: 'Профиль', Icon: IcProfile },
]

export function TabBar({ tab, onChange }: { tab: Tab; onChange: (t: Tab) => void }) {
  return (
    <nav className="tabbar">
      {TABS.map(({ id, label, Icon }) => (
        <button key={id} className={'tab' + (tab === id ? ' on' : '')} onClick={() => { if (id !== tab) { buzz(8); onChange(id) } }}>
          {tab === id && <motion.span layoutId="tab-blob" className="blob" transition={{ type: 'spring', stiffness: 500, damping: 35 }} />}
          <Icon size={24} />
          {label}
        </button>
      ))}
    </nav>
  )
}
