import { useRef } from 'react'
import { motion } from 'motion/react'
import { useStore } from '../store'
import { isValidState } from '../engine/state'
import { ACHIEVEMENTS, effectiveStreak } from '../engine/progress'
import { Rise } from '../components/Anim'
import { Ring } from '../components/Ring'
import { Snow } from '../components/Icons'
import { levelInfo, levelTitle } from '../lib/level'
import { dayKey } from '../lib/date'


export function Profile({ toast }: { toast: (t: string) => void }) {
  const { s, set, reset } = useStore()
  const file = useRef<HTMLInputElement>(null)
  const lv = levelInfo(s.xp)

  const exportData = () => {
    const blob = new Blob([JSON.stringify(s, null, 1)], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `ege-russkiy-kopiya-${dayKey()}.json`
    a.click()
    URL.revokeObjectURL(a.href)
    toast('Копия сохранена в загрузки')
  }
  const importData = async (f?: File) => {
    if (!f) return
    try {
      const data = JSON.parse(await f.text())
      if (!isValidState(data)) throw new Error()
      if (!confirm('Заменить текущий прогресс данными из копии?')) return
      set(() => data)
      toast('Копия загружена')
    } catch { toast('Это не файл копии приложения') }
  }

  return (
    <div className="screen">
      <Rise style={{ textAlign: 'center', marginTop: 8 }}>
        <div style={{ display: 'inline-block' }}>
          <Ring value={lv.cur / lv.need} size={132} stroke={9} color="var(--gold)">
            <div style={{ width: 100, height: 100, borderRadius: '50%', background: 'linear-gradient(145deg,#8b5cf6,#22d3ee)', display: 'grid', placeItems: 'center', fontSize: 48 }}>🎓</div>
          </Ring>
        </div>
        <input value={s.name} onChange={e => set(x => ({ ...x, name: e.target.value.slice(0, 20) }))}
          style={{ display: 'block', margin: '10px auto 0', background: 'none', border: 0, color: 'var(--text)', fontSize: 26, fontWeight: 900, textAlign: 'center', width: '100%', outline: 'none' }} />
        <div className="muted" style={{ fontWeight: 800 }}>Уровень {lv.level} · {levelTitle(lv.level)}</div>
        <div className="muted" style={{ fontSize: 13, marginTop: 4 }}>{lv.cur} / {lv.need} XP до следующего уровня</div>
      </Rise>

      <Rise i={1} className="card row" style={{ marginTop: 18, gap: 14 }}>
        <Snow size={30} />
        <div className="grow">
          <div style={{ fontWeight: 900 }}>Заморозка серии: {s.freezes}</div>
          <div className="muted" style={{ fontSize: 13 }}>Спасает серию, если пропустил день. +1 за каждые 7 дней подряд (до 2). Сейчас серия: {effectiveStreak(s, dayKey())}</div>
        </div>
      </Rise>

      <h2>Награды · {s.achievements.length}/{ACHIEVEMENTS.length}</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
        {ACHIEVEMENTS.map((a, i) => {
          const got = s.achievements.includes(a.id)
          return (
            <motion.div key={a.id} initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.15 + i * 0.05, type: 'spring' }}
              whileTap={{ scale: 0.92 }} onClick={() => toast(`${a.t}: ${a.d}`)}
              className="card" style={{ margin: 0, padding: 12, textAlign: 'center', opacity: got ? 1 : 0.4, filter: got ? undefined : 'grayscale(1)', borderColor: got ? '#5a4500' : undefined }}>
              <div style={{ fontSize: 34 }}>{a.e}</div>
              <div style={{ fontSize: 12, fontWeight: 900, marginTop: 4, lineHeight: 1.2 }}>{a.t}</div>
            </motion.div>
          )
        })}
      </div>

      <h2>Настройки</h2>
      <Rise i={3} className="card">
        <label className="row between">
          <span style={{ fontWeight: 800 }}>📅 Дата экзамена</span>
          <input type="date" value={s.examDate} onChange={e => e.target.value && set(x => ({ ...x, examDate: e.target.value }))}
            style={{ background: 'var(--surface-2)', color: 'var(--text)', border: 0, borderRadius: 12, padding: '8px 10px', fontWeight: 800 }} />
        </label>
      </Rise>
      <Rise i={4} className="card">
        <div style={{ fontWeight: 800, marginBottom: 4 }}>💾 Копия данных</div>
        <div className="muted" style={{ fontSize: 13, marginBottom: 14 }}>Прогресс хранится только на этом телефоне. Сохраняй копию раз в неделю — её можно перенести на другое устройство.</div>
        <div className="row" style={{ gap: 10 }}>
          <button className="btn ghost" style={{ fontSize: 14 }} onClick={exportData}>Сохранить</button>
          <button className="btn ghost" style={{ fontSize: 14 }} onClick={() => file.current?.click()}>Загрузить</button>
        </div>
        <input ref={file} type="file" accept="application/json,.json" hidden onChange={e => { importData(e.target.files?.[0]); e.target.value = '' }} />
      </Rise>
      <Rise i={5} className="card">
        <div style={{ fontWeight: 800 }}>♻️ Начать заново</div>
        <div className="muted" style={{ fontSize: 13, margin: '4px 0 14px' }}>Сотрёт весь прогресс на этом телефоне. Сначала сохрани копию.</div>
        <button className="btn ghost" style={{ fontSize: 14, color: 'var(--bad)' }} onClick={() => { if (confirm('Стереть весь прогресс? Отменить будет нельзя.')) { reset(); toast('Прогресс стёрт') } }}>Стереть прогресс</button>
      </Rise>
      <p className="muted" style={{ textAlign: 'center', fontSize: 12, marginTop: 20 }}>ЕГЭ Русский · версия 0.2 (этап 2: движок, пробные задания)</p>
    </div>
  )
}
