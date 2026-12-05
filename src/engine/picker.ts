import { QUESTIONS } from '../data/bank'
import { NATIONAL_WEAK } from '../data/tasks'
import type { Plan, Question, Step } from '../data/types'
import { daysBetween } from '../lib/date'
import type { AppState, TaskStat } from './state'
import { ALL_DECK_IDS, dueIds, newIds, newLeft } from './cards'

// Точность со сглаживанием: пока ответов мало, считаем ближе к 50%
export const smoothAcc = (st?: TaskStat) => ((st?.correct ?? 0) + 1) / ((st?.total ?? 0) + 2)

// Вес номера: чем слабее и чем дольше не тренировал — тем чаще попадается
export const taskWeight = (n: number, s: AppState, today: string) => {
  const st = s.taskStats[n]
  const weakness = 1 - smoothAcc(st)
  const stale = Math.min(1, (st?.last ? daysBetween(st.last, today) : 7) / 7)
  const prior = NATIONAL_WEAK.includes(n) ? 0.25 : 0
  const unseen = st?.total ? 0 : 0.3
  return 0.15 + weakness * 1.5 + stale * 0.5 + prior + unseen
}

// Внутри номера: сначала новые, потом те, где ошибался, потом давно не виденные
const questionScore = (q: Question, s: AppState, today: string) => {
  const st = s.qStats[q.id]
  if (!st) return 3 + Math.random()
  const wrongRate = st.wrong / st.seen
  const age = Math.min(1, daysBetween(st.last, today) / 14)
  return wrongRate * 2 + age + Math.random() * 0.5
}

const bestQuestion = (pool: Question[], s: AppState, today: string, preferHard = false) =>
  pool.map(q => ({ q, sc: questionScore(q, s, today) + (preferHard && q.hard ? 2 : 0) })).sort((a, b) => b.sc - a.sc)[0]?.q

export const pickQuestions = (s: AppState, today: string, count: number, taken = new Set<string>()): Question[] => {
  const out: Question[] = []
  const perTask: Record<number, number> = {}
  for (let k = 0; k < count; k++) {
    const tasks = [...new Set(QUESTIONS.filter(q => !taken.has(q.id)).map(q => q.task))].filter(n => (perTask[n] ?? 0) < 2)
    if (!tasks.length) break
    const weights = tasks.map(n => taskWeight(n, s, today))
    let r = Math.random() * weights.reduce((a, b) => a + b, 0)
    let n = tasks[0]
    for (let j = 0; j < tasks.length; j++) { r -= weights[j]; if (r <= 0) { n = tasks[j]; break } }
    const q = bestQuestion(QUESTIONS.filter(x => x.task === n && !taken.has(x.id)), s, today)
    if (!q) continue
    taken.add(q.id); out.push(q); perTask[n] = (perTask[n] ?? 0) + 1
  }
  return out
}

// Задание дня: ≈5 мин карточек → 8 заданий → задание-вызов
export const DAILY_CARDS = 15
export const DAILY_TASKS = 8

export const buildDaily = (s: AppState, today: string): Plan => {
  const due = ALL_DECK_IDS.flatMap(d => dueIds(d, s, today)).slice(0, DAILY_CARDS)
  const room = Math.min(newLeft(s, today), DAILY_CARDS - due.length, 8)
  const fresh: string[] = []
  const pools = ALL_DECK_IDS.map(d => newIds(d, s))
  for (let k = 0; fresh.length < room && pools.some(p => p.length); k++) {
    const p = pools[k % pools.length]; if (p.length) fresh.push(p.shift()!)
  }
  const taken = new Set<string>()
  const qs = pickQuestions(s, today, DAILY_TASKS, taken)
  // Вызов: самый слабый номер, по возможности «трудное» задание
  const left = QUESTIONS.filter(q => !taken.has(q.id))
  const weakest = [...new Set(left.map(q => q.task))].sort((a, b) => taskWeight(b, s, today) - taskWeight(a, s, today))[0]
  const challenge = weakest ? bestQuestion(left.filter(q => q.task === weakest), s, today, true) : undefined
  const steps: Step[] = [
    ...[...due, ...fresh].map(cardId => ({ kind: 'card' as const, cardId })),
    ...qs.map(q => ({ kind: 'q' as const, qid: q.id })),
    ...(challenge ? [{ kind: 'q' as const, qid: challenge.id, challenge: true }] : []),
  ]
  return { kind: 'daily', title: 'Задание дня', steps }
}

export const practicePlan = (s: AppState, today: string, n: number): Plan => {
  const pool = QUESTIONS.filter(q => q.task === n)
  const sorted = pool.map(q => ({ q, sc: questionScore(q, s, today) })).sort((a, b) => b.sc - a.sc).slice(0, 10)
  return { kind: 'practice', title: `Тренировка №${n}`, steps: sorted.map(({ q }) => ({ kind: 'q', qid: q.id })) }
}

export const deckPlan = (s: AppState, today: string, deckId: string, title: string): Plan => {
  const ids = [...dueIds(deckId, s, today), ...newIds(deckId, s).slice(0, newLeft(s, today))]
  return { kind: 'deck', title, steps: ids.map(cardId => ({ kind: 'card', cardId })) }
}
