export interface TarotCard {
  name: string
  position: string
  meaning: string
}

export interface TarotReading {
  cards: TarotCard[]
  synthesis: string
}

export interface AstrologyReading {
  birthDate: string
  transits: { planet: string; aspect: string; meaning: string }[]
  reading: string
}

export interface EasternReading {
  birthDate: string
  dayPillar: string
  elements: string
  reading: string
}

export interface DreamEntry {
  id: string
  inputType: 'voice' | 'text'
  rawText: string
  analysis: string
  themes: string[]
  illustrationUrl: string | null
  illustrationPrompt: string
  interpretations: {
    basic: string
    tarot?: TarotReading
    astrology?: AstrologyReading
    eastern?: EasternReading
  }
  createdAt: number
}

export interface UserQuota {
  illustrationsUsed: number
  illustrationsLimit: number
  quotaResetAt: number
  plan: 'free' | 'pro'
}

export interface AnalyzeResult {
  analysis: string
  themes: string[]
  illustrationPrompt: string
}

export type AppState =
  | { mode: 'idle' }
  | { mode: 'recording' }
  | { mode: 'writing'; draftText: string }
  | { mode: 'processing'; inputType: 'voice' | 'text'; dreamText: string; step: number; totalSteps: number; stepLabel: string }
  | { mode: 'result'; entryId: string }
