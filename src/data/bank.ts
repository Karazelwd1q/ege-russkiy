import type { Question } from './types'
import { NORMS_QUESTIONS } from './q-norms'
import { SPELLING_QUESTIONS } from './q-spelling'
import { PUNCT_QUESTIONS } from './q-punct'
import { TEXT_QUESTIONS } from './q-text'

// Банк заданий. Готово: №4–8 (нормы), №9–15 (орфография), №16–21 (пунктуация). Остальные номера пока пробные, дополняются по частям.
const SAMPLE: Question[] = [
  // №18 — вводные слова и обращения (несколько ответов)
  { id: 'q18-1', task: 18, kind: 'choice', multi: true, prompt: 'Выберите предложения, в которых нужно поставить запятые.',
    options: ['Он конечно прав.', 'Однако он пришёл вовремя.', 'Друзья давайте начнём!', 'Вдруг пошёл дождь.'], correct: [0, 2],
    rule: '«Конечно» — вводное слово, выделяется запятыми. «Друзья» — обращение. «Однако» в начале предложения — союз, запятая не нужна.', hard: true },
]

export const QUESTIONS: Question[] = [...NORMS_QUESTIONS, ...SPELLING_QUESTIONS, ...PUNCT_QUESTIONS, ...TEXT_QUESTIONS, ...SAMPLE]

export const QMAP = new Map(QUESTIONS.map(q => [q.id, q]))
export const TASKS_WITH_QUESTIONS = new Set(QUESTIONS.map(q => q.task))
export const answerText = (q: Question) => q.kind === 'choice' ? q.correct.map(i => q.options[i]).join('; ') : q.answer[0].toUpperCase()
