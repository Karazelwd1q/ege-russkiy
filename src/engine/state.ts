import type { SRS } from './srs'
import type { Res, Step } from '../data/types'

export type DayLog = { minutes: number; correct: number; total: number; done?: boolean }
export type TaskStat = { correct: number; total: number; last?: string }
export type QStat = { seen: number; wrong: number; last: string }
export type Daily = { date: string; steps: Step[]; cursor: number; results: Res[]; finished: boolean }

export type AppState = {
  version: 2
  onboarded: boolean
  name: string
  examDate: string
  xp: number
  streak: number
  bestStreak: number
  freezes: number
  lastActive: string | null // последний день с завершённым занятием
  history: Record<string, DayLog>
  taskStats: Record<number, TaskStat>
  qStats: Record<string, QStat>
  srs: Record<string, SRS>
  mistakes: Record<string, string> // id задания → дата ошибки
  newToday: { date: string; count: number }
  daily: Daily | null
  achievements: string[]
  // Поля этапа 4 — необязательные, чтобы старые сохранения открывались без переделки
  essay?: number // своя оценка сочинения, первичные баллы 0–22
  scores?: Record<string, number> // день → прогноз (тестовые баллы)
  chests?: string[] // недели (понедельник), за которые открыт сундук
}

export const freshState = (): AppState => ({
  version: 2, onboarded: false, name: '', examDate: '2027-06-21',
  xp: 0, streak: 0, bestStreak: 0, freezes: 0, lastActive: null,
  history: {}, taskStats: {}, qStats: {}, srs: {}, mistakes: {},
  newToday: { date: '', count: 0 }, daily: null, achievements: [],
})

export const isValidState = (x: unknown): x is AppState =>
  !!x && typeof x === 'object' && (x as AppState).version === 2 && typeof (x as AppState).xp === 'number' && typeof (x as AppState).srs === 'object'
