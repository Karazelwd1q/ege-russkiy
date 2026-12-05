import { ESSAY_MAX, TASKS } from '../data/tasks'
import type { TaskStat } from '../engine/state'

export const accuracy = (t?: TaskStat) => (t && t.total ? t.correct / t.total : 0)

export const accColor = (a: number, seen = true) =>
  !seen ? 'var(--surface-2)' : a < 0.5 ? 'var(--bad)' : a < 0.75 ? 'var(--gold)' : 'var(--good)'

// Шкала перевода первичных баллов в тестовые для 2027 (4ege.ru, 15.08.2026). Индекс = первичный балл.
const SCALE = [0, 3, 5, 8, 10, 12, 15, 17, 20, 22, 24, 27, 29, 32, 34, 36, 37, 39, 40, 42, 43, 45, 46, 48, 49, 51, 52, 54, 55, 57, 58, 60, 61, 63, 64, 66, 67, 69, 70, 72, 73, 75, 78, 81, 83, 86, 89, 91, 94, 97, 100]
export const toTest = (primary: number) => SCALE[Math.max(0, Math.min(50, Math.round(primary)))]

export const ESSAY_GUESS = 0.6 // сочинение пока считаем на 60%, пока нет его проверки
export const FORECAST_MIN_ANSWERS = 30

// Номера, которые ещё не решал, считаем по средней точности решённых.
// essay — своя оценка сочинения (0–22); если не указана, считаем 60%.
export const forecast = (stats: Record<number, TaskStat>, essay?: number) => {
  const seen = TASKS.filter(t => stats[t.n]?.total)
  const answers = seen.reduce((a, t) => a + stats[t.n].total, 0)
  const avg = seen.length ? seen.reduce((a, t) => a + accuracy(stats[t.n]), 0) / seen.length : 0
  const part1 = TASKS.reduce((sum, t) => sum + (stats[t.n]?.total ? accuracy(stats[t.n]) : avg) * t.max, 0)
  const part1Max = TASKS.reduce((s, t) => s + t.max, 0)
  const essayPts = essay ?? ESSAY_GUESS * ESSAY_MAX
  const primary = Math.round(part1 + essayPts)
  return { part1: Math.round(part1), part1Max, essay: Math.round(essayPts), primary, test: toTest(primary), answers, covered: seen.length, ready: answers >= FORECAST_MIN_ANSWERS }
}

// Точность по разделам (нормы, орфография, пунктуация, текст)
export const SECTIONS = ['text', 'norms', 'spelling', 'punct'] as const
export const sectionStats = (stats: Record<number, TaskStat>) =>
  SECTIONS.map(g => {
    const list = TASKS.filter(t => t.group === g)
    const correct = list.reduce((a, t) => a + (stats[t.n]?.correct ?? 0), 0)
    const total = list.reduce((a, t) => a + (stats[t.n]?.total ?? 0), 0)
    const weakest = list.filter(t => stats[t.n]?.total).sort((a, b) => accuracy(stats[a.n]) - accuracy(stats[b.n])).slice(0, 2)
    return { group: g, correct, total, acc: total ? correct / total : 0, weakest, tasks: list.map(t => t.n) }
  })

// План до цели: какие номера подтянуть до 90%, чтобы прогноз дошёл до цели (не больше трёх)
export const goalPlan = (stats: Record<number, TaskStat>, essay: number | undefined, goal: number) => {
  const now = forecast(stats, essay)
  if (now.test >= goal) return { reached: true, steps: [] as { n: number; title: string; acc: number }[], after: now.test }
  const avg = now.covered ? TASKS.filter(t => stats[t.n]?.total).reduce((a, t) => a + accuracy(stats[t.n]), 0) / now.covered : 0
  const cand = TASKS.map(t => ({ n: t.n, title: t.title, acc: stats[t.n]?.total ? accuracy(stats[t.n]) : avg, max: t.max }))
    .filter(c => c.acc < 0.9).sort((a, b) => (0.9 - b.acc) * b.max - (0.9 - a.acc) * a.max)
  const next = { ...stats }
  const steps: { n: number; title: string; acc: number }[] = []
  let after = now.test
  for (const c of cand) {
    steps.push({ n: c.n, title: c.title, acc: c.acc })
    next[c.n] = { correct: 9, total: 10 }
    after = forecast(next, essay).test
    if (after >= goal || steps.length === 3) break
  }
  return { reached: false, steps, after }
}
