import type { MatchResult } from '../types'

/** Confiança mínima da diretoria; abaixo disso o técnico é demitido. */
export const BOARD_DISMISSAL_THRESHOLD = 15

export const INITIAL_BOARD_CONFIDENCE = 50

/** Vitória: +8 na confiança da diretoria. */
const WIN_CONFIDENCE_DELTA = 8

/** Empate: +1 (quase neutro). */
const DRAW_CONFIDENCE_DELTA = 1

/** Derrota: −10 na confiança. */
const LOSS_CONFIDENCE_DELTA = -10

function clampConfidence(value: number): number {
  return Math.min(100, Math.max(0, value))
}

export function updateBoardConfidenceAfterMatch(
  current: number,
  result: MatchResult,
  coachClubId: string,
): number {
  const isCoachHome = result.homeClubId === coachClubId
  const coachGoals = isCoachHome ? result.homeGoals : result.awayGoals
  const opponentGoals = isCoachHome ? result.awayGoals : result.homeGoals

  if (coachGoals > opponentGoals) {
    return clampConfidence(current + WIN_CONFIDENCE_DELTA)
  }

  if (coachGoals === opponentGoals) {
    return clampConfidence(current + DRAW_CONFIDENCE_DELTA)
  }

  return clampConfidence(current + LOSS_CONFIDENCE_DELTA)
}

export function shouldDismissCoach(boardConfidence: number): boolean {
  return boardConfidence < BOARD_DISMISSAL_THRESHOLD
}
