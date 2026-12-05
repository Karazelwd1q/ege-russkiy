import { motion } from 'motion/react'
import { useStore } from '../store'
import { Rise } from '../components/Anim'
import { Ring } from '../components/Ring'
import { TASKS } from '../data/tasks'
import { accColor, accuracy, forecast, FORECAST_MIN_ANSWERS } from '../lib/score'
import { effectiveStreak } from '../engine/progress'
import { addDays, dayKey } from '../lib/date'

const GOAL = 81

export function Stats() {
  const { s } = useStore()
  const f = forecast(s.taskStats)
  const logs = Object.values(s.history)
  const solved = logs.reduce((a, d) => a + d.total, 0)
  const right = logs.reduce((a, d) => a + d.correct, 0)
  const minutes = logs.reduce((a, d) => a + d.minutes, 0)

  // Календарь: 12 недель, колонки — недели, строки — дни (Пн..Вс)
  const weeks = 12
  const start = addDays(new Date(), -((new Date().getDay() + 6) % 7) - (weeks - 1) * 7)
  const cells = Array.from({ length: weeks * 7 }, (_, i) => addDays(start, i))
  const maxMin = Math.max(1, ...logs.map(d => d.minutes))

  return (
    <div className="screen">
      <h1>Статистика</h1>

      <Rise className="card" style={{ background: 'linear-gradient(150deg,#2a1d5c,#171a23 70%)', borderColor: '#3b2d78' }}>
        {f.ready ? (
          <div className="row" style={{ gap: 18 }}>
            <Ring value={f.test / 100} size={128} stroke={13} color={f.test >= GOAL ? 'var(--good)' : 'var(--accent)'}>
              <div>
                <div style={{ fontSize: 38, fontWeight: 900, lineHeight: 1 }}>≈{f.test}</div>
                <div className="muted" style={{ fontSize: 12, fontWeight: 800 }}>баллов</div>
              </div>
            </Ring>
            <div>
              <div style={{ fontWeight: 900, fontSize: 19 }}>Прогноз на ЕГЭ</div>
              <div className="muted" style={{ fontSize: 13, marginTop: 4, lineHeight: 1.45 }}>
                Часть 1: {f.part1} из {f.part1Max}<br />Решено номеров: {f.covered} из 26<br />Сочинение пока ≈60%
              </div>
              <div className="chip" style={{ display: 'inline-block', marginTop: 10, color: 'var(--gold)' }}>Цель: {GOAL}+ · {f.test >= GOAL ? 'есть!' : `ещё ${GOAL - f.test}`}</div>
            </div>
          </div>
        ) : (
          <div className="row" style={{ gap: 18 }}>
            <Ring value={f.answers / FORECAST_MIN_ANSWERS} size={110} stroke={12}>
              <div style={{ fontSize: 22, fontWeight: 900 }}>{f.answers}/{FORECAST_MIN_ANSWERS}</div>
            </Ring>
            <div>
              <div style={{ fontWeight: 900, fontSize: 19 }}>Прогноз на ЕГЭ</div>
              <div className="muted" style={{ fontSize: 13, marginTop: 4, lineHeight: 1.45 }}>Появится после {FORECAST_MIN_ANSWERS} ответов на задания. Осталось {FORECAST_MIN_ANSWERS - f.answers}.</div>
            </div>
          </div>
        )}
      </Rise>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 12 }}>
        {[
          ['🔥', effectiveStreak(s, dayKey()), 'дней подряд'],
          ['🏅', s.bestStreak, 'лучшая серия'],
          ['✅', solved, 'заданий решено'],
          ['🎯', solved ? Math.round((right / solved) * 100) + '%' : '—', 'точность'],
          ['⏱️', minutes < 60 ? minutes + ' мин' : Math.round(minutes / 6) / 10 + ' ч', 'всего занятий'],
          ['📅', logs.filter(d => d.done).length, 'дней с занятиями'],
        ].map(([e, v, l], i) => (
          <Rise key={l as string} i={1 + i} className="card" style={{ padding: 14, margin: 0 }}>
            <div style={{ fontSize: 13 }} className="muted">{e} {l}</div>
            <div style={{ fontSize: 26, fontWeight: 900, marginTop: 2 }}>{v}</div>
          </Rise>
        ))}
      </div>

      <h2>Календарь занятий</h2>
      <Rise i={7} className="card">
        <div style={{ display: 'grid', gridTemplateRows: 'repeat(7, 1fr)', gridAutoFlow: 'column', gap: 4 }}>
          {cells.map((d, i) => {
            const k = dayKey(d), log = s.history[k], future = d > new Date()
            const lvl = log ? 0.25 + 0.75 * (log.minutes / maxMin) : 0
            return (
              <motion.div key={k} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.2 + i * 0.004 }}
                title={log ? `${k}: ${log.minutes} мин` : k}
                style={{ aspectRatio: '1', borderRadius: 5, background: future ? 'transparent' : log ? `rgba(139,92,246,${lvl})` : 'var(--surface-2)' }} />
            )
          })}
        </div>
        <div className="row muted" style={{ fontSize: 12, marginTop: 10, justifyContent: 'flex-end', gap: 5 }}>
          меньше {[0.25, 0.5, 0.75, 1].map(o => <span key={o} style={{ width: 12, height: 12, borderRadius: 3, background: `rgba(139,92,246,${o})` }} />)} больше
        </div>
      </Rise>

      <h2>Точность по номерам</h2>
      <Rise i={8} className="card">
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 3, height: 140 }}>
          {TASKS.map((t, i) => {
            const a = accuracy(s.taskStats[t.n])
            return (
              <div key={t.n} style={{ flex: 1, height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', alignItems: 'center' }}>
                <motion.div initial={{ height: 0 }} animate={{ height: `${Math.max(4, a * 100)}%` }} transition={{ delay: 0.3 + i * 0.025, type: 'spring', stiffness: 120, damping: 18 }}
                  style={{ width: '100%', borderRadius: '5px 5px 2px 2px', background: accColor(a, !!s.taskStats[t.n]?.total) }} />
              </div>
            )
          })}
        </div>
        <div style={{ display: 'flex', gap: 3, marginTop: 6 }}>
          {TASKS.map(t => <div key={t.n} className="muted" style={{ flex: 1, textAlign: 'center', fontSize: 9, fontWeight: 800 }}>{t.n}</div>)}
        </div>
      </Rise>
      <p className="muted" style={{ fontSize: 12, textAlign: 'center', marginTop: 14 }}>Прогноз приблизительный: шкала перевода баллов будет уточнена по данным ФИПИ</p>
    </div>
  )
}
