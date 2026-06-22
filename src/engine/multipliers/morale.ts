import { ATTRIBUTE_LAYER, type AttributeKey } from '../attributes'

/**
 * Multiplicador_Moral (seção 4.4).
 *
 * Afeta principalmente atributos MENTAIS e TÉCNICOS sob pressão.
 * Regra central: moral NUNCA altera atributos físicos.
 */

/** Delta de moral individual para um atributo, dado o contexto (sob pressão). */
function individualMoraleDelta(
  attribute: AttributeKey,
  morale: number,
  underPressure: boolean,
): number {
  if (ATTRIBUTE_LAYER[attribute] === 'physical') return 0

  // 90–100 — Confiança máxima
  if (morale >= 90) {
    switch (attribute) {
      case 'composure':
        return 0.12
      case 'decisions':
        return 0.1
      case 'concentration':
        return 0.08
      case 'finishing':
        return underPressure ? 0.08 : 0
      case 'passing':
        return underPressure ? 0.06 : 0
      default:
        return 0
    }
  }

  // 75–89 — Boa fase: mental geral +6%, técnica sob pressão +4%
  if (morale >= 75) {
    if (ATTRIBUTE_LAYER[attribute] === 'mental') return 0.06
    if (ATTRIBUTE_LAYER[attribute] === 'technical' && underPressure) return 0.04
    return 0
  }

  // 50–74 — Neutro
  if (morale >= 50) return 0

  // 30–49 — Instável
  if (morale >= 30) {
    switch (attribute) {
      case 'composure':
        return -0.06
      case 'decisions':
        return -0.05
      case 'concentration':
        return -0.05
      case 'finishing':
        return underPressure ? -0.04 : 0
      default:
        return 0
    }
  }

  // 0–29 — Crise
  switch (attribute) {
    case 'composure':
      return -0.12
    case 'decisions':
      return -0.1
    case 'concentration':
      return -0.1
    case 'passing':
      return underPressure ? -0.08 : 0
    case 'finishing':
      return underPressure ? -0.08 : 0
    default:
      return 0
  }
}

export function individualMoraleMultiplier(
  attribute: AttributeKey,
  morale: number,
  underPressure = false,
): number {
  return 1 + individualMoraleDelta(attribute, morale, underPressure)
}

// —— Moral coletiva (seção 4.4) —— //

export interface CollectiveMoraleEffects {
  /** Consistência geral (variância das ações). */
  consistency: number
  /** Eficiência de finalização. */
  finishing: number
  /** Multiplicador de erros não forçados (1 = normal, >1 = mais erros). */
  unforcedErrors: number
  /** Eficiência em chances claras. */
  clearChances: number
  /** Risco de falhas/lesões por estresse. */
  defensiveRisk: number
}

const NEUTRAL_COLLECTIVE: CollectiveMoraleEffects = {
  consistency: 1.0,
  finishing: 1.0,
  unforcedErrors: 1.0,
  clearChances: 1.0,
  defensiveRisk: 1.0,
}

export function collectiveMoraleEffects(morale: number): CollectiveMoraleEffects {
  if (morale >= 80) {
    return {
      consistency: 1.08,
      finishing: 1.06,
      unforcedErrors: 0.9,
      clearChances: 1.1,
      defensiveRisk: 1.0,
    }
  }
  if (morale >= 50) return NEUTRAL_COLLECTIVE
  if (morale >= 30) {
    return {
      consistency: 0.94,
      finishing: 0.95,
      unforcedErrors: 1.08,
      clearChances: 1.0,
      defensiveRisk: 1.05,
    }
  }
  // Crise (0–29)
  return {
    consistency: 0.85,
    finishing: 0.9,
    unforcedErrors: 1.2,
    clearChances: 1.0,
    defensiveRisk: 1.1,
  }
}

// —— Eventos de moral (seção 4.4) — curva não-linear —— //

export type MoraleEvent =
  | 'win'
  | 'big_win'
  | 'decisive_goal'
  | 'loss'
  | 'thrashing'
  | 'decisive_error'
  | 'benched'
  | 'salary_unhappy'

const MORALE_EVENT_DELTA: Record<MoraleEvent, number> = {
  win: 2,
  big_win: 4,
  decisive_goal: 3,
  loss: -2,
  thrashing: -5,
  decisive_error: -4,
  benched: -1,
  salary_unhappy: -1,
}

/**
 * Aplica um evento à moral com curva não-linear:
 * alta moral é difícil de manter (ganhos reduzidos perto do teto);
 * baixa moral cai mais fácil (perdas amplificadas perto do piso).
 */
export function applyMoraleEvent(current: number, event: MoraleEvent): number {
  const delta = MORALE_EVENT_DELTA[event]

  if (delta > 0) {
    // Ganho decai conforme se aproxima de 100.
    const headroom = (100 - current) / 100
    return clampMorale(current + delta * (0.4 + 0.6 * headroom))
  }
  // Perda amplifica conforme se aproxima de 0 (efeito cascata).
  const fragility = 1 + (1 - current / 100) * 0.5
  return clampMorale(current + delta * fragility)
}

export function clampMorale(value: number): number {
  return Math.max(0, Math.min(100, value))
}
