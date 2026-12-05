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

// Номера, которые ещё не решал, считаем по средней точности решённых
export const forecast = (stats: Record<number, TaskStat>) => {
  const seen = TASKS.filter(t => stats[t.n]?.total)
  const answers = seen.reduce((a, t) => a + stats[t.n].total, 0)
  const avg = seen.length ? seen.reduce((a, t) => a + accuracy(stats[t.n]), 0) / seen.length : 0
  const part1 = TASKS.reduce((sum, t) => sum + (stats[t.n]?.total ? accuracy(stats[t.n]) : avg) * t.max, 0)
  const part1Max = TASKS.reduce((s, t) => s + t.max, 0)
  const primary = Math.round(part1 + ESSAY_GUESS * ESSAY_MAX)
  return { part1: Math.round(part1), part1Max, primary, test: toTest(primary), answers, covered: seen.length, ready: answers >= FORECAST_MIN_ANSWERS }
}
