import { useStore } from '../store'
import { Rise } from '../components/Anim'
import { ALL_DECK_IDS, deckMeta, deckStats, newLeft } from '../engine/cards'
import { deckPlan } from '../engine/picker'
import type { Plan } from '../data/types'
import { buzz } from '../lib/fx'
import { dayKey } from '../lib/date'

export function Cards({ onStart }: { onStart: (p: Plan) => void }) {
  const { s } = useStore()
  const today = dayKey()
  const decks = ALL_DECK_IDS.map(id => ({ ...deckMeta(id), ...deckStats(id, s, today) }))
  const due = decks.reduce((a, d) => a + d.due, 0)
  const fresh = newLeft(s, today)

  return (
    <div className="screen">
      <h1>Карточки</h1>
      <Rise className="card row" style={{ gap: 14, background: 'linear-gradient(135deg,#123a3f,#171a23)', borderColor: '#1f5359' }}>
        <span style={{ fontSize: 34 }}>🔁</span>
        <div className="grow">
          <div style={{ fontWeight: 900, fontSize: 18 }}>{due ? `${due} на повторение` : 'Повторений на сегодня нет'}</div>
          <div className="muted" style={{ fontSize: 13 }}>Новых можно выучить ещё: {fresh}. Трудные возвращаются чаще, лёгкие — реже</div>
        </div>
      </Rise>
      <h2>Колоды</h2>
      {decks.filter(d => d.id !== 'mistakes' || d.total > 0).map((d, i) => {
        const badge = d.due + d.fresh
        return (
          <Rise key={d.id} i={i + 1} className="card" style={{ cursor: 'pointer' }}
            onClick={() => { buzz(8); onStart(deckPlan(s, today, d.id, d.title)) }}>
            <div className="row" style={{ gap: 14 }}>
              <div style={{ width: 48, height: 48, borderRadius: 15, display: 'grid', placeItems: 'center', fontSize: 26, background: d.color + '26' }}>{d.emoji}</div>
              <div className="grow">
                <div className="row between">
                  <span style={{ fontWeight: 900, fontSize: 17 }}>{d.title}</span>
                  {badge > 0
                    ? <span className="chip" style={{ background: d.color + '30', color: d.color, padding: '3px 9px' }}>{d.due > 0 ? `${d.due} повт.` : `${d.fresh} нов.`}</span>
                    : <span className="chip" style={{ padding: '3px 9px', color: 'var(--good)' }}>✓</span>}
                </div>
                <div className="bar" style={{ height: 7, marginTop: 8 }}><i style={{ width: `${d.total ? (d.learned / d.total) * 100 : 0}%`, background: d.color }} /></div>
                <div className="muted" style={{ fontSize: 12, marginTop: 5 }}>Выучено {d.learned} из {d.total}</div>
              </div>
            </div>
          </Rise>
        )
      })}
      {!decks.find(d => d.id === 'mistakes')?.total && (
        <p className="muted" style={{ fontSize: 13, textAlign: 'center' }}>🩹 Колода «Мои ошибки» появится после первой ошибки в задании</p>
      )}
    </div>
  )
}
