// Задание: выбор (один или несколько верных) или ввод ответа. text — мини-текст для заданий по тексту.
type Base = { id: string; task: number; prompt: string; text?: string; rule: string; tip?: string; hard?: boolean }
export type Choice = Base & { kind: 'choice'; options: string[]; correct: number[]; multi?: boolean }
export type Input = Base & { kind: 'input'; answer: string[]; ordered?: boolean }
export type Question = Choice | Input

export type CardDef = { id: string; front: string; back: string; hint?: string }
export type DeckDef = { id: string; title: string; emoji: string; color: string; prompt: string; stress?: boolean; cards: CardDef[] }

export type Step =
  | { kind: 'card'; cardId: string; again?: boolean }
  | { kind: 'q'; qid: string; challenge?: boolean }

export type Res = { ok: boolean; card?: boolean; task?: number; challenge?: boolean }
export type PlanKind = 'daily' | 'practice' | 'deck'
export type Plan = { kind: PlanKind; title: string; steps: Step[]; cursor?: number; results?: Res[] }
