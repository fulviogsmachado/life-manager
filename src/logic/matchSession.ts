import type { FormationId } from '../data/formations'
import type { NextMatch } from '../data/schedule'
import { getPlayersByClubId } from '../data/sampleData'
import { buildAutoLineup, getLineupPlayers, isLineupFilled } from './lineup'
import { estimateClubTeamStrength, getClubDisplayName } from './opponentTeam'
import { hashMatchSeed } from './rng'
import { teamStrength } from './teamStrength'
import type { CareerEvent, Club, Coach, Player, StaffMember } from '../types'

export interface PrepareMatchInput {
  currentDay: number
  currentClub: Club
  coach: Coach
  squad: Player[]
  staff: StaffMember[]
  selectedFormation: FormationId
  lineup: (string | null)[]
  nextMatch: NextMatch
  events: CareerEvent[]
}

export interface PreparedMatchSession {
  currentDay: number
  nextMatch: NextMatch
  events: CareerEvent[]
  autoFilled: boolean
  coachLineup: (string | null)[]
  playerClubId: string
  opponentClubId: string
  isCoachHome: boolean
  homeClubId: string
  awayClubId: string
  homeSquad: Player[]
  awaySquad: Player[]
  homeLineup: (string | null)[]
  awayLineup: (string | null)[]
  baseHomeStrength: number
  baseAwayStrength: number
  seed: number
  coach: Coach
  squad: Player[]
  staff: StaffMember[]
  selectedFormation: FormationId
}

function createWarningEvent(day: number, description: string): CareerEvent {
  return {
    id: crypto.randomUUID(),
    type: 'board_meeting',
    day,
    description,
  }
}

export function prepareMatchSession(input: PrepareMatchInput): PreparedMatchSession {
  const { currentDay, currentClub, coach, squad, staff, selectedFormation, nextMatch } = input
  let lineup = input.lineup
  let events = input.events
  let autoFilled = false

  if (!isLineupFilled(lineup)) {
    lineup = buildAutoLineup(squad, selectedFormation)
    autoFilled = true
    events = [
      createWarningEvent(currentDay, 'Escalação incompleta — preenchida automaticamente'),
      ...events,
    ]
  }

  const playerClubId = currentClub.id
  const opponentClubId =
    nextMatch.homeClubId === playerClubId ? nextMatch.awayClubId : nextMatch.homeClubId

  const opponentSquad = getPlayersByClubId(opponentClubId)
  const opponentLineup = buildAutoLineup(opponentSquad, '4-3-3')

  const playerStrength = teamStrength(lineup, squad, selectedFormation, coach, staff)
  const opponentStrength = estimateClubTeamStrength(opponentClubId, '4-3-3')

  const homeLineup =
    nextMatch.homeClubId === playerClubId ? lineup : opponentLineup
  const awayLineup =
    nextMatch.awayClubId === playerClubId ? lineup : opponentLineup

  const homeSquad =
    nextMatch.homeClubId === playerClubId ? squad : opponentSquad
  const awaySquad =
    nextMatch.awayClubId === playerClubId ? squad : opponentSquad

  return {
    currentDay,
    nextMatch,
    events,
    autoFilled,
    coachLineup: lineup,
    playerClubId,
    opponentClubId,
    isCoachHome: nextMatch.homeClubId === playerClubId,
    homeClubId: nextMatch.homeClubId,
    awayClubId: nextMatch.awayClubId,
    homeSquad,
    awaySquad,
    homeLineup: [...homeLineup],
    awayLineup: [...awayLineup],
    baseHomeStrength:
      nextMatch.homeClubId === playerClubId ? playerStrength : opponentStrength,
    baseAwayStrength:
      nextMatch.awayClubId === playerClubId ? playerStrength : opponentStrength,
    seed: hashMatchSeed(currentDay, nextMatch.homeClubId, nextMatch.awayClubId),
    coach,
    squad,
    staff,
    selectedFormation,
  }
}

export function getActivePlayersFromLineup(
  lineup: (string | null)[],
  squad: Player[],
): Player[] {
  return getLineupPlayers(lineup, squad)
}

export function getBenchPlayers(lineup: (string | null)[], squad: Player[]): Player[] {
  const active = new Set(lineup.filter((id): id is string => id !== null))
  return squad.filter((player) => !active.has(player.id))
}

export function createMatchResultEvent(
  day: number,
  result: { homeClubId: string; awayClubId: string; homeGoals: number; awayGoals: number },
  autoFilled: boolean,
): CareerEvent {
  const homeName = getClubDisplayName(result.homeClubId)
  const awayName = getClubDisplayName(result.awayClubId)
  const prefix = autoFilled ? '[Escalação auto] ' : ''

  return {
    id: crypto.randomUUID(),
    type: 'match',
    day,
    description: `${prefix}Partida: ${homeName} ${result.homeGoals} x ${result.awayGoals} ${awayName}`,
  }
}
