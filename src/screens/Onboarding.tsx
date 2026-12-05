import { useState } from 'react'
import { motion } from 'motion/react'
import { useStore } from '../store'
import { Rise, Pop } from '../components/Anim'
import { buzz, burst } from '../lib/fx'

export function Onboarding() {
  const { s, set } = useStore()
  const [name, setName] = useState('')
  const [date, setDate] = useState(s.examDate)
  const go = () => {
    buzz(15); burst()
    set(x => ({ ...x, name: name.trim() || 'Ученик', examDate: date || x.examDate, onboarded: true }))
  }
  return (
    <motion.div className="overlay" style={{ justifyContent: 'center', overflowY: 'auto' }} exit={{ opacity: 0 }}>
      <Pop><div style={{ fontSize: 72, textAlign: 'center' }}>🎓</div></Pop>
      <Rise i={1}><h1 style={{ textAlign: 'center', marginTop: 10 }}>ЕГЭ по русскому<br />15 минут в день</h1></Rise>
      <Rise i={2} className="card" style={{ lineHeight: 1.8 }}>
        <div>🎯 Каждый день — новое задание дня</div>
        <div>🃏 Карточки сами возвращаются, когда пора повторить</div>
        <div>🩹 Ошибки попадают в отдельную колоду</div>
        <div>📈 Прогноз балла растёт вместе с тобой</div>
      </Rise>
      <Rise i={3} className="card">
        <label className="muted" style={{ fontSize: 13, fontWeight: 800 }}>Как тебя зовут?</label>
        <input className="answer-input" style={{ fontSize: 18, marginTop: 6, padding: 14 }} value={name} placeholder="Имя" maxLength={20} onChange={e => setName(e.target.value)} />
        <label className="muted" style={{ fontSize: 13, fontWeight: 800, display: 'block', marginTop: 14 }}>Дата экзамена (можно поменять потом)</label>
        <input type="date" className="answer-input" style={{ fontSize: 18, marginTop: 6, padding: 14 }} value={date} onChange={e => setDate(e.target.value)} />
      </Rise>
      <Rise i={4}><button className="btn" style={{ marginTop: 18 }} onClick={go}>Поехали</button></Rise>
    </motion.div>
  )
}
