/**
 * Ponte entre o modelo de jogador da UI (`src/types/player.types.ts`) e o
 * motor de simulação (`src/engine/`).
 *
 * A UI usa um subconjunto de atributos com nomes diferentes; o motor usa
 * os 25 atributos base padronizados (escala 1–100).
 */

import { clampAttribute, type PlayerAttributes as EngineAttributes } from '../attributes'
import type { SimPlayer } from '../effectiveAttribute'
import type { InjuryHistory, PositionRole } from '../types'
import type { Player, PlayerAttributes as UiAttributes, Position } from '../../types/player.types'

const POSITION_TO_ROLE: Record<Position, PositionRole> = {
  goalkeeper: 'goalkeeper',
  center_back: 'defender',
  right_back: 'fullback',
  left_back: 'fullback',
  defensive_midfielder: 'defensive_midfielder',
  central_midfielder: 'midfielder',
  attacking_midfielder: 'midfielder',
  right_winger: 'winger',
  left_winger: 'winger',
  striker: 'forward',
}

/**
 * Converte atributos da UI para o modelo do motor.
 * Atributos ausentes na UI recebem estimativa a partir do overall.
 */
export function uiAttributesToEngine(ui: UiAttributes, overall: number): EngineAttributes {
  const fallback = clampAttribute(overall)
  return {
    pace: ui.pace || fallback,
    acceleration: ui.acceleration || fallback,
    stamina: ui.stamina || fallback,
    strength: ui.strength || fallback,
    balance: clampAttribute(fallback * 0.95),
    agility: ui.agility || fallback,
    jumping: ui.jumping || fallback,
    passing: ui.passing || fallback,
    firstTouch: ui.firstTouch || fallback,
    dribbling: ui.dribbling || fallback,
    finishing: ui.finishing || fallback,
    tackling: ui.tackling || fallback,
    marking: ui.marking || fallback,
    crossing: clampAttribute(fallback * 0.9),
    technique: clampAttribute(fallback * 0.92),
    decisions: ui.decisionMaking || fallback,
    positioning: ui.positioning || fallback,
    offTheBall: clampAttribute(fallback * 0.88),
    vision: ui.vision || fallback,
    composure: ui.composure || fallback,
    anticipation: ui.interception || fallback,
    teamwork: clampAttribute(fallback * 0.9),
    workRate: clampAttribute(fallback * 0.93),
    concentration: ui.concentration || fallback,
    aggression: clampAttribute(fallback * 0.85),
  }
}

export interface ToSimPlayerOptions {
  energy?: number
  morale?: number
  injuryHistory?: InjuryHistory
}

export function playerToSimPlayer(player: Player, options: ToSimPlayerOptions = {}): SimPlayer {
  return {
    id: player.id,
    name: player.name,
    role: POSITION_TO_ROLE[player.position],
    attributes: uiAttributesToEngine(player.attributes, player.overall),
    state: {
      energy: options.energy ?? 85,
      morale: options.morale ?? 70,
    },
    injuryHistory: options.injuryHistory ?? 'none',
  }
}

export function playersToSimPlayers(players: Player[], options?: ToSimPlayerOptions): SimPlayer[] {
  return players.map((p) => playerToSimPlayer(p, options))
}
