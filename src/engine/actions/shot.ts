import { computeEffectiveAttribute, type SimPlayer } from '../effectiveAttribute'
import { contextOutcomeEffects } from '../multipliers/context'
import { collectiveMoraleEffects } from '../multipliers/morale'
import type { ActionContext, MatchContext, TeamTactics } from '../types'

/**
 * Resolução de Finalização (seção 5.1) — Shot Value vs Save Value.
 */

export type ShotOutcome = 'goal' | 'saved' | 'blocked' | 'wide'

export interface ShotResult {
  outcome: ShotOutcome
  shotValue: number
  saveValue: number
  goalChance: number
}

const SHOT_WEIGHTS = {
  finishing: 0.4,
  composure: 0.2,
  offTheBall: 0.15,
  technique: 0.15,
  decisions: 0.1,
} as const

const SAVE_WEIGHTS = {
  positioning: 0.35,
  anticipation: 0.35,
  composure: 0.2,
  concentration: 0.1,
} as const

const BLOCK_WEIGHTS = {
  tackling: 0.4,
  positioning: 0.35,
  anticipation: 0.25,
} as const

function weightedShot(
  weights: Record<string, number>,
  player: SimPlayer,
  tactics: TeamTactics,
  context: MatchContext,
  action: ActionContext,
): number {
  let total = 0
  for (const [attr, weight] of Object.entries(weights)) {
    total += computeEffectiveAttribute(attr as never, player, tactics, context, action) * weight
  }
  return total
}

export interface ShotInput {
  shooter: SimPlayer
  goalkeeper: SimPlayer
  blocker?: SimPlayer
  shooterTactics: TeamTactics
  defenderTactics: TeamTactics
  shooterContext: MatchContext
  defenderContext: MatchContext
  shooterCollectiveMorale: number
  rng: () => number
}

export function resolveShot(input: ShotInput): ShotResult {
  const shotAction: ActionContext = { offensive: true, underPressure: true }
  const defenseAction: ActionContext = { defensive: true }

  const shotValue = weightedShot(
    SHOT_WEIGHTS,
    input.shooter,
    input.shooterTactics,
    input.shooterContext,
    shotAction,
  )

  const saveValue = weightedShot(
    SAVE_WEIGHTS,
    input.goalkeeper,
    input.defenderTactics,
    input.defenderContext,
    defenseAction,
  )

  const errors = contextOutcomeEffects(input.shooterContext)
  const collective = collectiveMoraleEffects(input.shooterCollectiveMorale)

  let goalChance = shotValue / (shotValue + saveValue + 1)
  goalChance /= errors.technicalErrorRate
  goalChance *= collective.consistency
  goalChance = clamp(goalChance, 0.02, 0.75)

  if (input.blocker && input.rng() < 0.22) {
    const blockValue = weightedShot(
      BLOCK_WEIGHTS,
      input.blocker,
      input.defenderTactics,
      input.defenderContext,
      defenseAction,
    )
    if (blockValue > shotValue * 0.85) {
      return { outcome: 'blocked', shotValue, saveValue, goalChance }
    }
  }

  if (input.rng() < goalChance) {
    return { outcome: 'goal', shotValue, saveValue, goalChance }
  }

  if (input.rng() < saveValue / (shotValue + saveValue + 1)) {
    return { outcome: 'saved', shotValue, saveValue, goalChance }
  }

  return { outcome: 'wide', shotValue, saveValue, goalChance }
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value))
}
