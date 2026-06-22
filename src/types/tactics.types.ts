import type { FormationId } from '../data/formations'

export type PlayStyle = 'possession' | 'counter' | 'direct' | 'balanced'

export type MarkingStyle = 'zonal' | 'man' | 'mixed'

export type DefensiveLine = 'low' | 'medium' | 'high'

export type Mentality =
  | 'very_defensive'
  | 'defensive'
  | 'balanced'
  | 'offensive'
  | 'very_offensive'

export type TacticsSector = 'attack' | 'midfield' | 'defense'

export interface SectorInstruction {
  sector: TacticsSector
  instruction: string
}

export interface MatchTactics {
  formation: FormationId
  playStyle: PlayStyle
  markingStyle: MarkingStyle
  defensiveLine: DefensiveLine
  mentality: Mentality
  sectorInstructions: SectorInstruction[]
}
