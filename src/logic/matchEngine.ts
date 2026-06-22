/**
 * Motor de partida — ponte para o motor profundo (`src/engine/`).
 *
 * Mantém a API pública usada por matchStore e matchFlow:
 * simulateMatch, recalculateMatchFromMinute, deriveScoreFromEvents, etc.
 */
import { playersToSimPlayers } from '../engine/adapters/playerAdapter'
import { defaultLiveTactics, matchTacticsToEngine } from '../engine/adapters/tacticsAdapter'
import { runDeepMatchSimulation } from '../engine/simulation/eventEngine'
import type { MatchEvent, MatchResult, MatchTactics, Player } from '../types'
import {
  buildPlayerNameLookup,
  mergeMatchResult,
  simulationEventsToMatchEvents,
} from './matchEventAdapter'

export interface SimulateMatchParams {
  homeClubId: string
  awayClubId: string
  homeStrength: number
  awayStrength: number
  homePlayers: Player[]
  awayPlayers: Player[]
  seed: number
  homeTactics?: MatchTactics
  awayTactics?: MatchTactics
}

export interface RecalculateFromMinuteParams {
  preservedEvents: MatchEvent[]
  fromMinute: number
  homeClubId: string
  awayClubId: string
  homeStrength: number
  awayStrength: number
  homePlayers: Player[]
  awayPlayers: Player[]
  seed: number
  homeTactics?: MatchTactics
  awayTactics?: MatchTactics
}

export function simulateMatch(params: SimulateMatchParams): MatchResult {
  return recalculateMatchFromMinute({
    preservedEvents: [],
    fromMinute: 1,
    ...params,
  })
}

/**
 * Recalcula a partida a partir do minuto M até o 90'.
 * Eventos com minuto < M são preservados; o trecho restante usa o motor profundo.
 */
export function recalculateMatchFromMinute(params: RecalculateFromMinuteParams): MatchResult {
  const preserved = params.preservedEvents.filter((event) => event.minute < params.fromMinute)

  const homeLineupIds = new Set(params.homePlayers.map((p) => p.id))
  const awayLineupIds = new Set(params.awayPlayers.map((p) => p.id))

  const homeTactics = params.homeTactics
    ? matchTacticsToEngine(params.homeTactics)
    : defaultLiveTactics()
  const awayTactics = params.awayTactics
    ? matchTacticsToEngine(params.awayTactics)
    : defaultLiveTactics()

  const rng = seededRng(params.seed)

  const initialScore = {
    home: countGoals(preserved, params.homeClubId),
    away: countGoals(preserved, params.awayClubId),
  }

  const simulation = runDeepMatchSimulation(
    {
      matchId: `${params.homeClubId}_vs_${params.awayClubId}`,
      homeClubId: params.homeClubId,
      awayClubId: params.awayClubId,
      seed: params.seed,
    },
    {
      fromMinute: params.fromMinute,
      homePlayers: playersToSimPlayers(params.homePlayers),
      awayPlayers: playersToSimPlayers(params.awayPlayers),
      homeLineupIds,
      awayLineupIds,
      homeTactics,
      awayTactics,
      rng,
      initialScore,
    },
  )

  const names = buildPlayerNameLookup([...params.homePlayers, ...params.awayPlayers])
  const newEvents = simulationEventsToMatchEvents(
    simulation.events,
    params.homeClubId,
    params.awayClubId,
    names,
  )

  return mergeMatchResult(params.homeClubId, params.awayClubId, preserved, newEvents)
}

export function deriveScoreFromEvents(
  events: MatchEvent[],
  homeClubId: string,
  awayClubId: string,
): { home: number; away: number } {
  return {
    home: countGoals(events, homeClubId),
    away: countGoals(events, awayClubId),
  }
}

export function revealEventsUpToMinute(events: MatchEvent[], minute: number): MatchEvent[] {
  return events.filter((event) => event.minute <= minute)
}

export function hashRecalcSeed(baseSeed: number, fromMinute: number, recalcVersion: number): number {
  return (baseSeed + fromMinute * 7919 + recalcVersion * 104729) >>> 0
}

function countGoals(events: MatchEvent[], clubId: string): number {
  return events.filter((event) => event.type === 'goal' && event.scorerClubId === clubId).length
}

function seededRng(seed: number): () => number {
  let state = seed >>> 0
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0
    return state / 0x1_0000_0000
  }
}

// Mantidos para compatibilidade com testes / referência de balanceamento
export { expectedGoals } from './matchEngine.legacy'
