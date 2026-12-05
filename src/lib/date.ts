export const dayKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

export const addDays = (d: Date, n: number) => { const x = new Date(d); x.setDate(x.getDate() + n); return x }

export const daysUntil = (iso: string) => {
  const t = new Date(iso + 'T00:00:00').getTime()
  const now = new Date(dayKey() + 'T00:00:00').getTime()
  return Math.max(0, Math.round((t - now) / 86400000))
}

export const plural = (n: number, one: string, few: string, many: string) => {
  const a = Math.abs(n) % 100, b = a % 10
  if (a > 10 && a < 20) return many
  if (b > 1 && b < 5) return few
  if (b === 1) return one
  return many
}

export const WEEKDAYS = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб']

const parse = (k: string) => new Date(k + 'T00:00:00').getTime()
export const daysBetween = (a: string, b: string) => Math.round((parse(b) - parse(a)) / 86400000)
export const shiftKey = (k: string, n: number) => dayKey(addDays(new Date(k + 'T00:00:00'), n))
