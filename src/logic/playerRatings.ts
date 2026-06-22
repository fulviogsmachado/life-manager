import { createRng } from './rng'
import type { MatchResult, Player, Position } from '../types'

const DEFENSIVE_POSITIONS: Position[] = [
  'goalkeeper',
  'center_back',
  'right_back',
  'left_back',
  'defensive_midfielder',
]

function clampRating(value: number): number {
  return Math.min(10, Math.max(0, Math.round(value * 10) / 10))
}

function isCoachWinner(result: MatchResult, coachClubId: string): boolean {
  const isHome = result.homeClubId === coachClubId
  const coachGoals = isHome ? result.homeGoals : result.awayGoals
  const opponentGoals = isHome ? result.awayGoals : result.homeGoals
  return coachGoals > opponentGoals
}

function isDraw(result: MatchResult, clubId: string): boolean {
  const isHome = result.homeClubId === clubId
  const coachGoals = isHome ? result.homeGoals : result.awayGoals
  const opponentGoals = isHome ? result.awayGoals : result.homeGoals
  return coachGoals === opponentGoals
}

function goalsConceded(result: MatchResult, clubId: string): number {
  const isHome = result.homeClubId === clubId
  return isHome ? result.awayGoals : result.homeGoals
}

/**
 * Nota base por jogador (0–10):
 * 6.0 + gols*1.0 + (vitória +0.8 / empate +0.1 / derrota −0.6)
 * − (defensor/goleiro: gols sofridos * 0.3) ± ruído controlado por seed.
 *
 * TODO: incluir assistências quando o motor gerar esse tipo de evento.
 */
export function computePlayerRatings(input: {
  result: MatchResult
  lineupPlayerIds: string[]
  squad: Player[]
  clubId: string
  seed: number
}): Map<string, number> {
  const { result, lineupPlayerIds, squad, clubId, seed } = input
  const rng = createRng(seed + 17)
  const ratings = new Map<string, number>()
  const squadById = new Map(squad.map((player) => [player.id, player]))

  const goalsByPlayer = new Map<string, number>()
  for (const event of result.events) {
    if (event.type !== 'goal' || event.scorerClubId !== clubId || !event.scorerPlayerId) continue
    goalsByPlayer.set(event.scorerPlayerId, (goalsByPlayer.get(event.scorerPlayerId) ?? 0) + 1)
  }

  const conceded = goalsConceded(result, clubId)
  const won = isCoachWinner(result, clubId)
  const draw = isDraw(result, clubId)

  for (const playerId of lineupPlayerIds) {
    const player = squadById.get(playerId)
    if (!player) continue

    let rating = 6
    const goals = goalsByPlayer.get(playerId) ?? 0
    rating += goals * 1

    if (won) rating += 0.8
    else if (draw) rating += 0.1
    else rating -= 0.6

    if (DEFENSIVE_POSITIONS.includes(player.position)) {
      rating -= conceded * 0.3
    }

    const noise = (rng() - 0.5) * 0.4
    rating += noise

    ratings.set(playerId, clampRating(rating))
  }

  return ratings
}

export function manOfTheMatch(ratings: Map<string, number>): string | null {
  let bestId: string | null = null
  let bestRating = -1

  for (const [playerId, rating] of ratings) {
    if (rating > bestRating) {
      bestRating = rating
      bestId = playerId
    }
  }

  return bestId
}

export function formatRating(value: number): string {
  return value.toFixed(1)
}
