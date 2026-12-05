import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { freshState, isValidState, type AppState } from './engine/state'

export type { AppState } from './engine/state'

const KEY = 'ege-ru-state-v2'

const load = (): AppState => {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) { const s = JSON.parse(raw); if (isValidState(s)) return { ...freshState(), ...s } }
  } catch { /* битые данные — начинаем заново */ }
  return freshState()
}

type Ctx = { s: AppState; set: (fn: (s: AppState) => AppState) => void; reset: () => void }
const StoreCtx = createContext<Ctx>(null!)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [s, setS] = useState<AppState>(load)
  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(s)) }, [s])
  return <StoreCtx.Provider value={{ s, set: fn => setS(prev => fn(prev)), reset: () => setS(freshState()) }}>{children}</StoreCtx.Provider>
}

export const useStore = () => useContext(StoreCtx)
