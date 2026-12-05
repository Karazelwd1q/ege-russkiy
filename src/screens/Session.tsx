import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { useStore } from '../store'
import type { Plan, Res, Step } from '../data/types'
import { QMAP } from '../data/bank'
import { getCard } from '../engine/cards'
import { ACHIEVEMENTS, answerCard, answerQuestion, addMinutes, finishSession } from '../engine/progress'
import { IcClose } from '../components/Icons'
import { FlashCard } from '../components/FlashCard'
import { Pop } from '../components/Anim'
import { bigCelebration, burst, buzz } from '../lib/fx'
import { dayKey } from '../lib/date'

const norm = (s: string) => s.trim().toLowerCase().replace(/ё/g, 'е').replace(/[\s,.;]+/g, '')
// Ответ из цифр засчитывается в любом порядке: «312» = «123»
const canon = (s: string) => { const n = norm(s); return /^\d+$/.test(n) ? [...n].sort().join('') : n }
const PRAISE = ['Отлично!', 'Верно!', 'Так держать!', 'Супер!', 'В точку!']
const sameSet = (a: number[], b: number[]) => a.length === b.length && a.every(x => b.includes(x))

type Summary = { xp: number; newAch: string[]; streakUp: boolean; right: number; total: number }

export function Session({ plan, onClose }: { plan: Plan; onClose: () => void }) {
  const { s, set } = useStore()
  const today = useRef(dayKey()).current
  const [steps, setSteps] = useState<Step[]>(plan.steps)
  const [i, setI] = useState(plan.cursor ?? 0)
  const [results, setResults] = useState<Res[]>(plan.results ?? [])
  const [pick, setPick] = useState<number[]>([])
  const [text, setText] = useState('')
  const [checked, setChecked] = useState<null | boolean>(null)
  const [flipped, setFlipped] = useState(false)
  const [combo, setCombo] = useState(0)
  const [summary, setSummary] = useState<Summary | null>(null)
  const started = useRef(Date.now())
  const xpStart = useRef(s.xp)
  const sRef = useRef(s); sRef.current = s
  const finishedRef = useRef(false)

  const step = steps[i]
  const done = i >= steps.length
  const q = step?.kind === 'q' ? QMAP.get(step.qid) : undefined
  const card = step?.kind === 'card' ? getCard(step.cardId) : null
  const minutes = () => Math.max(1, Math.round((Date.now() - started.current) / 60000))

  // Переход к следующему шагу. Ошибочную карточку повторяем в конце занятия
  const advance = (res: Res, requeue = false) => {
    const nSteps = requeue && step ? [...steps, { ...step, again: true } as Step] : steps
    const nRes = [...results, res], nI = i + 1
    setSteps(nSteps); setResults(nRes); setI(nI)
    setPick([]); setText(''); setChecked(null); setFlipped(false)
    if (plan.kind === 'daily') set(x => ({ ...x, daily: x.daily && { ...x.daily, steps: nSteps, cursor: nI, results: nRes } }))
  }

  // Итог считаем один раз, когда шаги закончились
  useEffect(() => {
    if (!done || finishedRef.current) return
    finishedRef.current = true
    const r = finishSession(sRef.current, plan.kind, results, minutes(), today)
    set(() => r.state)
    const qs = results.filter(x => !x.card)
    setSummary({ xp: r.state.xp - xpStart.current, newAch: r.newAch, streakUp: r.streakUp, right: qs.filter(x => x.ok).length, total: qs.length })
    setTimeout(bigCelebration, 250)
  }, [done]) // eslint-disable-line react-hooks/exhaustive-deps

  const quit = () => {
    if (!done && results.length > (plan.results?.length ?? 0)) set(x => addMinutes(x, minutes(), today))
    onClose()
  }

  const check = () => {
    if (!q || !step || step.kind !== 'q') return
    const ok = q.kind === 'choice' ? sameSet(pick, q.correct) : q.answer.some(a => q.ordered ? norm(a) === norm(text) : canon(a) === canon(text))
    setChecked(ok)
    set(x => answerQuestion(x, q, ok, !!step.challenge, today))
    if (ok) { buzz(15); burst(); setCombo(c => c + 1) } else { buzz([30, 60, 30]); setCombo(0) }
  }
  const nextQ = () => q && advance({ ok: !!checked, task: q.task, challenge: step?.kind === 'q' && step.challenge })

  const onCard = (ok: boolean) => {
    if (!step || step.kind !== 'card') return
    buzz(ok ? 12 : [20, 40, 20])
    set(x => answerCard(x, step.cardId, ok, !!step.again, today))
    advance({ ok, card: true }, !ok && !step.again)
  }

  // Подпись части для задания дня
  const part = !step ? '' : step.kind === 'card' ? `${card?.emoji ?? '🔁'} Карточки · ${card?.deckTitle ?? ''}` : step.challenge ? '⚡ Задание-вызов · ×3 опыта' : plan.kind === 'practice' && plan.title.includes('№') ? plan.title : `${plan.title} · №${q?.task}`

  return (
    <motion.div className="overlay" initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', stiffness: 320, damping: 34 }}>
      <div className="row">
        <button className="muted" onClick={quit} aria-label="Закрыть"><IcClose /></button>
        <div className="bar grow" style={{ height: 14 }}>
          <motion.i animate={{ width: `${(Math.min(i, steps.length) / Math.max(1, steps.length)) * 100}%` }} transition={{ type: 'spring', stiffness: 200, damping: 20 }}
            style={{ background: 'linear-gradient(90deg,var(--good),#6ee7b7)' }} />
        </div>
        <AnimatePresence>
          {combo >= 2 && (
            <motion.span key={combo} initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} className="pill" style={{ color: 'var(--fire)', padding: '4px 10px' }}>×{combo}</motion.span>
          )}
        </AnimatePresence>
      </div>

      {done ? (
        summary && <Result summary={summary} plan={plan} onClose={onClose} />
      ) : card && step?.kind === 'card' ? (
        <>
          <div className="muted" style={{ textAlign: 'center', marginTop: 18, fontWeight: 800 }}>{part}{step.again ? ' · ещё раз' : ''}</div>
          <div className="grow" style={{ display: 'grid', placeItems: 'center' }}>
            <FlashCard key={i} card={card} flipped={flipped} onFlip={() => setFlipped(true)} onAnswer={onCard} />
          </div>
          {flipped ? (
            <div className="row" style={{ gap: 12 }}>
              <button className="btn bad" onClick={() => onCard(false)}>Повторить</button>
              <button className="btn good" onClick={() => onCard(true)}>Знаю</button>
            </div>
          ) : (
            <button className="btn ghost" onClick={() => { buzz(6); setFlipped(true) }}>Показать ответ</button>
          )}
          <div className="muted" style={{ textAlign: 'center', fontSize: 12, marginTop: 10, minHeight: 16 }}>{flipped ? 'или смахни карточку влево / вправо' : 'сначала вспомни сам'}</div>
        </>
      ) : q ? (
        <>
          <AnimatePresence mode="wait">
            <motion.div key={i} className="grow" initial={{ x: 60, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -60, opacity: 0 }} transition={{ duration: 0.22 }}
              style={{ paddingTop: 26, overflowY: 'auto', paddingBottom: checked !== null ? 260 : 12 }}>
              <div className="muted" style={{ fontWeight: 900, fontSize: 14, color: step?.kind === 'q' && step.challenge ? 'var(--fire)' : undefined }}>{part}</div>
              <div style={{ fontSize: q.prompt.length > 80 ? 17 : 22, fontWeight: 900, margin: '10px 0 8px', lineHeight: 1.3 }}>{q.prompt}</div>
              {q.text && <div className="card" style={{ marginTop: 12, lineHeight: 1.6, fontSize: 16, whiteSpace: 'pre-line', maxHeight: 280, overflowY: 'auto' }}>{q.text}</div>}
              {q.kind === 'choice' && q.multi && <div className="muted" style={{ fontSize: 13, marginBottom: 12 }}>Верных ответов может быть несколько</div>}
              <div style={{ height: 10 }} />
              {q.kind === 'choice' ? (
                <div style={{ display: 'grid', gap: 12 }}>
                  {q.options.map((o, k) => {
                    const on = pick.includes(k)
                    let cls = 'option'
                    if (checked !== null) { if (q.correct.includes(k)) cls += ' right'; else if (on) cls += ' wrong' }
                    else if (on) cls += ' sel'
                    return (
                      <motion.button key={k} className={cls} whileTap={{ scale: 0.97 }} disabled={checked !== null}
                        animate={checked === false && on && !q.correct.includes(k) ? { x: [0, -10, 10, -6, 6, 0] } : {}} transition={{ duration: 0.4 }}
                        onClick={() => { buzz(6); setPick(p => q.multi ? (on ? p.filter(x => x !== k) : [...p, k]) : [k]) }}>
                        <span className="muted" style={{ marginRight: 12 }}>{q.multi ? (on ? '☑' : '☐') : k + 1}</span>{o}
                      </motion.button>
                    )
                  })}
                </div>
              ) : (
                <input className="answer-input" value={text} placeholder="Ответ" autoFocus disabled={checked !== null}
                  onChange={e => setText(e.target.value)} onKeyDown={e => e.key === 'Enter' && text.trim() && checked === null && check()} />
              )}
            </motion.div>
          </AnimatePresence>

          {checked === null && <button className="btn" disabled={q.kind === 'choice' ? !pick.length : !text.trim()} onClick={check}>Проверить</button>}

          <AnimatePresence>
            {checked !== null && (
              <motion.div className={'sheet ' + (checked ? 'good' : 'bad')} initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', stiffness: 400, damping: 34 }}>
                <div style={{ fontSize: 22, fontWeight: 900, color: checked ? 'var(--good)' : 'var(--bad)' }}>
                  {checked ? PRAISE[i % PRAISE.length] : 'Не совсем'}
                </div>
                {!checked && q.kind === 'input' && <div style={{ marginTop: 6, fontWeight: 900 }}>Правильно: {q.answer[0].toUpperCase()}</div>}
                <div style={{ marginTop: 8, lineHeight: 1.45 }}>{q.rule}</div>
                {q.tip && <div style={{ marginTop: 8, color: 'var(--gold)', fontWeight: 800 }}>💡 {q.tip}</div>}
                {!checked && <div className="muted" style={{ fontSize: 13, marginTop: 8 }}>Добавлено в колоду «Мои ошибки»</div>}
                <button className={'btn ' + (checked ? 'good' : 'bad')} style={{ marginTop: 16 }} onClick={nextQ}>Дальше</button>
              </motion.div>
            )}
          </AnimatePresence>
        </>
      ) : (
        // Задание или карточка пропали из банка (например, после обновления) — пропускаем
        <div className="grow" style={{ display: 'grid', placeItems: 'center' }}>
          <button className="btn ghost" style={{ width: 220 }} onClick={() => advance({ ok: true, card: true })}>Пропустить</button>
        </div>
      )}
    </motion.div>
  )
}

function Result({ summary, plan, onClose }: { summary: Summary; plan: Plan; onClose: () => void }) {
  const { right, total, xp, newAch, streakUp } = summary
  const title = plan.kind === 'daily' ? 'Задание дня выполнено!' : plan.kind === 'deck' ? 'Колода повторена!' : 'Тренировка окончена!'
  return (
    <div className="grow" style={{ display: 'grid', placeItems: 'center', textAlign: 'center' }}>
      <div>
        <Pop><div style={{ fontSize: 86 }}>{total && right === total ? '🏆' : '🎉'}</div></Pop>
        <div style={{ fontSize: 28, fontWeight: 900, marginTop: 8 }}>{title}</div>
        <div className="row" style={{ gap: 10, justifyContent: 'center', marginTop: 22 }}>
          <Pop delay={0.2}><Stat label="Опыт" value={`+${xp}`} color="var(--gold)" /></Pop>
          {total > 0 && <Pop delay={0.35}><Stat label="Точность" value={`${Math.round((right / total) * 100)}%`} color="var(--good)" /></Pop>}
          {streakUp && <Pop delay={0.5}><Stat label="Серия" value="🔥 +1" color="var(--fire)" /></Pop>}
        </div>
        {newAch.map((id, k) => {
          const a = ACHIEVEMENTS.find(x => x.id === id)!
          return (
            <Pop key={id} delay={0.7 + k * 0.15}>
              <div className="card row" style={{ marginTop: 14, gap: 12, borderColor: '#5a4500', textAlign: 'left' }}>
                <span style={{ fontSize: 34 }}>{a.e}</span>
                <div><div style={{ fontWeight: 900, color: 'var(--gold)' }}>Новая награда: {a.t}</div><div className="muted" style={{ fontSize: 13 }}>{a.d}</div></div>
              </div>
            </Pop>
          )
        })}
        <button className="btn" style={{ marginTop: 30, width: 260 }} onClick={onClose}>Готово</button>
      </div>
    </div>
  )
}

const Stat = ({ label, value, color }: { label: string; value: string; color: string }) => (
  <div style={{ border: `2px solid ${color}`, borderRadius: 16, overflow: 'hidden', minWidth: 92 }}>
    <div style={{ background: color, color: '#111', fontSize: 12, fontWeight: 900, padding: '4px 0' }}>{label}</div>
    <div style={{ fontSize: 22, fontWeight: 900, padding: '8px 0' }}>{value}</div>
  </div>
)
