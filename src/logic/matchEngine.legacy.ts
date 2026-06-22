/**
 * Motor Poisson legado — mantido apenas para referência e `expectedGoals`.
 * A partida jogável usa o motor profundo via `matchEngine.ts`.
 */
import { getTacticsModifiers } from './tacticsEffect'
import type { MatchTactics } from '../types/tactics.types'

const HOME_ADVANTAGE = 1.08
const BASE_LAMBDA = 1.2
const MIN_LAMBDA = 0.5
const MAX_LAMBDA = 2.5

export function expectedGoals(
  teamStrength: number,
  opponentStrength: number,
  isHome: boolean,
): number {
  const effectiveStrength = isHome ? teamStrength * HOME_ADVANTAGE : teamStrength
  const safeOpponent = Math.max(opponentStrength, 1)
  const ratio = effectiveStrength / safeOpponent
  const lambda = BASE_LAMBDA * ratio ** 0.65
  return Math.min(MAX_LAMBDA, Math.max(MIN_LAMBDA, lambda))
}

export function applyTacticsLambda(
  baseLambda: number,
  tactics: MatchTactics | undefined,
  forAttack: boolean,
): number {
  if (!tactics) return baseLambda
  const { attackMultiplier, defenseMultiplier } = getTacticsModifiers(tactics)
  return forAttack ? baseLambda * attackMultiplier : baseLambda * defenseMultiplier
}
