/**
 * Modelos de domínio da simulação de partida (camadas Game State + Player State).
 * Regras puras de resolução ficam em `src/engine/`.
 */

import type { Mentality, PlayStyle, PositionRole } from '../engine/types'

/** Zona do campo onde a posse está concentrada. */
export type PitchZone = 'defensive' | 'midfield' | 'offensive'

/** Fase do fluxo de posse dentro de um tick. */
export type PossessionPhase =
  | 'build_up'
  | 'progression'
  | 'final_third'
  | 'set_piece'
  | 'transition'

/** Identificador de time na partida. */
export type MatchSide = 'home' | 'away'

/** Estado global da partida em simulação por ticks. */
export interface GameState {
  /** Identificador único da partida. */
  matchId: string
  /** Minuto de jogo (0–90+). */
  minute: number
  /** Contador de ticks dentro do minuto atual. */
  tickInMinute: number
  /** Ticks por minuto de jogo simulado. */
  ticksPerMinute: number
  /** Placar. */
  score: { home: number; away: number }
  /** Quem tem a posse. */
  possession: MatchSide
  /** Zona atual da posse. */
  zone: PitchZone
  /** Fase tática da posse. */
  phase: PossessionPhase
  /** Seed RNG determinística. */
  seed: number
  /** Contador global de ticks (para replay). */
  tick: number
  /** Eventos dinâmicos ativos (ex.: jogador expulso, chuva intensa). */
  activeEffects: ActiveMatchEffect[]
  /** Tática vigente de cada time (pode mudar em intervalo/substituição). */
  tactics: Record<MatchSide, LiveTeamTactics>
  /** Moral coletiva 0–100 por time. */
  collectiveMorale: Record<MatchSide, number>
}

export interface LiveTeamTactics {
  playStyle: PlayStyle
  mentality: Mentality
  formationId: string
}

export interface ActiveMatchEffect {
  id: string
  type: 'red_card' | 'injury' | 'weather' | 'momentum' | 'substitution'
  side?: MatchSide
  playerId?: string
  expiresTick?: number
  payload?: Record<string, unknown>
}

/** Estado dinâmico de um jogador durante a partida. */
export interface PlayerMatchStateRecord {
  playerId: string
  side: MatchSide
  role: PositionRole
  /** 0–100. Degrada por consumo; recupera no intervalo. */
  energy: number
  /** 0–100. Individual. */
  morale: number
  /** Forma recente 0–100 (últimos jogos). */
  form: number
  /** Cartões acumulados na partida. */
  yellowCards: number
  sentOff: boolean
  /** Em campo ou no banco. */
  onPitch: boolean
  /** Lesão ativa nesta partida. */
  injured: boolean
  /** Fadiga acumulada (0–100), distinta da energia momentânea. */
  fatigue: number
}

/** Evento registrado na sequência da simulação. */
export type SimulationEventType =
  | 'pass'
  | 'dribble'
  | 'shot'
  | 'tackle'
  | 'interception'
  | 'foul'
  | 'corner'
  | 'throw_in'
  | 'offside'
  | 'goal'
  | 'substitution'
  | 'injury'
  | 'possession_change'
  | 'phase_change'

export interface SimulationEvent {
  id: string
  type: SimulationEventType
  tick: number
  minute: number
  side: MatchSide
  playerId: string
  /** ID do jogador adversário envolvido, se houver. */
  opponentId?: string
  outcome: string
  zone: PitchZone
  impact: SimulationEventImpact
  metadata: Record<string, unknown>
}

export interface SimulationEventImpact {
  energyDelta?: number
  moraleDelta?: number
  possessionChange?: MatchSide
  zoneChange?: PitchZone
  scoreDelta?: { home: number; away: number }
}

/** Snapshot para replay / persistência em eventos críticos. */
export interface MatchSnapshot {
  tick: number
  gameState: GameState
  playerStates: PlayerMatchStateRecord[]
  reason: 'goal' | 'red_card' | 'halftime' | 'substitution' | 'injury'
}

/** Métricas agregadas derivadas (não fazem parte do motor). */
export interface MatchDerivedStats {
  possessionPercent: { home: number; away: number }
  shots: { home: number; away: number }
  shotsOnTarget: { home: number; away: number }
  passes: { home: number; away: number }
  passAccuracy: { home: number; away: number }
  fouls: { home: number; away: number }
  corners: { home: number; away: number }
  xG: { home: number; away: number }
}
