import type { CareerEvent } from './career.types'

export interface CoachAttributes {
  /** 1–20 */
  tactics: number
  /** 1–20 */
  leadership: number
  /** 1–20 */
  squadManagement: number
  /** 1–20 */
  media: number
  /** 1–20 */
  finance: number
  /** 1–20 */
  languages: number
}

export interface Coach {
  id: string
  name: string
  age: number
  nationality: string
  nativeLanguage: string
  attributes: CoachAttributes
  /** IDs de habilidades desbloqueadas */
  unlockedSkills: string[]
  personalFinances: {
    balance: number
    weeklyExpenses: number
  }
  /** 0–100 */
  reputation: number
  currentClubId: string | null
  careerHistory: CareerEvent[]
}
