import type {
  GameState,
  LiveTeamTactics,
  PlayerMatchStateRecord,
  SimulationEvent,
} from '../../domain/simulation.types'
import type { SimPlayer } from '../effectiveAttribute'
import { resolvePass } from '../actions/pass'
import { liveTacticsToTeamTactics } from '../adapters/tacticsAdapter'
import {
  BASE_SHOT_ATTEMPT_RATE,
  BLOCK_ATTEMPT_RATE,
  MIN_ACTIONS_BEFORE_SHOT,
  MIN_THREAT_FOR_SHOT,
  POSSESSIONS_PER_TEAM,
  STYLE_CHANCE_MOD,
} from '../balance/constants'
import { calculateXG, classifyChanceType } from '../balance/xg'
import { computeEffectiveAttribute } from '../effectiveAttribute'
import type { MatchContext, PassType, PlayStyle } from '../types'
import { createInitialGameState, opposingSide, scoreState, type CreateGameStateInput } from './gameState'
import { resolvePossessionTransition, threatGain } from './possession'

export interface DeepMatchSimulationConfig {
  fromMinute: number
  homePlayers: SimPlayer[]
  awayPlayers: SimPlayer[]
  homeLineupIds: ReadonlySet<string>
  awayLineupIds: ReadonlySet<string>
  homeTactics: LiveTeamTactics
  awayTactics: LiveTeamTactics
  rng: () => number
  maxMinute?: number
  initialScore?: { home: number; away: number }
}

export interface DeepMatchSimulationResult {
  finalState: GameState
  events: SimulationEvent[]
  playerStates: PlayerMatchStateRecord[]
  stats: SimulationStats
}

export interface SimulationStats {
  homePasses: number
  awayPasses: number
  homePassesCompleted: number
  awayPassesCompleted: number
  homeShots: number
  awayShots: number
  homeShotsOnTarget: number
  awayShotsOnTarget: number
  homeXG: number
  awayXG: number
  homePossessions: number
  awayPossessions: number
  homeThirdEntries: number
  awayThirdEntries: number
}

interface PossessionState {
  zone: 'defensive' | 'midfield' | 'offensive'
  threat: number
  actions: number
  enteredFinalThird: boolean
}

let eventCounter = 0

function nextEventId(): string {
  eventCounter += 1
  return `evt_${eventCounter}`
}

/**
 * Motor balanceado por SEQUÊNCIAS DE POSSE (não por tick com chute a cada 28%).
 * Alvo: ~200 posses, ~25 chutes, ~2,8 gols.
 */
export function runDeepMatchSimulation(
  input: CreateGameStateInput,
  config: DeepMatchSimulationConfig,
): DeepMatchSimulationResult {
  eventCounter = 0
  let state = createInitialGameState({
    ...input,
    homeTactics: config.homeTactics,
    awayTactics: config.awayTactics,
  })

  if (config.initialScore) {
    state = { ...state, score: config.initialScore }
  }

  const maxMinute = config.maxMinute ?? 90
  const startMinute = Math.max(1, config.fromMinute)
  const events: SimulationEvent[] = []
  const stats = emptyStats()

  const playerStates = buildInitialPlayerStates(
    config.homePlayers,
    config.awayPlayers,
    config.homeLineupIds,
    config.awayLineupIds,
  )

  const totalPossessions = POSSESSIONS_PER_TEAM * 2
  const possessionsToRun = Math.round(totalPossessions * ((maxMinute - startMinute + 1) / 90))

  for (let i = 0; i < possessionsToRun; i += 1) {
    const minute = Math.min(maxMinute, startMinute + Math.floor((i / possessionsToRun) * (maxMinute - startMinute + 1)))
    state = { ...state, minute }

    const side: 'home' | 'away' = i % 2 === 0 ? 'home' : 'away'
    const step = runSinglePossession(state, side, minute, playerStates, config, stats)
    state = step.state
    events.push(...step.events)
    if (side === 'home') stats.homePossessions += 1
    else stats.awayPossessions += 1
  }

  return { finalState: state, events, playerStates, stats }
}

function runSinglePossession(
  state: GameState,
  side: 'home' | 'away',
  minute: number,
  playerStates: PlayerMatchStateRecord[],
  config: DeepMatchSimulationConfig,
  stats: SimulationStats,
): { state: GameState; events: SimulationEvent[] } {
  const events: SimulationEvent[] = []
  const lineupIds = side === 'home' ? config.homeLineupIds : config.awayLineupIds
  const oppLineupIds = side === 'home' ? config.awayLineupIds : config.homeLineupIds
  const teamPlayers = (side === 'home' ? config.homePlayers : config.awayPlayers).filter((p) =>
    lineupIds.has(p.id),
  )
  const oppPlayers = (side === 'home' ? config.awayPlayers : config.homePlayers).filter((p) =>
    oppLineupIds.has(p.id),
  )

  const liveTactics = side === 'home' ? config.homeTactics : config.awayTactics
  const oppLiveTactics = side === 'home' ? config.awayTactics : config.homeTactics
  const tactics = liveTacticsToTeamTactics(liveTactics)
  const defTactics = liveTacticsToTeamTactics(oppLiveTactics)
  const styleMod = STYLE_CHANCE_MOD[liveTactics.playStyle as PlayStyle] ?? STYLE_CHANCE_MOD.vertical_possession

  const possession: PossessionState = {
    zone: config.rng() < 0.35 ? 'defensive' : 'midfield',
    threat: 18 + config.rng() * 12,
    actions: 0,
    enteredFinalThird: false,
  }

  let nextState = { ...state, possession: side, zone: possession.zone }

  const maxActions = 6 + Math.floor(config.rng() * 9)

  while (possession.actions < maxActions) {
    const attacker = pickPlayer(teamPlayers, playerStates, side, config.rng)
    const defender = pickPlayer(oppPlayers, playerStates, opposingSide(side), config.rng)
    if (!attacker || !defender) break

    const context = buildContext(nextState, side, minute)
    const passType = pickPassType(possession.zone, config.rng)

    const passResult = resolvePass({
      passer: attacker,
      defender,
      receiver: pickReceiver(teamPlayers, attacker.id),
      passerTactics: tactics,
      defenderTactics: defTactics,
      passerContext: context,
      defenderContext: { ...context, venue: side === 'home' ? 'away' : 'home' },
      passType,
      underPressure: possession.zone === 'offensive',
      passerCollectiveMorale: nextState.collectiveMorale[side],
      rng: config.rng,
    })

    possession.actions += 1
    if (side === 'home') {
      stats.homePasses += 1
      if (passResult.outcome === 'perfect') stats.homePassesCompleted += 1
    } else {
      stats.awayPasses += 1
      if (passResult.outcome === 'perfect') stats.awayPassesCompleted += 1
    }

    if (passResult.outcome === 'intercepted') break

    possession.threat += threatGain(possession.zone, passResult.passValue) * styleMod.xg

    const transition = resolvePossessionTransition({
      currentZone: possession.zone,
      actionQuality: passResult.passValue,
      defensivePressure: passResult.pressureValue,
      tacticalTurnoverMod: styleMod.turnover,
      rng: config.rng,
    })

    if (transition.transition === 'lose_possession') break

    if (transition.transition === 'advance_zone') {
      if (possession.zone === 'midfield' && transition.nextZone === 'offensive') {
        possession.enteredFinalThird = true
        possession.threat += 10
        if (side === 'home') stats.homeThirdEntries += 1
        else stats.awayThirdEntries += 1
      }
      possession.zone = transition.nextZone
      nextState = { ...nextState, zone: possession.zone }
    }

    const inShootingRange =
      possession.zone === 'offensive' || (possession.zone === 'midfield' && possession.threat >= 58)

    const shotEligible =
      inShootingRange &&
      possession.actions >= MIN_ACTIONS_BEFORE_SHOT &&
      possession.threat >= MIN_THREAT_FOR_SHOT

    if (shotEligible) {
      const shotRate = BASE_SHOT_ATTEMPT_RATE * styleMod.shots + (possession.threat - MIN_THREAT_FOR_SHOT) * 0.003
      if (config.rng() < shotRate) {
        const shotEvent = resolveShotSequence(
          nextState,
          side,
          minute,
          attacker,
          defender,
          oppPlayers,
          playerStates,
          tactics,
          defTactics,
          context,
          possession.threat,
          passResult.pressureValue,
          config,
          stats,
        )
        events.push(shotEvent.event)
        nextState = shotEvent.state
        break
      }
    }
  }

  return { state: nextState, events }
}

function resolveShotSequence(
  state: GameState,
  side: 'home' | 'away',
  minute: number,
  shooter: SimPlayer,
  blocker: SimPlayer,
  oppPlayers: SimPlayer[],
  playerStates: PlayerMatchStateRecord[],
  shooterTactics: ReturnType<typeof liveTacticsToTeamTactics>,
  defTactics: ReturnType<typeof liveTacticsToTeamTactics>,
  context: MatchContext,
  threatLevel: number,
  defensivePressure: number,
  config: DeepMatchSimulationConfig,
  stats: SimulationStats,
): { state: GameState; event: SimulationEvent } {
  if (side === 'home') stats.homeShots += 1
  else stats.awayShots += 1

  if (config.rng() < BLOCK_ATTEMPT_RATE) {
    const blockVal = computeEffectiveAttribute('tackling', blocker, defTactics, context, { defensive: true })
    const shotVal = computeEffectiveAttribute('finishing', shooter, shooterTactics, context, { offensive: true })
    if (blockVal > shotVal * 0.9) {
      return {
        state,
        event: {
          id: nextEventId(),
          type: 'shot',
          tick: state.tick,
          minute,
          side,
          playerId: shooter.id,
          outcome: 'blocked',
          zone: 'offensive',
          impact: {},
          metadata: {},
        },
      }
    }
  }

  const gk = oppPlayers.find((p) => p.role === 'goalkeeper')
  if (!gk) {
    return { state, event: buildGoalEvent(state, side, minute, shooter.id) }
  }

  const shooterState = playerStates.find((s) => s.playerId === shooter.id)
  const chanceType = classifyChanceType(threatLevel, config.rng)
  const xgResult = calculateXG({
    type: chanceType,
    shooter,
    goalkeeper: gk,
    shooterTactics,
    defenderTactics: defTactics,
    shooterContext: context,
    defenderContext: { ...context, venue: side === 'home' ? 'away' : 'home' },
    threatLevel,
    defensivePressure,
    energy: shooterState?.energy ?? 80,
  })

  if (side === 'home') stats.homeXG += xgResult.xG
  else stats.awayXG += xgResult.xG

  const isOnTarget = config.rng() < 0.42 + (xgResult.shotQuality / 100) * 0.12
  if (isOnTarget) {
    if (side === 'home') stats.homeShotsOnTarget += 1
    else stats.awayShotsOnTarget += 1
  }

  const isGoal = config.rng() < xgResult.goalProbability

  if (isGoal) {
    const score = { ...state.score }
    score[side] += 1
    return {
      state: { ...state, score, zone: 'midfield', possession: opposingSide(side) },
      event: {
        id: nextEventId(),
        type: 'goal',
        tick: state.tick,
        minute,
        side,
        playerId: shooter.id,
        outcome: 'goal',
        zone: 'offensive',
        impact: { scoreDelta: { home: side === 'home' ? 1 : 0, away: side === 'away' ? 1 : 0 } },
        metadata: { xG: xgResult.xG, chanceType },
      },
    }
  }

  return {
    state: { ...state, possession: opposingSide(side), zone: 'defensive' },
    event: {
      id: nextEventId(),
      type: 'shot',
      tick: state.tick,
      minute,
      side,
      playerId: shooter.id,
      outcome: isOnTarget ? 'saved' : 'wide',
      zone: 'offensive',
      impact: {},
      metadata: { xG: xgResult.xG, chanceType },
    },
  }
}

function buildGoalEvent(
  state: GameState,
  side: 'home' | 'away',
  minute: number,
  playerId: string,
): SimulationEvent {
  return {
    id: nextEventId(),
    type: 'goal',
    tick: state.tick,
    minute,
    side,
    playerId,
    outcome: 'goal',
    zone: 'offensive',
    impact: { scoreDelta: { home: side === 'home' ? 1 : 0, away: side === 'away' ? 1 : 0 } },
    metadata: {},
  }
}

function emptyStats(): SimulationStats {
  return {
    homePasses: 0,
    awayPasses: 0,
    homePassesCompleted: 0,
    awayPassesCompleted: 0,
    homeShots: 0,
    awayShots: 0,
    homeShotsOnTarget: 0,
    awayShotsOnTarget: 0,
    homeXG: 0,
    awayXG: 0,
    homePossessions: 0,
    awayPossessions: 0,
    homeThirdEntries: 0,
    awayThirdEntries: 0,
  }
}

function buildInitialPlayerStates(
  home: SimPlayer[],
  away: SimPlayer[],
  homeLineupIds: ReadonlySet<string>,
  awayLineupIds: ReadonlySet<string>,
): PlayerMatchStateRecord[] {
  const mapSide = (players: SimPlayer[], side: 'home' | 'away', ids: ReadonlySet<string>) =>
    players.map((p) => ({
      playerId: p.id,
      side,
      role: p.role,
      energy: p.state.energy,
      morale: p.state.morale,
      form: 70,
      yellowCards: 0,
      sentOff: false,
      onPitch: ids.has(p.id),
      injured: false,
      fatigue: 0,
    }))
  return [...mapSide(home, 'home', homeLineupIds), ...mapSide(away, 'away', awayLineupIds)]
}

function pickPlayer(
  team: SimPlayer[],
  states: PlayerMatchStateRecord[],
  side: 'home' | 'away',
  rng: () => number,
): SimPlayer | undefined {
  const onPitch = team.filter((p) => {
    const st = states.find((s) => s.playerId === p.id && s.side === side)
    return st?.onPitch && !st.sentOff && p.role !== 'goalkeeper'
  })
  if (onPitch.length === 0) return undefined
  return onPitch[Math.floor(rng() * onPitch.length)]
}

function pickReceiver(team: SimPlayer[], passerId: string): SimPlayer | undefined {
  return team.find((p) => p.id !== passerId && (p.role === 'forward' || p.role === 'winger'))
}

function pickPassType(zone: 'defensive' | 'midfield' | 'offensive', rng: () => number): PassType {
  if (zone === 'defensive' && rng() < 0.35) return 'long'
  if (zone === 'midfield' && rng() < 0.4) return 'vertical'
  if (zone === 'offensive' && rng() < 0.2) return 'cross'
  return 'short'
}

function buildContext(state: GameState, side: 'home' | 'away', minute: number): MatchContext {
  return {
    pressure: minute > 80 ? 'decisive' : 'normal',
    score: scoreState(state, side),
    minute,
    opponentQuality: 'equivalent',
    venue: side === 'home' ? 'home' : 'away',
    weather: 'clear',
    poorPitch: false,
  }
}

export { runDeepMatchSimulation as simulateDeepMatch }
