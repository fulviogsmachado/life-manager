import type { Position } from './player.types'

export type InjurySeverity = 'light' | 'moderate' | 'severe'

export type TreatmentType =
  | 'physiotherapy'
  | 'rest'
  | 'light_training'
  | 'medical_clearance'

export interface PlayerInjuryCase {
  playerId: string
  playerName: string
  position: Position
  positionLabel: string
  positionAbbr: string
  injuryType: string
  severity: InjurySeverity
  progressPercent: number
  treatments: TreatmentType[]
  daysUntilReturn: number
  returnDay: number
}

export interface MedicalStaffAdvisory {
  id: string
  title: string
  message: string
  tone: 'warn' | 'brand' | 'neutral'
  actionLabel?: string
}

export interface SquadHealthMonth {
  label: string
  value: number
}
