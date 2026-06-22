import { playersToSimPlayers } from '../../../../src/engine/adapters/playerAdapter'
import { defaultLiveTactics, matchTacticsToEngine } from '../../../../src/engine/adapters/tacticsAdapter'
import { runDeepMatchSimulation } from '../../../../src/engine/simulation/eventEngine'
import type { LiveTeamTactics } from '../../../../src/domain/simulation.types'
import type { Player } from '../../entities'

/** Subconjunto de táticas da UI — evita importar todo src/types. */
export interface BackendMatchTactics {
  formation: string
  playStyle: 'possession' | 'counter' | 'direct' | 'balanced'
  markingStyle: 'zonal' | 'man' | 'mixed'
  defensiveLine: 'low' | 'medium' | 'high'
  mentality: 'very_defensive' | 'defensive' | 'balanced' | 'offensive' | 'very_offensive'
  sectorInstructions: Array<{ sector: 'attack' | 'midfield' | 'defense'; instruction: string }>
}

export interface BackendMatchRequest {
  matchId: string
  homeClubId: string
  awayClubId: string
  homePlayers: Player[]
  awayPlayers: Player[]
  homeLineupIds: string[]
  awayLineupIds: string[]
  seed: number
  homeTactics?: BackendMatchTactics
  awayTactics?: BackendMatchTactics
  fromMinute?: number
  initialScore?: { home: number; away: number }
}

export interface BackendMatchResult {
  homeGoals: number
  awayGoals: number
  events: Array<{
    minute: number
    type: string
    playerId: string
    outcome: string
    side: 'home' | 'away'
    metadata?: Record<string, unknown>
  }>
  stats: {
    homeShots: number
    awayShots: number
    homeXG: number
    awayXG: number
    homePasses: number
    awayPasses: number
    homePossessions: number
    awayPossessions: number
  }
}

function seededRng(seed: number): () => number {
  let state = seed >>> 0
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0
    return state / 0x1_0000_0000
  }
}

function toUiPlayer(p: Player) {
  return {
    id: p.id,
    name: p.name,
    position: p.position,
    overall: p.overall,
    clubId: p.clubId,
    age: p.age,
    attributes: {
      finishing: p.attributes.finishing,
      passing: p.attributes.passing,
      dribbling: p.attributes.dribbling,
      firstTouch: p.attributes.firstTouch,
      heading: p.attributes.jumping,
      marking: p.attributes.marking,
      tackling: p.attributes.tackling,
      interception: p.attributes.anticipation,
      positioning: p.attributes.positioning,
      vision: p.attributes.vision,
      decisionMaking: p.attributes.decisions,
      concentration: p.attributes.concentration,
      composure: p.attributes.composure,
      leadership: 10,
      pace: p.attributes.pace,
      acceleration: p.attributes.acceleration,
      agility: p.attributes.agility,
      stamina: p.attributes.stamina,
      strength: p.attributes.strength,
      jumping: p.attributes.jumping,
      reflexes: p.attributes.anticipation,
      goalkeeperDefending: p.attributes.positioning,
      rushingOut: p.attributes.anticipation,
      footwork: p.attributes.agility,
    },
  }
}

export function simulateBackendMatch(request: BackendMatchRequest): BackendMatchResult {
  const homeUi = request.homePlayers.map(toUiPlayer)
  const awayUi = request.awayPlayers.map(toUiPlayer)
  const homeSim = playersToSimPlayers(homeUi)
  const awaySim = playersToSimPlayers(awayUi)

  const homeTactics: LiveTeamTactics = request.homeTactics
    ? matchTacticsToEngine(request.homeTactics as Parameters<typeof matchTacticsToEngine>[0])
    : defaultLiveTactics('4-3-3')
  const awayTactics: LiveTeamTactics = request.awayTactics
    ? matchTacticsToEngine(request.awayTactics as Parameters<typeof matchTacticsToEngine>[0])
    : defaultLiveTactics('4-4-2')

  const result = runDeepMatchSimulation(
    {
      matchId: request.matchId,
      homeClubId: request.homeClubId,
      awayClubId: request.awayClubId,
      seed: request.seed,
    },
    {
      fromMinute: request.fromMinute ?? 1,
      homePlayers: homeSim,
      awayPlayers: awaySim,
      homeLineupIds: new Set(request.homeLineupIds),
      awayLineupIds: new Set(request.awayLineupIds),
      homeTactics,
      awayTactics,
      rng: seededRng(request.seed),
      initialScore: request.initialScore,
    },
  )

  return {
    homeGoals: result.finalState.score.home,
    awayGoals: result.finalState.score.away,
    events: result.events.map((e) => ({
      minute: e.minute,
      type: e.type,
      playerId: e.playerId,
      outcome: e.outcome,
      side: e.side,
      metadata: e.metadata,
    })),
    stats: {
      homeShots: result.stats.homeShots,
      awayShots: result.stats.awayShots,
      homeXG: result.stats.homeXG,
      awayXG: result.stats.awayXG,
      homePasses: result.stats.homePasses,
      awayPasses: result.stats.awayPasses,
      homePossessions: result.stats.homePossessions,
      awayPossessions: result.stats.awayPossessions,
    },
  }
}
