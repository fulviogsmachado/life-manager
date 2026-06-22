/**
 * Constantes de balanceamento do motor de partida.
 * Fonte da verdade: docs/Match_Balance_Spec.md
 */

import type { PitchZone } from '../../domain/simulation.types'

/** Posses por time por partida (média). */
export const POSSESSIONS_PER_TEAM = 100

/** Passes médios por posse antes de término. */
export const PASSES_PER_POSSESSION_MEAN = 7

/** Mínimo de ações na posse antes de permitir chute. */
export const MIN_ACTIONS_BEFORE_SHOT = 2

/** threatLevel mínimo para considerar finalização (0–100). */
export const MIN_THREAT_FOR_SHOT = 28

/** Probabilidade base de tentar chute quando elegível. */
export const BASE_SHOT_ATTEMPT_RATE = 0.32

/** Constante de disputa em duelos físicos (desarme, drible). */
export const DUEL_K = 45

/** Constante de disputa em passes — menor para manter ~85% em passes curtos. */
export const PASS_DUEL_K = 12

/** Taxa base de passe por tipo (antes de ajuste por atributos). */
export const PASS_BASE_RATE: Record<string, number> = {
  short: 0.82,
  vertical: 0.72,
  long: 0.58,
  cross: 0.30,
}

/** Perda de posse base por zona. */
export const ZONE_LOSS_RATE: Record<PitchZone, number> = {
  defensive: 0.12,
  midfield: 0.15,
  offensive: 0.16,
}

/** Progressão de zona base (apenas defensiva e meio). */
export const ZONE_ADVANCE_RATE: Record<'defensive' | 'midfield', number> = {
  defensive: 0.42,
  midfield: 0.36,
}

/** Bônus de ameaça por zona a cada ação bem-sucedida. */
export const ZONE_THREAT_BONUS: Record<PitchZone, number> = {
  defensive: 3.0,
  midfield: 6.0,
  offensive: 10.0,
}

/** Taxas de sucesso alvo por tipo de passe (teto após disputa). */
export const PASS_SUCCESS_TARGET: Record<string, { min: number; max: number }> = {
  short: { min: 0.86, max: 0.94 },
  vertical: { min: 0.76, max: 0.86 },
  long: { min: 0.60, max: 0.74 },
  cross: { min: 0.26, max: 0.36 },
}

/** xG base por tipo de chance. */
export const XG_BASE: Record<string, number> = {
  long_range: 0.155,
  edge_of_box: 0.31,
  in_box: 0.44,
  one_on_one: 0.64,
  header: 0.24,
  penalty: 0.78,
}

/** Redução máxima de xG pelo goleiro (qualidade 100). */
export const GK_XG_REDUCTION_MAX = 0.08

/** Teto absoluto de P(gol) por chute. */
export const MAX_GOAL_PROBABILITY = 0.82

/** Probabilidade de bloqueio antes de chegar ao goleiro. */
export const BLOCK_ATTEMPT_RATE = 0.35

/** Modificadores de estilo — volume de chances (não conversão). */
export const STYLE_CHANCE_MOD = {
  tiki_taka: { thirdEntry: 1.08, shots: 0.95, xg: 1.05, turnover: 1.1 },
  gegenpressing: { thirdEntry: 1.05, shots: 1.08, xg: 0.97, turnover: 0.85 },
  counter_attack: { thirdEntry: 0.9, shots: 0.92, xg: 1.12, turnover: 1.05 },
  vertical_possession: { thirdEntry: 1.03, shots: 1.03, xg: 1.02, turnover: 1.02 },
  low_block: { thirdEntry: 0.85, shots: 0.88, xg: 0.92, turnover: 0.92 },
} as const
