// Номера ЕГЭ-2027 по русскому. Источник: план КИМ 2027 (4ege.ru, совпадает со smitup.ru, insperia.ru).
// ФИПИ: «изменения структуры и содержания КИМ отсутствуют». 27 заданий, 50 первичных баллов (часть 1 — 28, сочинение — 22).
export type TaskMeta = { n: number; title: string; group: 'text' | 'norms' | 'spelling' | 'punct' | 'essay'; max: number }

export const TASKS: TaskMeta[] = [
  { n: 1, title: 'Логико-смысловые отношения', group: 'text', max: 1 },
  { n: 2, title: 'Лексический анализ слова', group: 'text', max: 1 },
  { n: 3, title: 'Стилистический анализ текста', group: 'text', max: 1 },
  { n: 4, title: 'Ударения', group: 'norms', max: 1 },
  { n: 5, title: 'Паронимы', group: 'norms', max: 1 },
  { n: 6, title: 'Лексические нормы', group: 'norms', max: 1 },
  { n: 7, title: 'Формы слов', group: 'norms', max: 1 },
  { n: 8, title: 'Синтаксические нормы', group: 'norms', max: 2 },
  { n: 9, title: 'Корни', group: 'spelling', max: 1 },
  { n: 10, title: 'Приставки, Ъ и Ь, Ы/И', group: 'spelling', max: 1 },
  { n: 11, title: 'Суффиксы', group: 'spelling', max: 1 },
  { n: 12, title: 'Окончания глаголов и суффиксы причастий', group: 'spelling', max: 1 },
  { n: 13, title: 'НЕ и НИ', group: 'spelling', max: 1 },
  { n: 14, title: 'Слитно, раздельно, через дефис', group: 'spelling', max: 1 },
  { n: 15, title: 'Н и НН', group: 'spelling', max: 1 },
  { n: 16, title: 'Однородные члены и ССП', group: 'punct', max: 1 },
  { n: 17, title: 'Обособленные члены', group: 'punct', max: 1 },
  { n: 18, title: 'Вводные слова и обращения', group: 'punct', max: 1 },
  { n: 19, title: 'Сложноподчинённые предложения', group: 'punct', max: 1 },
  { n: 20, title: 'Разные виды связи', group: 'punct', max: 1 },
  { n: 21, title: 'Пунктуационный анализ', group: 'punct', max: 1 },
  { n: 22, title: 'Средства выразительности', group: 'text', max: 2 },
  { n: 23, title: 'Смысловая переработка текста', group: 'text', max: 1 },
  { n: 24, title: 'Информация в тексте', group: 'text', max: 1 },
  { n: 25, title: 'Лексический анализ слова', group: 'text', max: 1 },
  { n: 26, title: 'Логико-смысловые отношения', group: 'text', max: 1 },
]

export const ESSAY_MAX = 22
// Слабые места по стране — с них начинается подбор заданий
export const NATIONAL_WEAK = [3, 12, 14, 18, 21, 24]

export const GROUP_NAMES: Record<TaskMeta['group'], string> = {
  text: 'Работа с текстом',
  norms: 'Нормы языка',
  spelling: 'Орфография',
  punct: 'Пунктуация',
  essay: 'Сочинение',
}
