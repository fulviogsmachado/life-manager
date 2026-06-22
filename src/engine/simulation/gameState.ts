import type { GameState, LiveTeamTactics, MatchSide, PitchZone, PossessionPhase } from '../../domain/simulation.types'
import type { Mentality, PlayStyle } from '../types'

const DEFAULT_TICKS_PER_MINUTE = 6

export interface CreateGameStateInput {
  matchId: string
  homeClubId: string
  awayClubId: string
  seed: number
  homeTactics?: Partial<LiveTeamTactics>
  awayTactics?: Partial<LiveTeamTactics>
}

const DEFAULT_TACTICS = (formationId: string): LiveTeamTactics => ({
  playStyle: 'vertical_possession',
  mentality: 'balanced',
  formationId,
})

export function createInitialGameState(input: CreateGameStateInput): GameState {
  return {
    matchId: input.matchId,
    minute: 0,
    tickInMinute: 0,
    ticksPerMinute: DEFAULT_TICKS_PER_MINUTE,
    score: { home: 0, away: 0 },
    possession: 'home',
    zone: 'midfield',
    phase: 'build_up',
    seed: input.seed,
    tick: 0,
    activeEffects: [],
    tactics: {
      home: { ...DEFAULT_TACTICS('4-3-3'), ...input.homeTactics },
      away: { ...DEFAULT_TACTICS('4-4-2'), ...input.awayTactics },
    },
    collectiveMorale: { home: 70, away: 70 },
  }
}

/** Avança um tick e atualiza minuto/tickInMinute. */
export function advanceTick(state: GameState): GameState {
  const nextTickInMinute = state.tickInMinute + 1
  const rolledMinute = nextTickInMinute >= state.ticksPerMinute
  return {
    ...state,
    tick: state.tick + 1,
    tickInMinute: rolledMinute ? 0 : nextTickInMinute,
    minute: rolledMinute ? state.minute + 1 : state.minute,
  }
}

export function setPossession(state: GameState, side: MatchSide, zone?: PitchZone): GameState {
  return {
    ...state,
    possession: side,
    zone: zone ?? state.zone,
    phase: zoneToPhase(zone ?? state.zone),
  }
}

export function setPhase(state: GameState, phase: PossessionPhase): GameState {
  return { ...state, phase }
}

export function applyGoal(state: GameState, side: MatchSide): GameState {
  const score = { ...state.score }
  score[side] += 1
  return { ...state, score }
}

export function updateTactics(
  state: GameState,
  side: MatchSide,
  patch: Partial<{ playStyle: PlayStyle; mentality: Mentality; formationId: string }>,
): GameState {
  return {
    ...state,
    tactics: {
      ...state.tactics,
      [side]: { ...state.tactics[side], ...patch },
    },
  }
}

function zoneToPhase(zone: PitchZone): PossessionPhase {
  switch (zone) {
    case 'defensive':
      return 'build_up'
    case 'midfield':
      return 'progression'
    case 'offensive':
      return 'final_third'
    default:
      return 'build_up'
  }
}

export function opposingSide(side: MatchSide): MatchSide {
  return side === 'home' ? 'away' : 'home'
}

export function scoreState(state: GameState, forSide: MatchSide): 'winning' | 'draw' | 'losing' {
  const own = state.score[forSide]
  const opp = state.score[opposingSide(forSide)]
  if (own > opp) return 'winning'
  if (own < opp) return 'losing'
  return 'draw'
}
