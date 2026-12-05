import { motion } from 'motion/react'

// Плавное появление блоков по очереди
export const Rise = ({ i = 0, children, className, style, onClick }: { i?: number; children: React.ReactNode; className?: string; style?: React.CSSProperties; onClick?: () => void }) => (
  <motion.div className={className} style={style} onClick={onClick}
    initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }}
    transition={{ delay: 0.05 + i * 0.06, type: 'spring', stiffness: 260, damping: 24 }}>
    {children}
  </motion.div>
)

export const Pop = ({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) => (
  <motion.div initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay, type: 'spring', stiffness: 400, damping: 15 }}>
    {children}
  </motion.div>
)
