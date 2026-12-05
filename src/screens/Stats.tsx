import { motion } from 'motion/react'
import { useStore } from '../store'
import { Rise } from '../components/Anim'
import { Ring } from '../components/Ring'
import { ESSAY_MAX, GROUP_NAMES, TASKS } from '../data/tasks'
import { TASKS_WITH_QUESTIONS } from '../data/bank'
import type { Plan } from '../data/types'
import { accColor, accuracy, forecast, FORECAST_MIN_ANSWERS, goalPlan, sectionStats } from '../lib/score'
import { effectiveStreak } from '../engine/progress'
import { practicePlan } from '../engine/picker'
import { addDays, dayKey } from '../lib/date'

const GOAL = 81

// График прогноза по дням: линия, точки и пунктир цели
function ScoreChart({ points }: { points: [string, number][] }) {
  const W = 320, H = 130, P = 22
  const lo = Math.max(0, Math.min(GOAL - 10, ...points.map(p => p[1])) - 5), hi = 100
  const x = (i: number) => P + (i * (W - P * 2)) / Math.max(1, points.length - 1)
  const y = (v: number) => H - P - ((v - lo) * (H - P * 2)) / (hi - lo)
  const d = points.map((p, i) => `${i ? 'L' : 'M'}${x(i)},${y(p[1])}`).join(' ')
  const fmt = (k: string) => k.slice(8, 10) + '.' + k.slice(5, 7)
  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', display: 'block' }}>
      <line x1={P} x2={W - P} y1={y(GOAL)} y2={y(GOAL)} stroke="var(--gold)" strokeDasharray="5 5" strokeWidth={1.5} />
      <text x={P} y={y(GOAL) - 5} fill="var(--gold)" fontSize={11} fontWeight={800}>цель {GOAL}</text>
      <motion.path d={d} fill="none" stroke="var(--accent)" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round"
        initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.1, ease: 'easeOut' }} />
      {points.map((p, i) => <circle key={p[0]} cx={x(i)} cy={y(p[1])} r={i === points.length - 1 ? 5 : 3} fill={i === points.length - 1 ? 'var(--accent)' : 'var(--surface)'} stroke="var(--accent)" strokeWidth={2} />)}
      <text x={x(points.length - 1)} y={y(points[points.length - 1][1]) - 10} fill="var(--text)" fontSize={13} fontWeight={900} textAnchor="middle">{points[points.length - 1][1]}</text>
      <text x={P} y={H - 4} fill="var(--muted)" fontSize={10} fontWeight={700}>{fmt(points[0][0])}</text>
      <text x={W - P} y={H - 4} fill="var(--muted)" fontSize={10} fontWeight={700} textAnchor="end">{fmt(points[points.length - 1][0])}</text>
    </svg>
  )
}

export function Stats({ onStart, toast }: { onStart: (p: Plan) => void; toast: (t: string) => void }) {
  const { s, set } = useStore()
  const today = dayKey()
  const f = forecast(s.taskStats, s.essay)
  const logs = Object.values(s.history)
  const solved = logs.reduce((a, d) => a + d.total, 0)
  const right = logs.reduce((a, d) => a + d.correct, 0)
  const minutes = logs.reduce((a, d) => a + d.minutes, 0)
  const points = Object.entries(s.scores ?? {}).sort((a, b) => a[0].localeCompare(b[0])).slice(-30)
  const plan = goalPlan(s.taskStats, s.essay, GOAL)
  const train = (n: number) => TASKS_WITH_QUESTIONS.has(n) ? onStart(practicePlan(s, today, n)) : toast(`Заданий №${n} пока нет`)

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
                Часть 1: {f.part1} из {f.part1Max}<br />Сочинение: {f.essay} из {ESSAY_MAX}<br />Решено номеров: {f.covered} из 26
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
        <div style={{ marginTop: 16, paddingTop: 14, borderTop: '1px solid var(--line)' }}>
          <div className="row between" style={{ fontSize: 14, fontWeight: 800 }}>
            <span>✍️ Сочинение (твоя оценка)</span>
            <span style={{ color: s.essay === undefined ? 'var(--muted)' : 'var(--text)' }}>{s.essay === undefined ? `≈${f.essay} — не указано` : `${s.essay} из ${ESSAY_MAX}`}</span>
          </div>
          <input type="range" min={0} max={ESSAY_MAX} step={1} value={s.essay ?? f.essay} aria-label="Баллы за сочинение"
            onChange={e => { const v = Number(e.target.value); set(x => ({ ...x, essay: v })) }}
            style={{ width: '100%', marginTop: 10, accentColor: 'var(--accent)' }} />
          <div className="muted" style={{ fontSize: 12, lineHeight: 1.4 }}>Поставь, сколько баллов получаешь за сочинение у учителя или на пробниках. Прогноз пересчитается.</div>
        </div>
      </Rise>

      {f.ready && (
        <>
          <h2>План до цели</h2>
          <Rise i={1} className="card" style={{ borderLeft: '4px solid var(--gold)' }}>
            {plan.reached ? (
              <div style={{ lineHeight: 1.5 }}>🏆 Прогноз уже {f.test} — цель {GOAL}+ достигнута. Держи уровень: задание дня каждый день.</div>
            ) : (
              <>
                <div style={{ lineHeight: 1.5, marginBottom: 10 }}>
                  Подтяни эти номера до 90% — прогноз станет <b style={{ color: plan.after >= GOAL ? 'var(--good)' : 'var(--gold)' }}>≈{plan.after}</b>
                  {plan.after < GOAL ? '. До цели этого пока мало — когда подтянешь их, план покажет следующие номера.' : '.'}
                </div>
                {plan.steps.map(st => (
                  <div key={st.n} className="row between" style={{ padding: '8px 0', borderTop: '1px solid var(--line)', gap: 10, cursor: 'pointer' }} onClick={() => train(st.n)}>
                    <div>
                      <b>№{st.n}</b> <span className="muted" style={{ fontSize: 13 }}>{st.title}</span>
                    </div>
                    <span className="chip" style={{ color: accColor(st.acc, !!s.taskStats[st.n]?.total), whiteSpace: 'nowrap' }}>{s.taskStats[st.n]?.total ? Math.round(st.acc * 100) + '%' : 'не решал'} →</span>
                  </div>
                ))}
              </>
            )}
          </Rise>
        </>
      )}

      <h2>Рост прогноза</h2>
      <Rise i={2} className="card">
        {points.length >= 2 ? <ScoreChart points={points} /> : (
          <div className="muted" style={{ fontSize: 14, lineHeight: 1.5 }}>📈 График появится, когда прогноз будет посчитан хотя бы в два разных дня. Он записывается в конце каждого занятия.</div>
        )}
      </Rise>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 12 }}>
        {[
          ['🔥', effectiveStreak(s, today), 'дней подряд'],
          ['🏅', s.bestStreak, 'лучшая серия'],
          ['✅', solved, 'заданий решено'],
          ['🎯', solved ? Math.round((right / solved) * 100) + '%' : '—', 'точность'],
          ['⏱️', minutes < 60 ? minutes + ' мин' : Math.round(minutes / 6) / 10 + ' ч', 'всего занятий'],
          ['📅', logs.filter(d => d.done).length, 'дней с занятиями'],
        ].map(([e, v, l], i) => (
          <Rise key={l as string} i={3 + i} className="card" style={{ padding: 14, margin: 0 }}>
            <div style={{ fontSize: 13 }} className="muted">{e} {l}</div>
            <div style={{ fontSize: 26, fontWeight: 900, marginTop: 2 }}>{v}</div>
          </Rise>
        ))}
      </div>

      <h2>Разделы</h2>
      <Rise i={9} className="card">
        {sectionStats(s.taskStats).map((x, i) => (
          <div key={x.group} style={{ paddingTop: i ? 12 : 0, marginTop: i ? 12 : 0, borderTop: i ? '1px solid var(--line)' : undefined }}>
            <div className="row between" style={{ fontWeight: 900 }}>
              <span>{GROUP_NAMES[x.group]}</span>
              <span style={{ color: accColor(x.acc, x.total > 0) === 'var(--surface-2)' ? 'var(--muted)' : accColor(x.acc) }}>{x.total ? Math.round(x.acc * 100) + '%' : '—'}</span>
            </div>
            <div className="bar" style={{ height: 8, marginTop: 8 }}>
              <motion.i initial={{ width: 0 }} animate={{ width: `${x.acc * 100}%` }} transition={{ delay: 0.3 + i * 0.1, duration: 0.6 }} style={{ background: accColor(x.acc, x.total > 0) }} />
            </div>
            <div className="row" style={{ gap: 6, marginTop: 8, flexWrap: 'wrap', fontSize: 13 }}>
              <span className="muted">{x.total ? `${x.total} ответов · слабее всего:` : 'Ещё не решал — начни с любого номера:'}</span>
              {(x.weakest.length ? x.weakest.map(t => t.n) : x.tasks.slice(0, 2)).map(n => (
                <button key={n} className="chip" style={{ cursor: 'pointer', border: 'none', color: 'var(--text)', fontWeight: 900 }} onClick={() => train(n)}>
                  №{n}{s.taskStats[n]?.total ? ' · ' + Math.round(accuracy(s.taskStats[n]) * 100) + '%' : ''} ▸
                </button>
              ))}
            </div>
          </div>
        ))}
      </Rise>

      <h2>Календарь занятий</h2>
      <Rise i={10} className="card">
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
      <Rise i={11} className="card">
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 3, height: 140 }}>
          {TASKS.map((t, i) => {
            const a = accuracy(s.taskStats[t.n])
            return (
              <div key={t.n} style={{ flex: 1, height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', alignItems: 'center', cursor: 'pointer' }} onClick={() => train(t.n)}>
                <motion.div initial={{ height: 0 }} animate={{ height: `${Math.max(4, a * 100)}%` }} transition={{ delay: 0.3 + i * 0.025, type: 'spring', stiffness: 120, damping: 18 }}
                  style={{ width: '100%', borderRadius: '5px 5px 2px 2px', background: accColor(a, !!s.taskStats[t.n]?.total) }} />
              </div>
            )
          })}
        </div>
        <div style={{ display: 'flex', gap: 3, marginTop: 6 }}>
          {TASKS.map(t => <div key={t.n} className="muted" style={{ flex: 1, textAlign: 'center', fontSize: 9, fontWeight: 800 }}>{t.n}</div>)}
        </div>
        <div className="muted" style={{ fontSize: 12, marginTop: 8, textAlign: 'center' }}>Нажми на столбик — откроется тренировка номера</div>
      </Rise>
      <p className="muted" style={{ fontSize: 12, textAlign: 'center', marginTop: 14 }}>Прогноз приблизительный: шкала перевода 2027 года по данным 4ege.ru, сверка с документами ФИПИ не делалась</p>
    </div>
  )
}
