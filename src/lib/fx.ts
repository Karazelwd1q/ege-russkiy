import confetti from 'canvas-confetti'

export const buzz = (pattern: number | number[] = 15) => {
  if ('vibrate' in navigator) navigator.vibrate(pattern)
}

export const burst = () =>
  confetti({ particleCount: 60, spread: 70, startVelocity: 35, origin: { y: 0.75 }, colors: ['#8b5cf6', '#34d399', '#fbbf24', '#22d3ee', '#ff9f1c'], disableForReducedMotion: true })

export const bigCelebration = () => {
  const end = Date.now() + 900
  const frame = () => {
    confetti({ particleCount: 5, angle: 60, spread: 60, origin: { x: 0 }, colors: ['#8b5cf6', '#fbbf24', '#34d399'], disableForReducedMotion: true })
    confetti({ particleCount: 5, angle: 120, spread: 60, origin: { x: 1 }, colors: ['#22d3ee', '#ff9f1c', '#f472b6'], disableForReducedMotion: true })
    if (Date.now() < end) requestAnimationFrame(frame)
  }
  frame()
}
