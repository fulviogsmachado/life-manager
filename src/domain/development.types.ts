/**
 * Sistema de desenvolvimento de jogadores de longo prazo (GDD seção 3).
 */

import type { AttributeKey } from '../engine/attributes'

/** Potencial oculto em estrelas (★1–★5). */
export type PotentialStars = 1 | 2 | 3 | 4 | 5

export type AgePhase = 'youth' | 'peak' | 'stable' | 'decline'

export type InjurySeverity = 'minor' | 'moderate' | 'severe' | 'career_threatening'

export interface PlayerDevelopmentProfile {
  playerId: string
  /** Potencial dinâmico — pode subir com performance ou cair com lesões. */
  potentialStars: PotentialStars
  /** 1–20; multiplica crescimento. */
  professionalism: number
  /** Minutos ideais por temporada para desenvolvimento pleno. */
  idealMinutesPerSeason: number
  /** Minutos acumulados na temporada atual. */
  minutesThisSeason: number
  /** Histórico de lesões que afeta crescimento e moral. */
  injuryHistory: PlayerInjuryRecord[]
  /** Atributos em evolução ativa (treino focado). */
  trainingTargets: AttributeKey[]
}

export interface PlayerInjuryRecord {
  id: string
  type: string
  severity: InjurySeverity
  startDay: number
  endDay: number
  /** Atributos permanentemente reduzidos (lesão grave). */
  permanentAttributeLoss: Partial<Record<AttributeKey, number>>
  /** Aumenta propensão a novas lesões. */
  increasesFutureRisk: boolean
}

export interface GrowthInput {
  attribute: AttributeKey
  baseTrainingEffect: number
  minutesPlayed: number
  idealMinutes: number
  morale: number
  professionalism: number
  age: number
  potentialStars: PotentialStars
  infrastructureBonus: number
  staffBonus: number
}

export interface GrowthResult {
  attribute: AttributeKey
  delta: number
  factors: {
    training: number
    minutes: number
    morale: number
    professionalism: number
    age: number
    potential: number
    infrastructure: number
    staff: number
  }
}

/** Mapa de fase etária → fator de crescimento. */
export const AGE_GROWTH_FACTOR: Record<AgePhase, { physical: number; technical: number; mental: number }> = {
  youth: { physical: 1.4, technical: 1.3, mental: 1.2 },
  peak: { physical: 1.0, technical: 1.0, mental: 1.0 },
  stable: { physical: 0.6, technical: 0.7, mental: 0.8 },
  decline: { physical: 0.3, technical: 0.5, mental: 0.5 },
}

export function agePhase(age: number): AgePhase {
  if (age <= 21) return 'youth'
  if (age <= 27) return 'peak'
  if (age <= 31) return 'stable'
  return 'decline'
}

export const POTENTIAL_FACTOR: Record<PotentialStars, number> = {
  1: 0.2,
  2: 0.4,
  3: 0.6,
  4: 0.8,
  5: 1.0,
}
