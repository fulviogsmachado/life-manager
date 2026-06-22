import { PASS_BASE_RATE, PASS_DUEL_K } from '../balance/constants'
import { computeEffectiveAttribute, type SimPlayer } from '../effectiveAttribute'
import { contextOutcomeEffects } from '../multipliers/context'
import { collectiveMoraleEffects } from '../multipliers/morale'
import type { ActionContext, MatchContext, PassType, TeamTactics } from '../types'

/**
 * Resolução de Passe (seção 5.1) — primeira ação de exemplo.
 *
 * Segue o princípio Escolha → Execução → Contestação → Resultado Não Binário:
 *   - Pass Value: atributos efetivos do passador.
 *   - Defensive Pressure: atributos efetivos do marcador.
 *   - Contexto: chuva/placar/etc. via multiplicadores e taxa de erro técnico.
 *   - Resultado não binário: perfeito · incompleto · interceptado · desviado.
 *   - Recepção: Receiver Control Value vs pressão imediata.
 */

export type PassOutcome = 'perfect' | 'incomplete' | 'deflected' | 'intercepted'

export interface PassResult {
  outcome: PassOutcome
  passValue: number
  pressureValue: number
  successChance: number
  /** Se chegou ao receptor, ele controlou a bola? */
  receptionControlled: boolean | null
}

// Pesos da composição de cada valor (somam 1).
const PASS_WEIGHTS = {
  passing: 0.35,
  vision: 0.2,
  decisions: 0.15,
  composure: 0.15,
  technique: 0.15,
} as const

const PRESSURE_WEIGHTS = {
  anticipation: 0.4, // interceptação + antecipação
  positioning: 0.35,
  concentration: 0.25,
} as const

const RECEPTION_WEIGHTS = {
  firstTouch: 0.45,
  composure: 0.3,
  anticipation: 0.25,
} as const



function weightedEffective(
  weights: Record<string, number>,
  player: SimPlayer,
  tactics: TeamTactics,
  context: MatchContext,
  action: ActionContext,
): number {
  let total = 0
  for (const [attr, weight] of Object.entries(weights)) {
    total += computeEffectiveAttribute(attr as never, player, tactics, context, action) * weight
  }
  return total
}

export interface PassInput {
  passer: SimPlayer
  defender: SimPlayer
  receiver?: SimPlayer
  passerTactics: TeamTactics
  defenderTactics: TeamTactics
  /** Contexto pela ótica de cada time. */
  passerContext: MatchContext
  defenderContext: MatchContext
  passType: PassType
  underPressure?: boolean
  /** Moral coletiva do time do passador (0–100). */
  passerCollectiveMorale: number
  /** Gerador pseudoaleatório [0,1). */
  rng: () => number
}

export function resolvePass(input: PassInput): PassResult {
  const passAction: ActionContext = {
    passType: input.passType,
    offensive: true,
    underPressure: input.underPressure,
  }
  const defenseAction: ActionContext = { defensive: true }

  const passValue = weightedEffective(
    PASS_WEIGHTS,
    input.passer,
    input.passerTactics,
    input.passerContext,
    passAction,
  )
  const pressureValue = weightedEffective(
    PRESSURE_WEIGHTS,
    input.defender,
    input.defenderTactics,
    input.defenderContext,
    defenseAction,
  )

  const total = passValue + pressureValue + PASS_DUEL_K
  const errors = contextOutcomeEffects(input.passerContext)
  const collective = collectiveMoraleEffects(input.passerCollectiveMorale)

  const attrEdge = (passValue - pressureValue) / 200
  let successChance = (PASS_BASE_RATE[input.passType] ?? 0.75) + attrEdge
  successChance /= errors.technicalErrorRate
  successChance *= 0.97 + collective.consistency * 0.03
  successChance = clamp(successChance, 0.08, 0.96)

  // Resultado não binário.
  if (input.rng() < successChance) {
    const controlled = resolveReception(input)
    return {
      outcome: controlled ? 'perfect' : 'incomplete',
      passValue,
      pressureValue,
      successChance,
      receptionControlled: controlled,
    }
  }

  // Falha: interceptação (domínio do defensor) vs desvio/incompleto.
  const interceptShare = pressureValue / total
  let outcome: PassOutcome
  if (input.rng() < interceptShare) outcome = 'intercepted'
  else outcome = input.rng() < 0.5 ? 'deflected' : 'incomplete'

  return { outcome, passValue, pressureValue, successChance, receptionControlled: null }
}

function resolveReception(input: PassInput): boolean {
  if (!input.receiver) return true // sem receptor modelado: assume controle

  const controlValue = weightedEffective(
    RECEPTION_WEIGHTS,
    input.receiver,
    input.passerTactics,
    input.passerContext,
    { underPressure: input.underPressure },
  )
  // Pressão imediata do defensor (posicionamento/antecipação).
  const immediatePressure =
    computeEffectiveAttribute('anticipation', input.defender, input.defenderTactics, input.defenderContext, {
      defensive: true,
    }) * 0.5

  const controlChance = clamp(controlValue / (controlValue + immediatePressure + PASS_DUEL_K), 0.05, 0.96)
  return input.rng() < controlChance
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value))
}
