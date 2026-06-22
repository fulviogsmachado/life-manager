import { getClubById } from '../data/sampleData'
import { getActivePlayersFromLineup, getBenchPlayers } from './matchSession'
import type { Coach, Player } from '../types'

export interface CoachRecord {
  wins: number
  draws: number
  losses: number
  winRate: number
}

export function formatCoachRecord(record: CoachRecord): string {
  return `${record.wins}V · ${record.draws}E · ${record.losses}D · ${record.winRate}%`
}

export function formatCoachRecordPercent(record: CoachRecord): string {
  const total = record.wins + record.draws + record.losses
  if (total === 0) {
    return `${record.winRate}% V · 0% E · 0% D`
  }

  const winPct = Math.round((record.wins / total) * 100)
  const drawPct = Math.round((record.draws / total) * 100)
  const lossPct = Math.round((record.losses / total) * 100)

  return `${winPct}% V · ${drawPct}% E · ${lossPct}% D`
}

/** Formato do mockup Match Day (ex: 68% W - 12% D - 20% L). */
export function formatCoachRecordWdl(record: CoachRecord): string {
  const total = record.wins + record.draws + record.losses
  if (total === 0) {
    return `${record.winRate}% W - 0% D - 0% L`
  }

  const winPct = Math.round((record.wins / total) * 100)
  const drawPct = Math.round((record.draws / total) * 100)
  const lossPct = Math.round((record.losses / total) * 100)

  return `${winPct}% W - ${drawPct}% D - ${lossPct}% L`
}

/** Aproveitamento estimado do técnico NPC adversário (placeholder). */
export function getNpcCoachRecord(clubId: string): CoachRecord {
  const club = getClubById(clubId)
  const winRate = club ? Math.min(65, Math.max(25, Math.round(club.reputation * 0.55))) : 45
  const total = 10
  const wins = Math.round((winRate / 100) * total)
  const draws = Math.max(1, Math.round(total * 0.2))
  const losses = Math.max(0, total - wins - draws)

  return { wins, draws, losses, winRate }
}

export function getPlayerCoachRecord(coach: Coach): CoachRecord {
  let wins = 0
  let draws = 0
  let losses = 0

  const coachClubName = coach.currentClubId ? getClubById(coach.currentClubId)?.name : null

  for (const event of coach.careerHistory) {
    if (event.type !== 'match') continue

    const parsed = event.description.match(/Partida: (.+?) (\d+) x (\d+) (.+)$/)
    if (!parsed) continue

    const homeGoals = Number.parseInt(parsed[2], 10)
    const awayGoals = Number.parseInt(parsed[3], 10)
    if (Number.isNaN(homeGoals) || Number.isNaN(awayGoals)) continue

    const homeName = parsed[1].trim()
    const isCoachHome = coachClubName ? homeName.startsWith(coachClubName.slice(0, 6)) || event.description.includes(coachClubName) : false
    const coachGoals = isCoachHome ? homeGoals : awayGoals
    const opponentGoals = isCoachHome ? awayGoals : homeGoals

    if (coachGoals > opponentGoals) wins += 1
    else if (coachGoals === opponentGoals) draws += 1
    else losses += 1
  }

  const total = wins + draws + losses
  return {
    wins,
    draws,
    losses,
    winRate: total > 0 ? Math.round((wins / total) * 100) : 0,
  }
}

export function getMatchCoaches(input: {
  coach: Coach
  isCoachHome: boolean
  homeClubId: string
  awayClubId: string
}): {
  home: { name: string; record: CoachRecord }
  away: { name: string; record: CoachRecord }
} {
  const playerRecord = getPlayerCoachRecord(input.coach)

  if (input.isCoachHome) {
    return {
      home: { name: input.coach.name, record: playerRecord },
      away: { name: 'Técnico Adversário', record: getNpcCoachRecord(input.awayClubId) },
    }
  }

  return {
    home: { name: 'Técnico Adversário', record: getNpcCoachRecord(input.homeClubId) },
    away: { name: input.coach.name, record: playerRecord },
  }
}

export function getTeamStarters(
  lineup: (string | null)[],
  squad: Player[],
): Player[] {
  return getActivePlayersFromLineup(lineup, squad)
}

export function getTeamBench(lineup: (string | null)[], squad: Player[]): Player[] {
  return getBenchPlayers(lineup, squad)
}
