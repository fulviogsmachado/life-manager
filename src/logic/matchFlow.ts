import {
  createFollowingNextMatch,
  createInitialNextMatch,
  createMatchScheduleEvent,
  type NextMatch,
} from '../data/schedule'
import { getPlayersByClubId } from '../data/sampleData'
import { buildAutoLineup, getLineupPlayers, isLineupFilled } from './lineup'
import { simulateMatch } from './matchEngine'
import { estimateClubTeamStrength, getClubDisplayName } from './opponentTeam'
import { hashMatchSeed } from './rng'
import { teamStrength } from './teamStrength'
import type { ScheduledEvent } from '../types'
import type { CareerEvent, Club, Coach, MatchResult, Player, StaffMember } from '../types'
import type { FormationId } from '../data/formations'

export interface MatchStrengthSummary {
  home: number
  away: number
}

export interface PlayMatchInput {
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

export interface PlayMatchResult {
  lineup: (string | null)[]
  coach: Coach
  events: CareerEvent[]
  lastMatchResult: MatchResult
  lastMatchStrengths: MatchStrengthSummary
  nextMatch: NextMatch
  scheduledEvents: ScheduledEvent[]
  showMatchResult: true
}

function createWarningEvent(day: number, description: string): CareerEvent {
  return {
    id: crypto.randomUUID(),
    type: 'board_meeting',
    day,
    description,
  }
}

function createMatchResultEvent(day: number, result: MatchResult, autoFilled: boolean): CareerEvent {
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

function buildScheduledEventsForMatch(nextMatch: NextMatch): ScheduledEvent[] {
  return [
    {
      day: nextMatch.day,
      event: createMatchScheduleEvent(nextMatch),
    },
  ]
}

export function scheduleInitialMatch(currentDay: number, playerClubId: string): {
  nextMatch: NextMatch
  scheduledEvents: ScheduledEvent[]
} {
  const nextMatch = createInitialNextMatch(currentDay, playerClubId)

  return {
    nextMatch,
    scheduledEvents: buildScheduledEventsForMatch(nextMatch),
  }
}

export function playScheduledMatch(input: PlayMatchInput): PlayMatchResult {
  const { currentDay, currentClub, coach, squad, staff, selectedFormation, nextMatch } = input
  let lineup = input.lineup
  let events = input.events
  let autoFilled = false

  if (!isLineupFilled(lineup)) {
    lineup = buildAutoLineup(squad, selectedFormation)
    autoFilled = true
    events = [
      createWarningEvent(
        currentDay,
        'Escalação incompleta — preenchida automaticamente',
      ),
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

  const homeStrength =
    nextMatch.homeClubId === playerClubId ? playerStrength : opponentStrength
  const awayStrength =
    nextMatch.awayClubId === playerClubId ? playerStrength : opponentStrength

  const homePlayers =
    nextMatch.homeClubId === playerClubId
      ? getLineupPlayers(lineup, squad)
      : getLineupPlayers(opponentLineup, opponentSquad)
  const awayPlayers =
    nextMatch.awayClubId === playerClubId
      ? getLineupPlayers(lineup, squad)
      : getLineupPlayers(opponentLineup, opponentSquad)

  const seed = hashMatchSeed(currentDay, nextMatch.homeClubId, nextMatch.awayClubId)
  const lastMatchResult = simulateMatch({
    homeClubId: nextMatch.homeClubId,
    awayClubId: nextMatch.awayClubId,
    homeStrength,
    awayStrength,
    homePlayers,
    awayPlayers,
    seed,
  })

  const matchEvent = createMatchResultEvent(currentDay, lastMatchResult, autoFilled)
  events = [matchEvent, ...events]

  const nextScheduledMatch = createFollowingNextMatch(currentDay, playerClubId, nextMatch)

  return {
    lineup,
    coach: {
      ...coach,
      careerHistory: [...coach.careerHistory, matchEvent],
    },
    events,
    lastMatchResult,
    lastMatchStrengths: { home: homeStrength, away: awayStrength },
    nextMatch: nextScheduledMatch,
    scheduledEvents: buildScheduledEventsForMatch(nextScheduledMatch),
    showMatchResult: true,
  }
}

export function stripMatchScheduledEvents(scheduledEvents: ScheduledEvent[]): ScheduledEvent[] {
  return scheduledEvents.filter((entry) => entry.event.type !== 'match')
}
