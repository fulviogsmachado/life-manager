import { createDefaultAcademyState } from './defaultAcademy'
import { createDefaultClubInfrastructure } from './defaultInfrastructure'
import { formatMatchDayDate } from './matchDayDisplay'
import {
  getNpcCoachRecord,
  getPlayerCoachRecord,
  type CoachRecord,
} from './matchDisplay'
import { estimateMatchStats } from './matchTips'
import { formatRating, manOfTheMatch } from './playerRatings'
import { getPositionGroup } from './squadDisplay'
import { getClubById } from '../data/sampleData'
import type { ClubInfrastructure, Coach, MatchResult, Player, Position } from '../types'
import type {
  PostMatchOverview,
  PostMatchPlayerRatingRow,
} from '../types/postMatch.types'

function formatTeamRecordVed(record: CoachRecord): string {
  return `V-E-D: ${record.wins}-${record.draws}-${record.losses} (${record.winRate}%)`
}

function applyCurrentMatchToRecord(
  record: CoachRecord,
  clubId: string,
  result: MatchResult,
): CoachRecord {
  const isHome = result.homeClubId === clubId
  const goalsFor = isHome ? result.homeGoals : result.awayGoals
  const goalsAgainst = isHome ? result.awayGoals : result.homeGoals

  const next = { ...record }
  if (goalsFor > goalsAgainst) next.wins += 1
  else if (goalsFor === goalsAgainst) next.draws += 1
  else next.losses += 1

  const total = next.wins + next.draws + next.losses
  next.winRate = total > 0 ? Math.round((next.wins / total) * 100) : 0
  return next
}

function getPostMatchPositionLabel(position: Position): string {
  const group = getPositionGroup(position)
  if (group === 'goalkeeper') return 'GK'
  if (group === 'defender') return 'DF'
  if (group === 'midfielder') return 'MF'
  return 'FW'
}

function countGoalsByPlayer(events: MatchResult['events'], clubId: string): Map<string, number> {
  const counts = new Map<string, number>()
  for (const event of events) {
    if (event.type !== 'goal' || event.scorerClubId !== clubId || !event.scorerPlayerId) continue
    counts.set(event.scorerPlayerId, (counts.get(event.scorerPlayerId) ?? 0) + 1)
  }
  return counts
}

function buildRatingRows(
  players: Player[],
  ratings: Map<string, number>,
  goalsByPlayer: Map<string, number>,
  manOfTheMatchId: string | null,
): PostMatchPlayerRatingRow[] {
  return players.map((player) => ({
    id: player.id,
    name: player.name,
    positionLabel: getPostMatchPositionLabel(player.position),
    rating: ratings.get(player.id) ?? 6,
    goals: goalsByPlayer.get(player.id) ?? 0,
    isManOfTheMatch: player.id === manOfTheMatchId,
  }))
}

function deriveDisciplinaryStats(
  stats: ReturnType<typeof estimateMatchStats>,
): PostMatchOverview['disciplinary'] {
  const totalShots = stats.homeShots + stats.awayShots

  return {
    fouls: Math.max(8, Math.round(totalShots * 0.85 + 4)),
    corners: Math.max(4, Math.round(stats.homeShots * 0.55 + stats.awayShots * 0.35)),
    yellowCards: Math.max(0, Math.min(4, Math.floor(totalShots / 5))),
    redCards: 0,
  }
}

function getVenueSubtitle(
  isCoachHome: boolean,
  homeClubId: string,
  awayClubId: string,
  coachInfrastructure: ClubInfrastructure | null,
): string {
  const homeClub = getClubById(homeClubId)
  const awayClub = getClubById(awayClubId)

  let stadiumName = 'Estádio Municipal'
  let capacity = 25_000

  if (isCoachHome && coachInfrastructure) {
    stadiumName = coachInfrastructure.stadium.name
    capacity = coachInfrastructure.stadium.capacity
  } else if (awayClub) {
    const academy = createDefaultAcademyState(awayClub, 1)
    const infra = createDefaultClubInfrastructure(awayClub, academy)
    stadiumName = infra.stadium.name
    capacity = infra.stadium.capacity
  } else if (homeClub && !isCoachHome) {
    const academy = createDefaultAcademyState(homeClub, 1)
    const infra = createDefaultClubInfrastructure(homeClub, academy)
    stadiumName = infra.stadium.name
    capacity = infra.stadium.capacity
  }

  const attendance = Math.round(capacity * 0.88)
  return `${stadiumName} | Público: ${attendance.toLocaleString('pt-BR')}`
}

function buildMotmStatsLine(input: {
  goals: number
  passAccuracy: number
}): string {
  const parts: string[] = []
  if (input.goals > 0) {
    parts.push(`${input.goals} ${input.goals === 1 ? 'Gol' : 'Gols'}`)
  }
  parts.push(`${input.passAccuracy}% passes certos`)
  return parts.join(' | ')
}

export interface DerivePostMatchOverviewInput {
  coach: Coach
  result: MatchResult
  homeClubId: string
  awayClubId: string
  homeName: string
  awayName: string
  homeStarters: Player[]
  awayStarters: Player[]
  homeBenchCount: number
  awayBenchCount: number
  playerClubId: string
  isCoachHome: boolean
  homeRatings: Map<string, number>
  awayRatings: Map<string, number>
  coachRatings: Map<string, number>
  coachSquad: Player[]
  homeStrength: number
  awayStrength: number
  currentDay: number
  coachInfrastructure: ClubInfrastructure | null
  boardLine: string
  reputationLine: string
}

export function derivePostMatchOverview(input: DerivePostMatchOverviewInput): PostMatchOverview {
  const {
    coach,
    result,
    homeClubId,
    awayClubId,
    homeName,
    awayName,
    homeStarters,
    awayStarters,
    homeBenchCount,
    awayBenchCount,
    playerClubId,
    isCoachHome,
    homeRatings,
    awayRatings,
    coachRatings,
    coachSquad,
    homeStrength,
    awayStrength,
    currentDay,
    coachInfrastructure,
    boardLine,
    reputationLine,
  } = input

  const stats = estimateMatchStats({
    homeStrength,
    awayStrength,
    events: result.events,
    homeClubId,
    awayClubId,
  })

  const homeGoalsByPlayer = countGoalsByPlayer(result.events, homeClubId)
  const awayGoalsByPlayer = countGoalsByPlayer(result.events, awayClubId)

  const motmId = manOfTheMatch(coachRatings)
  const motmFromSquad = motmId ? coachSquad.find((player) => player.id === motmId) : undefined

  const coachClubRecord = applyCurrentMatchToRecord(
    getPlayerCoachRecord(coach),
    playerClubId,
    result,
  )
  const npcHomeRecord = applyCurrentMatchToRecord(getNpcCoachRecord(homeClubId), homeClubId, result)
  const npcAwayRecord = applyCurrentMatchToRecord(getNpcCoachRecord(awayClubId), awayClubId, result)

  const homeRecord =
    homeClubId === playerClubId ? coachClubRecord : npcHomeRecord
  const awayRecord =
    awayClubId === playerClubId ? coachClubRecord : npcAwayRecord

  const coachGoals = isCoachHome ? result.homeGoals : result.awayGoals
  const opponentGoals = isCoachHome ? result.awayGoals : result.homeGoals
  const outcomeLabel =
    coachGoals > opponentGoals ? 'Vitória' : coachGoals === opponentGoals ? 'Empate' : 'Derrota'

  const motmGoals = motmId
    ? (homeGoalsByPlayer.get(motmId) ?? awayGoalsByPlayer.get(motmId) ?? 0)
    : 0
  const motmPassAccuracy = isCoachHome ? stats.homePassAccuracy : stats.awayPassAccuracy

  return {
    headerSubtitle: getVenueSubtitle(isCoachHome, homeClubId, awayClubId, coachInfrastructure),
    dateLabel: formatMatchDayDate(currentDay),
    homeTeam: {
      clubId: homeClubId,
      name: homeName.toUpperCase(),
      recordLabel: formatTeamRecordVed(homeRecord),
      isCoachClub: homeClubId === playerClubId,
    },
    awayTeam: {
      clubId: awayClubId,
      name: awayName.toUpperCase(),
      recordLabel: formatTeamRecordVed(awayRecord),
      isCoachClub: awayClubId === playerClubId,
    },
    homeGoals: result.homeGoals,
    awayGoals: result.awayGoals,
    homeRatings: buildRatingRows(homeStarters, homeRatings, homeGoalsByPlayer, motmId),
    awayRatings: buildRatingRows(awayStarters, awayRatings, awayGoalsByPlayer, motmId),
    homeBenchCount,
    awayBenchCount,
    manOfTheMatch:
      motmId && motmFromSquad
        ? {
            playerId: motmId,
            name: motmFromSquad.name.toUpperCase(),
            rating: coachRatings.get(motmId) ?? 6,
            statsLine: buildMotmStatsLine({
              goals: motmGoals,
              passAccuracy: motmPassAccuracy,
            }),
          }
        : null,
    possessionHome: stats.homePossession,
    possessionAway: stats.awayPossession,
    shotsHome: stats.homeShots,
    shotsAway: stats.awayShots,
    disciplinary: deriveDisciplinaryStats(stats),
    boardLine,
    reputationLine,
    nextCommitmentLabel: 'Treino tático — amanhã, 09:00',
    outcomeLabel,
  }
}

export function formatPostMatchRating(value: number): string {
  return formatRating(value)
}
