import { motion } from 'motion/react'
import { useStore } from '../store'
import { Rise } from '../components/Anim'
import { Ring } from '../components/Ring'
import { Flame, Gem } from '../components/Icons'
import { addDays, dayKey, daysUntil, plural, WEEKDAYS } from '../lib/date'
import { NATIONAL_WEAK, TASKS } from '../data/tasks'
import { TASKS_WITH_QUESTIONS } from '../data/bank'
import { accColor, accuracy } from '../lib/score'
import { ALL_DECK_IDS, dueIds, newIds, newLeft } from '../engine/cards'
import { buildDaily, DAILY_CARDS, DAILY_TASKS, pickQuestions, practicePlan, smoothAcc } from '../engine/picker'
import { CHEST_DAYS, chestState, effectiveStreak, openChest, weekDone } from '../engine/progress'
import { bigCelebration, buzz } from '../lib/fx'
import type { Plan } from '../data/types'

const TIPS = [
  'НАдеть — на себя, ОДеть — кого-то. «Надеть одежду, одеть Надежду».',
  'Деепричастный оборот обособляется запятыми с двух сторон.',
  'Стеклянный, оловянный, деревянный — три исключения с НН в суффиксе -ЯН-/-АН-.',
  'Слово «однако» в начале предложения — союз, запятая после него не нужна.',
  'Глаголы на -ИТЬ — II спряжение, кроме брить и стелить.',
  'После русских приставок на согласный И меняется на Ы: безыскусный, предыстория.',
]

export function Today({ onStart, toast }: { onStart: (p: Plan) => void; toast: (t: string) => void }) {
  const { s, set } = useStore()
  const today = dayKey()
  const daily = s.daily?.date === today ? s.daily : null
  const done = !!daily?.finished
  const progress = daily ? Math.min(1, daily.cursor / Math.max(1, daily.steps.length)) : 0
  const streak = effectiveStreak(s, today)
  const days = daysUntil(s.examDate)

  // Состав задания дня: уже собранное или прикидка
  const cardsCount = daily ? daily.steps.filter(x => x.kind === 'card' && !x.again).length
    : Math.min(DAILY_CARDS, ALL_DECK_IDS.reduce((a, d) => a + dueIds(d, s, today).length, 0) + Math.min(8, newLeft(s, today), ALL_DECK_IDS.reduce((a, d) => a + newIds(d, s).length, 0)))
  const tasksCount = daily ? daily.steps.filter(x => x.kind === 'q' && !x.challenge).length : DAILY_TASKS

  const startDaily = () => {
    if (done) {
      const qs = pickQuestions(s, today, DAILY_TASKS)
      onStart({ kind: 'practice', title: 'Доп. тренировка', steps: qs.map(q => ({ kind: 'q', qid: q.id })) })
    } else if (daily) {
      onStart({ kind: 'daily', title: 'Задание дня', steps: daily.steps, cursor: daily.cursor, results: daily.results })
    } else {
      const p = buildDaily(s, today)
      set(x => ({ ...x, daily: { date: today, steps: p.steps, cursor: 0, results: [], finished: false } }))
      onStart(p)
    }
  }

  // Слабые места: свои по статистике, пока данных мало — добавляем слабые по стране
  const mine = TASKS.filter(t => s.taskStats[t.n]?.total).sort((a, b) => smoothAcc(s.taskStats[a.n]) - smoothAcc(s.taskStats[b.n])).slice(0, 4)
  const weak = [...mine, ...TASKS.filter(t => NATIONAL_WEAK.includes(t.n) && !mine.includes(t))].slice(0, 4)
  const train = (n: number) => TASKS_WITH_QUESTIONS.has(n) ? onStart(practicePlan(s, today, n)) : toast(`Задания №${n} появятся на этапе 3`)

  const week = Array.from({ length: 7 }, (_, i) => addDays(new Date(), i - 6))
  const tip = TIPS[new Date().getDate() % TIPS.length]
  const hour = new Date().getHours()
  const hello = hour < 6 ? 'Доброй ночи' : hour < 12 ? 'Доброе утро' : hour < 18 ? 'Добрый день' : 'Добрый вечер'

  // Напоминание вечером, если сегодня ещё не занимался (пуш-уведомлений нет — только здесь)
  const remind = hour >= 17 && !s.history[today]?.done
  const left = 24 - hour
  const chest = chestState(s, today)
  const openTheChest = () => {
    const r = openChest(s, today)
    if (!r.text) return
    set(x => openChest(x, today).state)
    bigCelebration(); buzz([30, 60, 30])
    toast('🎁 Сундук открыт: ' + r.text)
  }

  return (
    <div className="screen">
      <Rise className="row between">
        <div>
          <div className="muted" style={{ fontSize: 14 }}>{hello}</div>
          <h1 style={{ margin: 0 }}>{s.name || 'Ученик'} 👋</h1>
        </div>
        <div className="row" style={{ gap: 8 }}>
          <span className="pill"><Flame size={20} lit={streak > 0} />{streak}</span>
          <span className="pill"><Gem size={18} />{s.xp}</span>
        </div>
      </Rise>

      <Rise i={1} className="card" style={{ marginTop: 18, padding: '14px 12px' }}>
        <div className="row between">
          {week.map((d, i) => {
            const k = dayKey(d), isToday = k === today
            return (
              <div key={k} style={{ textAlign: 'center', flex: 1 }}>
                <div className="muted" style={{ fontSize: 12, fontWeight: 800, color: isToday ? 'var(--text)' : undefined }}>{WEEKDAYS[d.getDay()]}</div>
                <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.15 + i * 0.05, type: 'spring', stiffness: 500, damping: 14 }}
                  style={{ marginTop: 6, display: 'grid', placeItems: 'center', height: 34, borderRadius: 12, background: isToday ? 'var(--surface-2)' : undefined }}>
                  <Flame size={24} lit={!!s.history[k]?.done} />
                </motion.div>
              </div>
            )
          })}
        </div>
      </Rise>

      {remind && (
        <Rise i={2} className="card" style={{ marginTop: 12, borderColor: 'var(--fire)', background: 'linear-gradient(145deg,#3a1d12,#171a23 75%)' }}>
          <div style={{ fontWeight: 900, fontSize: 16 }}>{streak > 0 ? `🔥 Серия ${streak} ${plural(streak, 'день', 'дня', 'дней')} ждёт тебя` : '🔥 Начни новую серию сегодня'}</div>
          <div className="muted" style={{ fontSize: 13, marginTop: 4, lineHeight: 1.45 }}>
            До полуночи {left} {plural(left, 'час', 'часа', 'часов')}.{' '}
            {streak > 0 ? (s.freezes > 0 ? `Если пропустишь — спишется заморозка (есть ${s.freezes}).` : 'Если пропустишь — серия обнулится.') : 'Хватит одного задания дня.'}
          </div>
        </Rise>
      )}

      <Rise i={2} className="card" style={{ marginTop: 12, background: 'linear-gradient(145deg,#2a1d5c 0%,#1a1630 60%,#171a23 100%)', borderColor: '#3b2d78' }}>
        <div className="row" style={{ gap: 16, alignItems: 'center' }}>
          <Ring value={done ? 1 : progress} size={92} stroke={10} color={done ? 'var(--good)' : 'var(--accent)'}>
            {done ? <span style={{ fontSize: 30 }}>✅</span> : progress > 0 ? <span style={{ fontSize: 20, fontWeight: 900 }}>{Math.round(progress * 100)}%</span> : <span style={{ fontSize: 30 }}>🎯</span>}
          </Ring>
          <div className="grow">
            <div style={{ fontSize: 22, fontWeight: 900 }}>Задание дня</div>
            <div className="muted" style={{ fontSize: 14, marginTop: 2 }}>≈ 15 минут · 3 части</div>
            <div style={{ marginTop: 10, fontSize: 14, lineHeight: 1.7 }}>
              <div>🔁 Карточки · {cardsCount}</div>
              <div>✍️ {tasksCount} {plural(tasksCount, 'задание', 'задания', 'заданий')} по слабым местам</div>
              <div>⚡ Задание-вызов · ×3 опыта</div>
            </div>
          </div>
        </div>
        <motion.button className={'btn' + (done ? ' good' : '')} style={{ marginTop: 16 }} onClick={startDaily}
          animate={done ? {} : { scale: [1, 1.025, 1] }} transition={{ repeat: Infinity, duration: 2.2 }}>
          {done ? 'Выполнено · ещё тренировка?' : progress > 0 ? 'Продолжить' : 'Начать'}
        </motion.button>
      </Rise>

      <Rise i={3} className="card" style={{ borderColor: chest.ready ? 'var(--gold)' : undefined }}>
        <div className="row" style={{ gap: 14 }}>
          <motion.div style={{ fontSize: 40, lineHeight: 1 }} animate={chest.ready ? { rotate: [0, -10, 10, -6, 6, 0] } : {}} transition={{ repeat: Infinity, repeatDelay: 1.4, duration: 0.6 }}>
            {chest.opened ? '🔓' : '🎁'}
          </motion.div>
          <div className="grow">
            <div style={{ fontWeight: 900 }}>Недельный сундук</div>
            <div className="muted" style={{ fontSize: 13 }}>
              {chest.opened ? 'Открыт! Новый — с понедельника' : chest.ready ? 'Готов! Открой и забери награду' : `Позанимайся ${CHEST_DAYS} дней за неделю: ${chest.days} из ${CHEST_DAYS}`}
            </div>
            <div className="row" style={{ gap: 5, marginTop: 8 }}>
              {weekDone(s, today).map((ok, i) => (
                <span key={i} style={{ flex: 1, height: 7, borderRadius: 9, background: ok ? 'var(--gold)' : 'var(--surface-2)' }} />
              ))}
            </div>
          </div>
        </div>
        {chest.ready && <button className="btn" style={{ marginTop: 14, background: 'var(--gold)', color: '#1a1405' }} onClick={openTheChest}>Открыть сундук</button>}
      </Rise>

      <Rise i={4} className="card row" style={{ gap: 16 }}>
        <div style={{ fontSize: 44, fontWeight: 900, color: 'var(--gold)', lineHeight: 1 }}>{days}</div>
        <div>
          <div style={{ fontWeight: 900 }}>{plural(days, 'день', 'дня', 'дней')} до ЕГЭ</div>
          <div className="muted" style={{ fontSize: 13 }}>
            {new Date(s.examDate + 'T00:00:00').toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' })} · дату можно изменить в профиле
          </div>
        </div>
      </Rise>

      <h2>Слабые места</h2>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
        {weak.map((t, i) => {
          const st = s.taskStats[t.n], seen = !!st?.total, a = accuracy(st)
          return (
            <Rise key={t.n} i={5 + i} className="card" style={{ padding: 14, cursor: 'pointer', margin: 0 }} onClick={() => train(t.n)}>
              <div className="row between">
                <span style={{ fontSize: 22, fontWeight: 900 }}>№{t.n}</span>
                <span style={{ fontWeight: 900, fontSize: seen ? 16 : 11, color: seen ? accColor(a) : 'var(--muted)' }}>{seen ? Math.round(a * 100) + '%' : 'по стране'}</span>
              </div>
              <div className="muted" style={{ fontSize: 13, marginTop: 4, minHeight: 34 }}>{t.title}</div>
              <div className="bar" style={{ height: 6, marginTop: 8 }}><i style={{ width: `${a * 100}%`, background: accColor(a) }} /></div>
            </Rise>
          )
        })}
      </div>

      <h2>Совет дня</h2>
      <Rise i={9} className="card" style={{ borderLeft: '4px solid var(--cyan)' }}>
        <div style={{ lineHeight: 1.5 }}>💡 {tip}</div>
      </Rise>
    </div>
  )
}
