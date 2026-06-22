import type { Position } from './player.types'

export type RecruitmentFocus = 'attack' | 'defense' | 'midfield' | 'goalkeeper'

export type YouthMorale = 'great' | 'good' | 'neutral' | 'bad'

export interface YouthPlayer {
  id: string
  name: string
  position: Position
  age: number
  /** 1–5 em incrementos de 0.5 */
  potentialStars: number
  /** 1–100 */
  quality: number
  morale: YouthMorale
  /** 0–100 */
  condition: number
  clubId: string
}

export interface ClubAcademyState {
  /** 1–5, pode ser fracionário (ex.: 3.5) */
  level: number
  recruitmentFocus: RecruitmentFocus
  nextTrialDay: number
  annualBudget: number
}

export type YouthSortField = 'name' | 'age' | 'potential' | 'quality'
