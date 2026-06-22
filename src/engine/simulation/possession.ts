import type { PitchZone } from '../../domain/simulation.types'
import {
  ZONE_ADVANCE_RATE,
  ZONE_LOSS_RATE,
  ZONE_THREAT_BONUS,
} from '../balance/constants'

export type PossessionTransition =
  | 'retain'
  | 'advance_zone'
  | 'lose_possession'
  | 'set_piece'

export interface PossessionContext {
  currentZone: PitchZone
  actionQuality: number
  defensivePressure: number
  tacticalTurnoverMod: number
  rng: () => number
}

export function resolvePossessionTransition(ctx: PossessionContext): {
  transition: PossessionTransition
  nextZone: PitchZone
} {
  const { currentZone, actionQuality, defensivePressure, tacticalTurnoverMod, rng } = ctx

  const pressFactor = 0.85 + defensivePressure / 200
  let loseChance = ZONE_LOSS_RATE[currentZone] * pressFactor * tacticalTurnoverMod
  loseChance = clamp(loseChance, 0.08, 0.42)

  if (rng() < loseChance) {
    return { transition: 'lose_possession', nextZone: currentZone }
  }

  if (currentZone !== 'offensive') {
    const baseAdvance = ZONE_ADVANCE_RATE[currentZone]
    const advanceChance = clamp(baseAdvance * (actionQuality / 100), 0.12, 0.38)
    if (rng() < advanceChance) {
      const nextZone: PitchZone = currentZone === 'defensive' ? 'midfield' : 'offensive'
      return { transition: 'advance_zone', nextZone }
    }
  }

  return { transition: 'retain', nextZone: currentZone }
}

export function threatGain(zone: PitchZone, actionQuality: number): number {
  return ZONE_THREAT_BONUS[zone] * (actionQuality / 100)
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value))
}
