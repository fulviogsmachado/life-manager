import { getClubById, SAMPLE_CLUB_A_ID, SAMPLE_CLUB_B_ID } from './sampleData'
import type { CareerEvent } from '../types'

export const MATCH_INTERVAL_DAYS = 7

export interface NextMatch {
  day: number
  homeClubId: string
  awayClubId: string
}

export function getOpponentClubId(playerClubId: string): string {
  return playerClubId === SAMPLE_CLUB_A_ID ? SAMPLE_CLUB_B_ID : SAMPLE_CLUB_A_ID
}

export function createInitialNextMatch(currentDay: number, playerClubId: string): NextMatch {
  return {
    day: currentDay + MATCH_INTERVAL_DAYS,
    homeClubId: playerClubId,
    awayClubId: getOpponentClubId(playerClubId),
  }
}

export function createFollowingNextMatch(
  currentDay: number,
  playerClubId: string,
  previousMatch: NextMatch,
): NextMatch {
  const opponentId = getOpponentClubId(playerClubId)
  const playerWasHome = previousMatch.homeClubId === playerClubId

  if (playerWasHome) {
    return {
      day: currentDay + MATCH_INTERVAL_DAYS,
      homeClubId: opponentId,
      awayClubId: playerClubId,
    }
  }

  return {
    day: currentDay + MATCH_INTERVAL_DAYS,
    homeClubId: playerClubId,
    awayClubId: opponentId,
  }
}

export function createMatchScheduleEvent(nextMatch: NextMatch): CareerEvent {
  const homeName = getClubById(nextMatch.homeClubId)?.name ?? nextMatch.homeClubId
  const awayName = getClubById(nextMatch.awayClubId)?.name ?? nextMatch.awayClubId

  return {
    id: crypto.randomUUID(),
    type: 'match',
    day: nextMatch.day,
    description: `Rodada agendada: ${homeName} x ${awayName}`,
  }
}

export function getOpponentIdFromMatch(nextMatch: NextMatch, playerClubId: string): string {
  return nextMatch.homeClubId === playerClubId ? nextMatch.awayClubId : nextMatch.homeClubId
}
