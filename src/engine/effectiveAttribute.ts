import { clampAttribute, type AttributeKey, type PlayerAttributes } from './attributes'
import { contextMultiplier } from './multipliers/context'
import { energyMultiplier } from './multipliers/energy'
import { mentalityMultiplier } from './multipliers/mentality'
import { individualMoraleMultiplier } from './multipliers/morale'
import { tacticsMultiplier } from './multipliers/tactics'
import type {
  ActionContext,
  InjuryHistory,
  MatchContext,
  PlayerMatchState,
  PositionRole,
  TeamTactics,
} from './types'

/** Jogador "em partida": identidade base + estado dinâmico. */
export interface SimPlayer {
  id: string
  name: string
  role: PositionRole
  attributes: PlayerAttributes
  state: PlayerMatchState
  injuryHistory: InjuryHistory
}

export interface EffectiveBreakdown {
  base: number
  mentality: number
  tactics: number
  energy: number
  morale: number
  context: number
  effective: number
}

/**
 * Fórmula central (seção 3):
 *
 *   Efetivo = Base × Mult_Mentalidade × Mult_Tática × Mult_Energia × Mult_Moral × Mult_Contexto
 *
 * Mult_Moral aqui é a moral INDIVIDUAL (a coletiva atua no nível de resolução
 * da ação: consistência/erros — ver `collectiveMoraleEffects`).
 */
export function effectiveAttributeBreakdown(
  attribute: AttributeKey,
  player: SimPlayer,
  tactics: TeamTactics,
  context: MatchContext,
  action: ActionContext = {},
): EffectiveBreakdown {
  const base = player.attributes[attribute]
  const mentality = mentalityMultiplier(attribute, tactics.mentality, action)
  const tac = tacticsMultiplier(attribute, player.attributes, tactics.playStyle, player.role)
  const energy = energyMultiplier(attribute, player.state.energy)
  const morale = individualMoraleMultiplier(attribute, player.state.morale, action.underPressure)
  const ctx = contextMultiplier(attribute, context, action)

  const effective = clampAttribute(base * mentality * tac * energy * morale * ctx)

  return { base, mentality, tactics: tac, energy, morale, context: ctx, effective }
}

export function computeEffectiveAttribute(
  attribute: AttributeKey,
  player: SimPlayer,
  tactics: TeamTactics,
  context: MatchContext,
  action: ActionContext = {},
): number {
  return effectiveAttributeBreakdown(attribute, player, tactics, context, action).effective
}

/** Atalho: vários atributos efetivos de uma vez (mesmo contexto/ação). */
export function effectiveAttributes(
  attributes: AttributeKey[],
  player: SimPlayer,
  tactics: TeamTactics,
  context: MatchContext,
  action: ActionContext = {},
): Record<string, number> {
  const result: Record<string, number> = {}
  for (const attr of attributes) {
    result[attr] = computeEffectiveAttribute(attr, player, tactics, context, action)
  }
  return result
}
