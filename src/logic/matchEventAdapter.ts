import { getClubDisplayName } from './opponentTeam'
import type { SimulationEvent } from '../domain/simulation.types'
import type { MatchEvent, MatchResult } from '../types'

export interface PlayerNameLookup {
  get(id: string): string | undefined
}

export function buildPlayerNameLookup(players: { id: string; name: string }[]): PlayerNameLookup {
  const map = new Map(players.map((p) => [p.id, p.name]))
  return { get: (id) => map.get(id) }
}

export function simulationEventsToMatchEvents(
  events: SimulationEvent[],
  homeClubId: string,
  awayClubId: string,
  names: PlayerNameLookup,
): MatchEvent[] {
  const result: MatchEvent[] = []

  for (const event of events) {
    const clubId = event.side === 'home' ? homeClubId : awayClubId
    const playerName = names.get(event.playerId) ?? 'Jogador'
    const clubName = getClubDisplayName(clubId)

    if (event.type === 'goal') {
      result.push({
        minute: event.minute,
        type: 'goal',
        description: `${event.minute}' — Gol de ${playerName} (${clubName})`,
        scorerPlayerId: event.playerId,
        scorerClubId: clubId,
      })
      continue
    }

    if (event.type === 'shot' && event.outcome === 'saved') {
      result.push({
        minute: event.minute,
        type: 'chance',
        description: `${event.minute}' — ${playerName} finaliza; goleiro defende (${clubName})`,
      })
      continue
    }

    if (event.type === 'shot' && event.outcome === 'blocked') {
      result.push({
        minute: event.minute,
        type: 'chance',
        description: `${event.minute}' — Finalização de ${playerName} bloqueada (${clubName})`,
      })
    }
  }

  return sortEvents(result)
}

export function mergeMatchResult(
  homeClubId: string,
  awayClubId: string,
  preserved: MatchEvent[],
  newEvents: MatchEvent[],
): MatchResult {
  const events = sortEvents([...preserved, ...newEvents])
  return {
    homeClubId,
    awayClubId,
    homeGoals: countGoals(events, homeClubId),
    awayGoals: countGoals(events, awayClubId),
    events,
  }
}

function countGoals(events: MatchEvent[], clubId: string): number {
  return events.filter((e) => e.type === 'goal' && e.scorerClubId === clubId).length
}

function sortEvents(events: MatchEvent[]): MatchEvent[] {
  return [...events].sort((a, b) => a.minute - b.minute || a.description.localeCompare(b.description))
}
