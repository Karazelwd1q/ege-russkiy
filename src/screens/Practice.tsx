import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { useStore } from '../store'
import { Rise } from '../components/Anim'
import { GROUP_NAMES, TASKS, type TaskMeta } from '../data/tasks'
import { accColor, accuracy } from '../lib/score'
import { buzz } from '../lib/fx'
import { dayKey } from '../lib/date'
import { QUESTIONS, TASKS_WITH_QUESTIONS } from '../data/bank'
import { practicePlan } from '../engine/picker'
import type { Plan } from '../data/types'

export function Practice({ onStart, toast }: { onStart: (p: Plan) => void; toast: (t: string) => void }) {
  const { s } = useStore()
  const [open, setOpen] = useState<TaskMeta | null>(null)
  const groups = (['text', 'norms', 'spelling', 'punct'] as const).map(g => ({ g, items: TASKS.filter(t => t.group === g) }))
  let k = 0
  const has = (n: number) => TASKS_WITH_QUESTIONS.has(n)
  const train = (n: number) => has(n) ? onStart(practicePlan(s, dayKey(), n)) : toast(`Задания №${n} появятся на этапе 3`)

  return (
    <div className="screen">
      <h1>Практика</h1>
      <div className="row muted" style={{ fontSize: 13, gap: 14, marginTop: -6 }}>
        <span>🟥 &lt;50%</span><span>🟨 50–75%</span><span>🟩 75%+</span>
      </div>
      {groups.map(({ g, items }) => (
        <div key={g}>
          <h2>{GROUP_NAMES[g]}</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10 }}>
            {items.map(t => {
              const st = s.taskStats[t.n], a = accuracy(st), seen = !!st?.total
              return (
                <Rise key={t.n} i={k++ * 0.4}>
                  <motion.button whileTap={{ scale: 0.9 }} onClick={() => { buzz(8); setOpen(t) }}
                    style={{ opacity: has(t.n) ? 1 : 0.45, width: '100%', aspectRatio: '1', borderRadius: 18, background: 'var(--surface)', border: '2px solid var(--line)', boxShadow: `inset 0 -6px 0 ${accColor(a, seen)}`, display: 'grid', placeItems: 'center' }}>
                    <div>
                      <div style={{ fontSize: 24, fontWeight: 900 }}>{t.n}</div>
                      <div className="muted" style={{ fontSize: 11, fontWeight: 800 }}>{seen ? Math.round(a * 100) + '%' : has(t.n) ? '—' : 'скоро'}</div>
                    </div>
                  </motion.button>
                </Rise>
              )
            })}
          </div>
        </div>
      ))}
      <h2>Сочинение</h2>
      <div className="card row" style={{ opacity: 0.6 }}>
        <span style={{ fontSize: 28 }}>📝</span>
        <div><div style={{ fontWeight: 900 }}>№27 · Сочинение</div><div className="muted" style={{ fontSize: 13 }}>Скоро: шаблон, клише и проверка по К1–К10</div></div>
      </div>

      {/* Нижняя шторка с описанием номера */}
      <AnimatePresence>
        {open && (
          <>
            <motion.div key="dim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(null)}
              style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.55)', zIndex: 30 }} />
            <motion.div key="sheet" initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', stiffness: 380, damping: 34 }}
              style={{ position: 'fixed', left: 0, right: 0, bottom: 0, zIndex: 31, maxWidth: 480, margin: '0 auto', background: 'var(--surface)', borderRadius: '26px 26px 0 0', padding: '12px 18px calc(env(safe-area-inset-bottom) + 22px)' }}>
              <div style={{ width: 44, height: 5, borderRadius: 9, background: 'var(--line)', margin: '0 auto 16px' }} />
              <div className="muted" style={{ fontWeight: 800 }}>Задание №{open.n} · {open.max} {open.max === 1 ? 'балл' : 'балла'}</div>
              <div style={{ fontSize: 24, fontWeight: 900, margin: '4px 0 14px' }}>{open.title}</div>
              {(() => {
                const st = s.taskStats[open.n], a = accuracy(st)
                return (
                  <div className="row" style={{ gap: 8, marginBottom: 18, flexWrap: 'wrap' }}>
                    <span className="chip">Решено: {st?.total ?? 0}</span>
                    <span className="chip">В банке: {QUESTIONS.filter(q => q.task === open.n).length}</span>
                    <span className="chip" style={{ color: accColor(a, !!st?.total) }}>Точность: {st?.total ? Math.round(a * 100) + '%' : '—'}</span>
                  </div>
                )
              })()}
              <button className="btn" onClick={() => { const n = open.n; setOpen(null); train(n) }}>Тренировать</button>
              <div className="muted" style={{ fontSize: 13, fontWeight: 800, margin: '16px 0 8px' }}>Ещё задания в оригинале (откроется сайт):</div>
              <div className="row" style={{ gap: 8 }}>
                <a className="btn ghost" style={{ flex: 1, textDecoration: 'none', textAlign: 'center' }} target="_blank" rel="noopener noreferrer"
                  href="https://ege.fipi.ru/bank/index.php?proj=AF0ED3F2557F8FFC4C06F80B6803FD26">Банк ФИПИ</a>
                <a className="btn ghost" style={{ flex: 1, textDecoration: 'none', textAlign: 'center' }} target="_blank" rel="noopener noreferrer"
                  href="https://rus-ege.sdamgia.ru/prob_catalog">Решу ЕГЭ</a>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}
