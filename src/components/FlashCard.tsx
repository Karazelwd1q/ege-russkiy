import { motion, useMotionValue, useTransform, type PanInfo } from 'motion/react'
import type { CardView } from '../engine/cards'
import { buzz } from '../lib/fx'

// Ударная гласная (заглавная) подсвечивается цветом
const Stress = ({ w }: { w: string }) => (
  <>{[...w].map((ch, i) => ch !== ch.toLowerCase() ? <span key={i} style={{ color: 'var(--gold)' }}>{ch}</span> : ch)}</>
)

export function FlashCard({ card, flipped, onFlip, onAnswer }: { card: CardView; flipped: boolean; onFlip: () => void; onAnswer: (ok: boolean) => void }) {
  const x = useMotionValue(0)
  const rotate = useTransform(x, [-200, 200], [-14, 14])
  const yes = useTransform(x, [20, 120], [0, 1])
  const no = useTransform(x, [-120, -20], [1, 0])
  const long = card.front.length > 40
  // Размер шрифта по длине текста, чтобы всё помещалось
  const size = (t: string) => (t.length <= 14 ? 40 : t.length <= 24 ? 30 : t.length <= 40 ? 24 : 18)
  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (!flipped) return
    if (info.offset.x > 110) onAnswer(true)
    else if (info.offset.x < -110) onAnswer(false)
  }
  return (
    <motion.div drag={flipped ? 'x' : false} dragConstraints={{ left: 0, right: 0 }} dragElastic={0.9} onDragEnd={onDragEnd}
      style={{ x, rotate, width: '100%', maxWidth: 340, aspectRatio: long ? '3/4.2' : '3/4', position: 'relative', perspective: 1200 }}
      initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
      onTap={() => { if (!flipped) { buzz(6); onFlip() } }}>
      <motion.div animate={{ rotateY: flipped ? 180 : 0 }} transition={{ type: 'spring', stiffness: 260, damping: 22 }}
        style={{ position: 'absolute', inset: 0, transformStyle: 'preserve-3d' }}>
        <Face color={card.color}>
          <div className="muted" style={{ fontWeight: 800 }}>{card.prompt}</div>
          <div style={{ marginTop: 12, whiteSpace: 'pre-line', overflowWrap: 'anywhere', fontSize: size(card.front), fontWeight: 900, textAlign: long ? 'left' : 'center', lineHeight: long ? 1.45 : 1.2 }}>{card.front}</div>
        </Face>
        <Face color={card.color} back>
          <div style={{ fontSize: size(card.back), fontWeight: 900, lineHeight: 1.3, whiteSpace: 'pre-line', overflowWrap: 'anywhere' }}>{card.stress ? <Stress w={card.back} /> : card.back}</div>
          {card.hint && <div className="muted" style={{ marginTop: 14, lineHeight: 1.4 }}>{card.hint}</div>}
        </Face>
      </motion.div>
      <motion.div style={{ opacity: yes, position: 'absolute', top: 18, left: 18, rotate: -12 }} className="chip"><span style={{ color: 'var(--good)' }}>ЗНАЮ</span></motion.div>
      <motion.div style={{ opacity: no, position: 'absolute', top: 18, right: 18, rotate: 12 }} className="chip"><span style={{ color: 'var(--bad)' }}>ПОВТОРИТЬ</span></motion.div>
    </motion.div>
  )
}

const Face = ({ children, back, color }: { children: React.ReactNode; back?: boolean; color: string }) => (
  <div style={{
    position: 'absolute', inset: 0, backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden',
    transform: back ? 'rotateY(180deg)' : undefined, borderRadius: 28, padding: 24, overflowY: 'auto',
    display: 'grid', placeItems: 'center', alignContent: 'center', textAlign: 'center',
    background: back ? `linear-gradient(160deg, ${color}33, var(--surface))` : 'var(--surface)',
    border: `2px solid ${back ? color : 'var(--line)'}`, boxShadow: '0 8px 0 #0a0b10',
  }}>{children}</div>
)
