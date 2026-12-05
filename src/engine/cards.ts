import { ALL_CARDS, DECKS, MISTAKES_DECK } from '../data/decks'
import { QMAP, answerText } from '../data/bank'
import type { AppState } from './state'
import { isDue, isLearned } from './srs'

export const NEW_PER_DAY = 10

export type CardView = { id: string; front: string; back: string; hint?: string; prompt: string; stress?: boolean; color: string; deckTitle: string; emoji: string }

// Карточка «Мои ошибки» собирается из задания, в котором была ошибка
export const getCard = (id: string): CardView | null => {
  if (id.startsWith('m:')) {
    const q = QMAP.get(id.slice(2))
    if (!q) return null
    const opts = q.kind === 'choice' ? '\n' + q.options.map((o, i) => `${i + 1}) ${o}`).join('\n') : ''
    return { id, front: q.prompt + opts, back: q.kind === 'choice' ? q.correct.map(i => `${i + 1}) ${q.options[i]}`).join('\n') : answerText(q), hint: q.rule, prompt: `Ошибка в №${q.task}`, color: MISTAKES_DECK.color, deckTitle: MISTAKES_DECK.title, emoji: MISTAKES_DECK.emoji }
  }
  const hit = ALL_CARDS.get(id)
  if (!hit) return null
  const { card, deck } = hit
  return { ...card, prompt: deck.prompt, stress: deck.stress, color: deck.color, deckTitle: deck.title, emoji: deck.emoji }
}

export const deckCardIds = (deckId: string, s: AppState): string[] =>
  deckId === 'mistakes' ? Object.keys(s.mistakes).filter(q => QMAP.has(q)).map(q => 'm:' + q) : (DECKS.find(d => d.id === deckId)?.cards.map(c => c.id) ?? [])

export const newLeft = (s: AppState, today: string) => Math.max(0, NEW_PER_DAY - (s.newToday.date === today ? s.newToday.count : 0))

// Ошибки без истории повторений считаются «к повторению», а не «новыми»
export const dueIds = (deckId: string, s: AppState, today: string) =>
  deckCardIds(deckId, s).filter(id => isDue(s.srs[id], today) || (deckId === 'mistakes' && !s.srs[id]))
    .sort((a, b) => (s.srs[a]?.due ?? '').localeCompare(s.srs[b]?.due ?? ''))

export const newIds = (deckId: string, s: AppState) =>
  deckId === 'mistakes' ? [] : deckCardIds(deckId, s).filter(id => !s.srs[id])

export const deckStats = (deckId: string, s: AppState, today: string) => {
  const ids = deckCardIds(deckId, s)
  const fresh = Math.min(newIds(deckId, s).length, newLeft(s, today))
  return { total: ids.length, learned: ids.filter(id => isLearned(s.srs[id])).length, due: dueIds(deckId, s, today).length, fresh }
}

export const ALL_DECK_IDS = ['mistakes', ...DECKS.map(d => d.id)]
export const deckMeta = (id: string) => (id === 'mistakes' ? MISTAKES_DECK : DECKS.find(d => d.id === id)!)
