import { TASKS, NATIONAL_WEAK } from '../data/tasks'
import type { PlanKind, Question, Res } from '../data/types'
import { DECKS } from '../data/decks'
import { daysBetween, shiftKey } from '../lib/date'
import { forecast, sectionStats } from '../lib/score'
import type { AppState, DayLog } from './state'
import { review, isLearned } from './srs'

export const XP = { right: 10, challenge: 30, card: 2, daily: 50 }

const day = (s: AppState, today: string): DayLog => s.history[today] ?? { minutes: 0, correct: 0, total: 0 }

// Ответ на задание: статистика номера и задания, опыт, «Мои ошибки»
export const answerQuestion = (s: AppState, q: Question, ok: boolean, challenge: boolean, today: string): AppState => {
  const t = s.taskStats[q.task] ?? { correct: 0, total: 0 }
  const qs = s.qStats[q.id] ?? { seen: 0, wrong: 0, last: today }
  const d = day(s, today)
  const mistakes = { ...s.mistakes }
  if (!ok && !mistakes[q.id]) mistakes[q.id] = today
  // ошибка снова → карточка снова «к повторению»
  const srs = { ...s.srs }
  if (!ok && srs['m:' + q.id]) srs['m:' + q.id] = { ...srs['m:' + q.id], reps: 0, due: today }
  return {
    ...s,
    xp: s.xp + (ok ? (challenge ? XP.challenge : XP.right) : 0),
    taskStats: { ...s.taskStats, [q.task]: { correct: t.correct + (ok ? 1 : 0), total: t.total + 1, last: today } },
    qStats: { ...s.qStats, [q.id]: { seen: qs.seen + 1, wrong: qs.wrong + (ok ? 0 : 1), last: today } },
    history: { ...s.history, [today]: { ...d, correct: d.correct + (ok ? 1 : 0), total: d.total + 1 } },
    mistakes, srs,
  }
}

// Ответ на карточку. again — повтор внутри того же занятия, расписание не трогаем
export const answerCard = (s: AppState, cardId: string, ok: boolean, again: boolean, today: string): AppState => {
  if (again) return s
  const isNew = !s.srs[cardId] && !cardId.startsWith('m:')
  const newToday = isNew ? { date: today, count: (s.newToday.date === today ? s.newToday.count : 0) + 1 } : s.newToday
  return { ...s, xp: s.xp + (ok ? XP.card : 0), srs: { ...s.srs, [cardId]: review(s.srs[cardId], ok, today) }, newToday }
}

export const addMinutes = (s: AppState, minutes: number, today: string): AppState => {
  const d = day(s, today)
  return { ...s, history: { ...s.history, [today]: { ...d, minutes: d.minutes + minutes } } }
}

// Серия с учётом заморозок: пропуск закрывается заморозкой, если она есть
export const effectiveStreak = (s: AppState, today: string) => {
  if (!s.lastActive) return 0
  const gap = daysBetween(s.lastActive, today)
  return gap <= 1 || gap - 1 <= s.freezes ? s.streak : 0
}

const touchDay = (s: AppState, today: string): AppState => {
  if (s.lastActive === today) return s
  let { streak, freezes } = s
  const gap = s.lastActive ? daysBetween(s.lastActive, today) : 1
  if (gap <= 1) streak += 1
  else if (gap - 1 <= freezes) { freezes -= gap - 1; streak += 1 }
  else streak = 1
  if (streak % 7 === 0) freezes = Math.min(2, freezes + 1)
  return { ...s, streak, freezes, bestStreak: Math.max(s.bestStreak, streak), lastActive: today }
}

export const ACHIEVEMENTS = [
  { id: 'first', e: '🌱', t: 'Первый шаг', d: 'Первое занятие' },
  { id: 'streak3', e: '🔥', t: 'Разогрев', d: '3 дня подряд' },
  { id: 'streak7', e: '⚡', t: 'Неделя', d: '7 дней подряд' },
  { id: 'streak30', e: '👑', t: 'Месяц силы', d: '30 дней подряд' },
  { id: 'cards50', e: '🃏', t: 'Картёжник', d: '50 карточек выучено' },
  { id: 'perfect', e: '💯', t: 'Без ошибок', d: 'Задание дня на 100%' },
  { id: 'weak', e: '🛠️', t: 'Работа над ошибками', d: 'Слабый по стране номер — 75%+ (от 8 ответов)' },
  { id: 'all26', e: '🗺️', t: 'Все номера', d: 'Решил каждый номер 1–26' },
  { id: 'score80', e: '🎓', t: 'Цель видна', d: 'Прогноз 80+' },
  { id: 'streak14', e: '🌟', t: 'Две недели', d: '14 дней подряд' },
  { id: 'streak100', e: '💎', t: 'Сто дней', d: '100 дней подряд' },
  { id: 'tasks100', e: '💪', t: 'Сотня', d: '100 заданий решено' },
  { id: 'tasks500', e: '🏋️', t: 'Полтысячи', d: '500 заданий решено' },
  { id: 'cards200', e: '📚', t: 'Библиотекарь', d: '200 карточек выучено' },
  { id: 'stressAll', e: '🎯', t: 'Ударник', d: 'Выучена вся колода «Ударения»' },
  { id: 'sec-norms', e: '📏', t: 'Знаток норм', d: 'Нормы языка — 80%+ (от 20 ответов)' },
  { id: 'sec-spelling', e: '✍️', t: 'Грамотей', d: 'Орфография — 80%+ (от 20 ответов)' },
  { id: 'sec-punct', e: '✒️', t: 'Мастер запятых', d: 'Пунктуация — 80%+ (от 20 ответов)' },
  { id: 'sec-text', e: '📖', t: 'Вдумчивый читатель', d: 'Работа с текстом — 80%+ (от 20 ответов)' },
  { id: 'hours10', e: '⏱️', t: 'Десять часов', d: '10 часов занятий' },
  { id: 'chest', e: '🎁', t: 'Кладоискатель', d: 'Открыть недельный сундук' },
]

const earned = (s: AppState, perfectDaily: boolean): string[] => {
  const list: string[] = ['first']
  if (s.streak >= 3) list.push('streak3')
  if (s.streak >= 7) list.push('streak7')
  if (s.streak >= 14) list.push('streak14')
  if (s.streak >= 30) list.push('streak30')
  if (s.streak >= 100) list.push('streak100')
  const learned = Object.values(s.srs).filter(isLearned).length
  if (learned >= 50) list.push('cards50')
  if (learned >= 200) list.push('cards200')
  const stress = DECKS.find(d => d.id === 'stress')
  if (stress && stress.cards.every(c => isLearned(s.srs[c.id]))) list.push('stressAll')
  const solved = Object.values(s.taskStats).reduce((a, t) => a + t.total, 0)
  if (solved >= 100) list.push('tasks100')
  if (solved >= 500) list.push('tasks500')
  if (Object.values(s.history).reduce((a, d) => a + d.minutes, 0) >= 600) list.push('hours10')
  sectionStats(s.taskStats).forEach(x => { if (x.total >= 20 && x.acc >= 0.8) list.push('sec-' + x.group) })
  if (perfectDaily) list.push('perfect')
  if (NATIONAL_WEAK.some(n => { const t = s.taskStats[n]; return t && t.total >= 8 && t.correct / t.total >= 0.75 })) list.push('weak')
  if (TASKS.every(t => s.taskStats[t.n]?.total)) list.push('all26')
  const f = forecast(s.taskStats, s.essay)
  if (f.ready && f.test >= 80) list.push('score80')
  return list
}

// Недельный сундук: 5 дней с занятиями за неделю (пн–вс) → +100 опыта и заморозка
export const CHEST_DAYS = 5
export const weekStart = (today: string) => { const d = new Date(today + 'T00:00:00'); return shiftKey(today, -((d.getDay() + 6) % 7)) }
export const weekDone = (s: AppState, today: string) => {
  const mon = weekStart(today)
  return Array.from({ length: 7 }, (_, i) => !!s.history[shiftKey(mon, i)]?.done)
}
export const chestState = (s: AppState, today: string) => {
  const days = weekDone(s, today).filter(Boolean).length
  const opened = (s.chests ?? []).includes(weekStart(today))
  return { days, opened, ready: days >= CHEST_DAYS && !opened }
}
export const openChest = (s: AppState, today: string) => {
  if (!chestState(s, today).ready) return { state: s, text: '' }
  const freeze = s.freezes < 2
  const xp = freeze ? 100 : 150
  const achievements = s.achievements.includes('chest') ? s.achievements : [...s.achievements, 'chest']
  return {
    state: { ...s, xp: s.xp + xp, freezes: freeze ? s.freezes + 1 : s.freezes, chests: [...(s.chests ?? []), weekStart(today)], achievements },
    text: freeze ? `+${xp} опыта и заморозка серии ❄️` : `+${xp} опыта (заморозок уже максимум)`,
  }
}

// Конец занятия: минуты, бонус за задание дня, серия, награды
export const finishSession = (s: AppState, kind: PlanKind, results: Res[], minutes: number, today: string) => {
  const qs = results.filter(r => !r.card)
  const perfect = kind === 'daily' && qs.length > 0 && qs.every(r => r.ok)
  let next = addMinutes(s, minutes, today)
  const streakBefore = effectiveStreak(s, today)
  next = touchDay(next, today)
  next = { ...next, history: { ...next.history, [today]: { ...next.history[today], done: true } } }
  if (kind === 'daily') next = { ...next, xp: next.xp + XP.daily, daily: next.daily && { ...next.daily, finished: true } }
  const f = forecast(next.taskStats, next.essay)
  if (f.ready) next = { ...next, scores: { ...(next.scores ?? {}), [today]: f.test } }
  const newAch = earned(next, perfect).filter(a => !next.achievements.includes(a))
  next = { ...next, achievements: [...next.achievements, ...newAch] }
  return { state: next, newAch, streakUp: next.streak > streakBefore && s.lastActive !== today }
}
