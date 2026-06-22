import { GK_XG_REDUCTION_MAX, MAX_GOAL_PROBABILITY, XG_BASE } from './constants'
import type { SimPlayer } from '../effectiveAttribute'
import { computeEffectiveAttribute } from '../effectiveAttribute'
import type { ActionContext, MatchContext, TeamTactics } from '../types'

export type ChanceType =
  | 'long_range'
  | 'edge_of_box'
  | 'in_box'
  | 'one_on_one'
  | 'header'
  | 'penalty'

export interface XGInput {
  type: ChanceType
  shooter: SimPlayer
  goalkeeper: SimPlayer
  shooterTactics: TeamTactics
  defenderTactics: TeamTactics
  shooterContext: MatchContext
  defenderContext: MatchContext
  threatLevel: number
  defensivePressure: number
  energy: number
}

export interface XGResult {
  xG: number
  goalProbability: number
  shotQuality: number
  gkQuality: number
  type: ChanceType
}

export function classifyChanceType(threatLevel: number, rng: () => number): ChanceType {
  if (threatLevel >= 78 && rng() < 0.22) return 'one_on_one'
  if (threatLevel >= 64 && rng() < 0.38) return 'in_box'
  if (threatLevel >= 50 && rng() < 0.32) return 'edge_of_box'
  if (rng() < 0.14) return 'header'
  return 'long_range'
}

export function computeShotQuality(
  shooter: SimPlayer,
  tactics: TeamTactics,
  context: MatchContext,
): number {
  const action: ActionContext = { offensive: true, underPressure: true }
  const finishing = computeEffectiveAttribute('finishing', shooter, tactics, context, action)
  const composure = computeEffectiveAttribute('composure', shooter, tactics, context, action)
  const technique = computeEffectiveAttribute('technique', shooter, tactics, context, action)
  const offTheBall = computeEffectiveAttribute('offTheBall', shooter, tactics, context, action)
  return finishing * 0.45 + composure * 0.25 + technique * 0.15 + offTheBall * 0.15
}

export function computeGkQuality(
  gk: SimPlayer,
  tactics: TeamTactics,
  context: MatchContext,
): number {
  const action: ActionContext = { defensive: true }
  const positioning = computeEffectiveAttribute('positioning', gk, tactics, context, action)
  const anticipation = computeEffectiveAttribute('anticipation', gk, tactics, context, action)
  const composure = computeEffectiveAttribute('composure', gk, tactics, context, action)
  const concentration = computeEffectiveAttribute('concentration', gk, tactics, context, action)
  return positioning * 0.4 + anticipation * 0.35 + composure * 0.15 + concentration * 0.1
}

export function fatigueShotModifier(energy: number): number {
  if (energy >= 75) return 1.0
  if (energy >= 50) return 0.94
  if (energy >= 30) return 0.86
  return 0.75
}

export function calculateXG(input: XGInput): XGResult {
  const shotQuality = computeShotQuality(input.shooter, input.shooterTactics, input.shooterContext)
  const gkQuality = computeGkQuality(input.goalkeeper, input.defenderTactics, input.defenderContext)
  const fatigueMod = fatigueShotModifier(input.energy)

  const qualityFactor = 0.75 + 0.35 * (shotQuality / 100)
  const pressureFactor = 1.0 - 0.15 * Math.min(100, input.defensivePressure) / 100

  let xG = XG_BASE[input.type] * qualityFactor * pressureFactor * fatigueMod
  xG = Math.max(0.02, Math.min(0.85, xG))

  const saveBoost = (gkQuality / 100) * GK_XG_REDUCTION_MAX
  const goalProbability = Math.min(MAX_GOAL_PROBABILITY, Math.max(0.01, xG * (1 - saveBoost)))

  return { xG, goalProbability, shotQuality, gkQuality, type: input.type }
}
