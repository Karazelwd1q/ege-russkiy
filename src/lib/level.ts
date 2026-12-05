// Уровень растёт всё медленнее: 1→2 за 100 XP, дальше +50 к каждому шагу
export const levelInfo = (xp: number) => {
  let level = 1, need = 100, left = xp
  while (left >= need) { left -= need; level++; need += 50 }
  return { level, cur: left, need }
}

export const LEVEL_TITLES = ['Новичок', 'Ученик', 'Знаток', 'Грамотей', 'Мастер слова', 'Эксперт', 'Магистр', 'Легенда ЕГЭ']
export const levelTitle = (lvl: number) => LEVEL_TITLES[Math.min(LEVEL_TITLES.length - 1, Math.floor((lvl - 1) / 2))]
