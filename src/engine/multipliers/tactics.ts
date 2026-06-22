import type { AttributeKey, PlayerAttributes } from '../attributes'
import type { PlayStyle, PositionRole } from '../types'

/**
 * Multiplicador_Tatica (seção 4.2).
 *
 * Regras centrais:
 *  - Bônus condicional: só ativa se o jogador já é compatível com o papel
 *    (atributo-chave ≥ limiar). Caso contrário, o bônus é retido.
 *  - Penalidade dupla por incompatibilidade: penalidade direta no atributo +
 *    penalidade de eficiência da ação (ver `tacticsActionEfficiency`).
 *  - Limites: sinergia (bônus) nunca > +20%; penalidades até -15% a -20%.
 */

const COMPATIBILITY_THRESHOLD = 60 // limiar mínimo (tunável) para ativar bônus
const MAX_SYNERGY = 0.2
const MIN_PENALTY = -0.2

type Delta = Partial<Record<AttributeKey, number>>

interface RoleProfile {
  /** Atributos-chave que definem compatibilidade com o papel neste estilo. */
  key: AttributeKey[]
  /** Bônus de sinergia (gated por compatibilidade). */
  bonus: Delta
  /** Penalidades/trade-offs do estilo (sempre aplicam). */
  penalty: Delta
}

type StyleTable = Partial<Record<PositionRole, RoleProfile>>

const TACTICS: Record<PlayStyle, StyleTable> = {
  tiki_taka: {
    goalkeeper: {
      key: ['passing', 'composure'],
      bonus: { passing: 0.15, composure: 0.12, firstTouch: 0.15, decisions: 0.1, technique: 0.1 },
      penalty: { concentration: -0.1 },
    },
    defender: {
      key: ['passing', 'composure'],
      bonus: { passing: 0.15, composure: 0.12, firstTouch: 0.15, decisions: 0.1, technique: 0.1 },
      penalty: { concentration: -0.1 },
    },
    midfielder: {
      key: ['vision', 'passing'],
      bonus: { vision: 0.2, passing: 0.18, decisions: 0.15, anticipation: 0.12, firstTouch: 0.1 },
      penalty: { acceleration: -0.05 },
    },
    defensive_midfielder: {
      key: ['vision', 'passing'],
      bonus: { vision: 0.2, passing: 0.18, decisions: 0.15, anticipation: 0.12, firstTouch: 0.1 },
      penalty: { acceleration: -0.05 },
    },
    winger: {
      key: ['firstTouch', 'dribbling'],
      bonus: { firstTouch: 0.12, offTheBall: 0.15, dribbling: 0.12, composure: 0.1 },
      penalty: { pace: -0.08, finishing: -0.05 },
    },
    fullback: {
      key: ['firstTouch', 'dribbling'],
      bonus: { firstTouch: 0.12, offTheBall: 0.15, dribbling: 0.12, composure: 0.1 },
      penalty: { pace: -0.08 },
    },
  },
  gegenpressing: {
    forward: {
      key: ['workRate', 'aggression'],
      bonus: { tackling: 0.15, anticipation: 0.15, decisions: 0.1, aggression: 0.12, workRate: 0.2 },
      penalty: { finishing: -0.08, composure: -0.1 },
    },
    midfielder: {
      key: ['workRate', 'stamina'],
      bonus: { tackling: 0.15, anticipation: 0.15, decisions: 0.1, aggression: 0.12, stamina: 0.18 },
      penalty: { composure: -0.1, passing: -0.08 },
    },
    defensive_midfielder: {
      key: ['workRate', 'stamina'],
      bonus: { workRate: 0.2, stamina: 0.18, acceleration: 0.15, aggression: 0.12, anticipation: 0.1 },
      penalty: { composure: -0.1, positioning: -0.08 },
    },
    defender: {
      key: ['pace', 'positioning'],
      bonus: { pace: 0.18, positioning: 0.15, tackling: 0.12, acceleration: 0.12 },
      penalty: { marking: -0.1, composure: -0.08 },
    },
    fullback: {
      key: ['pace', 'stamina'],
      bonus: { pace: 0.18, stamina: 0.18, workRate: 0.2, acceleration: 0.15 },
      penalty: { composure: -0.1, positioning: -0.08 },
    },
    winger: {
      key: ['workRate', 'stamina'],
      bonus: { workRate: 0.2, stamina: 0.18, acceleration: 0.15, aggression: 0.12 },
      penalty: { composure: -0.1 },
    },
  },
  counter_attack: {
    defender: {
      key: ['positioning', 'marking'],
      bonus: { positioning: 0.18, tackling: 0.15, strength: 0.12, marking: 0.15, jumping: 0.1 },
      penalty: { passing: -0.1 },
    },
    fullback: {
      key: ['positioning', 'pace'],
      bonus: { positioning: 0.18, tackling: 0.15, strength: 0.12, marking: 0.15 },
      penalty: { passing: -0.1 },
    },
    midfielder: {
      key: ['passing', 'vision'],
      bonus: { passing: 0.2, vision: 0.15, decisions: 0.12, composure: 0.1 },
      penalty: { dribbling: -0.08 },
    },
    defensive_midfielder: {
      key: ['passing', 'vision'],
      bonus: { passing: 0.2, vision: 0.15, decisions: 0.12, composure: 0.1 },
      penalty: { dribbling: -0.08 },
    },
    forward: {
      key: ['pace', 'offTheBall'],
      bonus: { pace: 0.2, acceleration: 0.18, offTheBall: 0.18, composure: 0.12 },
      penalty: { marking: -0.1, passing: -0.08 },
    },
    winger: {
      key: ['pace', 'acceleration'],
      bonus: { pace: 0.2, acceleration: 0.18, offTheBall: 0.18, composure: 0.12 },
      penalty: { marking: -0.1 },
    },
  },
  vertical_possession: {
    midfielder: {
      key: ['passing', 'vision'],
      bonus: { passing: 0.18, decisions: 0.15, vision: 0.15, anticipation: 0.1 },
      penalty: { firstTouch: -0.08 },
    },
    defensive_midfielder: {
      key: ['passing', 'vision'],
      bonus: { passing: 0.18, decisions: 0.15, vision: 0.15, anticipation: 0.1 },
      penalty: { firstTouch: -0.08 },
    },
    forward: {
      key: ['offTheBall', 'finishing'],
      bonus: { offTheBall: 0.15, finishing: 0.15 },
      penalty: { passing: -0.1 },
    },
    winger: {
      key: ['offTheBall', 'finishing'],
      bonus: { offTheBall: 0.15, finishing: 0.15 },
      penalty: { passing: -0.1 },
    },
    defender: {
      key: ['passing', 'composure'],
      bonus: { passing: 0.12, composure: 0.1 },
      penalty: { technique: -0.1 },
    },
    fullback: {
      key: ['passing', 'composure'],
      bonus: { passing: 0.12, composure: 0.1 },
      penalty: { technique: -0.1 },
    },
  },
  low_block: {
    defender: {
      key: ['positioning', 'marking'],
      bonus: { positioning: 0.2, marking: 0.18, concentration: 0.15, tackling: 0.15, strength: 0.12 },
      penalty: { passing: -0.15 },
    },
    fullback: {
      key: ['positioning', 'marking'],
      bonus: { positioning: 0.2, marking: 0.18, concentration: 0.15, tackling: 0.15 },
      penalty: { passing: -0.15 },
    },
    midfielder: {
      key: ['positioning', 'anticipation'],
      bonus: { stamina: 0.12, anticipation: 0.12, decisions: 0.1 },
      penalty: { vision: -0.12, passing: -0.1 },
    },
    defensive_midfielder: {
      key: ['positioning', 'anticipation'],
      bonus: { stamina: 0.12, anticipation: 0.12, decisions: 0.1 },
      penalty: { vision: -0.12, passing: -0.1 },
    },
    forward: {
      key: ['composure', 'finishing'],
      bonus: { composure: 0.12, finishing: 0.1 },
      penalty: { offTheBall: -0.1 },
    },
    winger: {
      key: ['composure', 'finishing'],
      bonus: { composure: 0.12, finishing: 0.1 },
      penalty: { offTheBall: -0.1 },
    },
  },
}

function profileFor(style: PlayStyle, role: PositionRole): RoleProfile | undefined {
  return TACTICS[style][role]
}

/** Compatível se a média dos atributos-chave atinge o limiar. */
export function isRoleCompatible(
  attributes: PlayerAttributes,
  style: PlayStyle,
  role: PositionRole,
): boolean {
  const profile = profileFor(style, role)
  if (!profile || profile.key.length === 0) return true
  const avg = profile.key.reduce((sum, k) => sum + attributes[k], 0) / profile.key.length
  return avg >= COMPATIBILITY_THRESHOLD
}

export function tacticsMultiplier(
  attribute: AttributeKey,
  attributes: PlayerAttributes,
  style: PlayStyle,
  role: PositionRole,
): number {
  const profile = profileFor(style, role)
  if (!profile) return 1

  const compatible = isRoleCompatible(attributes, style, role)
  let delta = 0

  // Bônus de sinergia — condicional: só se compatível com o papel.
  if (compatible) {
    delta += clamp(profile.bonus[attribute] ?? 0, MIN_PENALTY, MAX_SYNERGY)
  } else {
    // Penalidade dupla — penalidade direta extra no atributo-chave fora do perfil.
    if (profile.key.includes(attribute)) delta += -0.1
  }

  // Penalidades/trade-offs do estilo sempre aplicam.
  delta += profile.penalty[attribute] ?? 0

  return 1 + clamp(delta, MIN_PENALTY, MAX_SYNERGY)
}

/**
 * Penalidade de eficiência da ação por incompatibilidade (a outra metade da
 * "penalidade dupla"). Retorna ≤ 1.0. Usada na resolução da ação.
 */
export function tacticsActionEfficiency(
  attributes: PlayerAttributes,
  style: PlayStyle,
  role: PositionRole,
): number {
  return isRoleCompatible(attributes, style, role) ? 1.0 : 0.9
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value))
}
