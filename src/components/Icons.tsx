type P = { size?: number }
const S = ({ size = 26, children }: P & { children: React.ReactNode }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">{children}</svg>
)
export const IcToday = (p: P) => <S {...p}><path d="M3 11.5 12 4l9 7.5" /><path d="M5.5 9.5V20h13V9.5" /><path d="M10 20v-5h4v5" /></S>
export const IcCards = (p: P) => <S {...p}><rect x="3" y="6" width="13" height="15" rx="2.5" /><path d="M8 3h10.5A2.5 2.5 0 0 1 21 5.5V16" /></S>
export const IcPractice = (p: P) => <S {...p}><rect x="3.5" y="3.5" width="7" height="7" rx="2" /><rect x="13.5" y="3.5" width="7" height="7" rx="2" /><rect x="3.5" y="13.5" width="7" height="7" rx="2" /><rect x="13.5" y="13.5" width="7" height="7" rx="2" /></S>
export const IcStats = (p: P) => <S {...p}><path d="M4 20V10" /><path d="M10 20V4" /><path d="M16 20v-7" /><path d="M22 20H2" /></S>
export const IcProfile = (p: P) => <S {...p}><circle cx="12" cy="8" r="4" /><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" /></S>
export const IcClose = (p: P) => <S {...p}><path d="M6 6l12 12M18 6 6 18" /></S>
export const IcCheck = (p: P) => <S {...p}><path d="m5 12.5 4.5 4.5L19 7.5" /></S>
export const IcBack = (p: P) => <S {...p}><path d="M15 5l-7 7 7 7" /></S>

export const Flame = ({ size = 22, lit = true }: P & { lit?: boolean }) => (
  <svg width={size} height={size} viewBox="0 0 24 24">
    <path d="M12 2c1 3.5 5 5.5 5 11a5 5 0 0 1-10 0c0-2.4 1-4 2.3-5.2.2 1.7 1 2.8 2.2 3.3C11 8.5 11 5 12 2Z" fill={lit ? '#ff9f1c' : '#3a3f4d'} />
    <path d="M12 12c.6 1.6 2.5 2.4 2.5 4.6a2.5 2.5 0 0 1-5 0c0-1.5.9-2.4 1.6-3 .1.7.4 1.1.9 1.3 0-1-.2-1.9 0-2.9Z" fill={lit ? '#ffd166' : '#4a4f5d'} />
  </svg>
)
export const Gem = ({ size = 20 }: P) => (
  <svg width={size} height={size} viewBox="0 0 24 24"><path d="M6 3h12l4 6-10 12L2 9z" fill="#22d3ee" /><path d="M2 9h20L12 21z" fill="#0ea5c6" /><path d="M9 3 7 9l5 12 5-12-2-6" fill="#67e8f9" opacity=".5" /></svg>
)
export const Snow = ({ size = 20 }: P) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="#7dd3fc" strokeWidth={2.2} strokeLinecap="round"><path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7" /><path d="m9 4 3 2 3-2M9 20l3-2 3 2" /></svg>
)
