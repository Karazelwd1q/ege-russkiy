import { shiftKey } from '../lib/date'

// Упрощённый SM-2 с двумя кнопками: «знаю» / «повторить»
export type SRS = { ef: number; ivl: number; reps: number; due: string; lapses: number }

export const review = (c: SRS | undefined, ok: boolean, today: string): SRS => {
  const cur = c ?? { ef: 2.5, ivl: 0, reps: 0, due: today, lapses: 0 }
  if (!ok) return { ef: Math.max(1.3, cur.ef - 0.2), ivl: 1, reps: 0, due: shiftKey(today, 1), lapses: cur.lapses + 1 }
  const reps = cur.reps + 1
  const ivl = reps === 1 ? 1 : reps === 2 ? 3 : Math.round(cur.ivl * cur.ef)
  return { ef: Math.min(2.8, cur.ef + 0.05), ivl, reps, due: shiftKey(today, ivl), lapses: cur.lapses }
}

export const isDue = (c: SRS | undefined, today: string) => !!c && c.due <= today
export const isLearned = (c: SRS | undefined) => !!c && c.reps >= 2
