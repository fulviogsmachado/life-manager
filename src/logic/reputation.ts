import type { MatchResult } from '../types'

const WIN_REPUTATION_DELTA = 2
const DRAW_REPUTATION_DELTA = 0
const LOSS_REPUTATION_DELTA = -2
export const REPUTATION_LOSS_ON_DISMISSAL = 5

function clampReputation(value: number): number {
  return Math.min(100, Math.max(0, value))
}

export function updateReputationAfterMatch(
  currentReputation: number,
  result: MatchResult,
  coachClubId: string,
): number {
  const isCoachHome = result.homeClubId === coachClubId
  const coachGoals = isCoachHome ? result.homeGoals : result.awayGoals
  const opponentGoals = isCoachHome ? result.awayGoals : result.homeGoals

  if (coachGoals > opponentGoals) {
    return clampReputation(currentReputation + WIN_REPUTATION_DELTA)
  }

  if (coachGoals === opponentGoals) {
    return clampReputation(currentReputation + DRAW_REPUTATION_DELTA)
  }

  return clampReputation(currentReputation + LOSS_REPUTATION_DELTA)
}
