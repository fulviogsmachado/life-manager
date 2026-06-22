import type { Player } from '../../entities'
import {
  applyGrowth,
  computeAttributeGrowth,
  computeRegressionDelta,
} from '../../../../src/engine/development/growth'
import type { AttributeKey } from '../../../../src/engine/attributes'

export interface PostMatchDevelopmentInput {
  player: Player
  minutesPlayed: number
  moraleDelta: number
  staffBonus: number
  infrastructureBonus: number
}

/** Atualiza minutos e moral após partida; aplica micro-crescimento por minutos jogados. */
export function applyPostMatchDevelopment(input: PostMatchDevelopmentInput): Player {
  const { player, minutesPlayed, moraleDelta, staffBonus, infrastructureBonus } = input
  const minutesThisSeason = player.development.minutesThisSeason + minutesPlayed
  const morale = Math.max(0, Math.min(100, player.morale + moraleDelta))

  const focusAttr: AttributeKey =
    player.position === 'striker' || player.position === 'right_winger' || player.position === 'left_winger'
      ? 'finishing'
      : player.position === 'goalkeeper'
        ? 'composure'
        : player.position === 'center_back' || player.position === 'right_back' || player.position === 'left_back'
          ? 'marking'
          : 'passing'

  const growth = computeAttributeGrowth({
    attribute: focusAttr,
    baseTrainingEffect: 0.02,
    minutesPlayed: minutesThisSeason,
    idealMinutes: player.development.idealMinutesPerSeason,
    morale,
    professionalism: player.development.professionalism,
    age: player.age,
    potentialStars: player.development.potentialStars,
    infrastructureBonus,
    staffBonus,
  })

  const newValue = applyGrowth(player.attributes[focusAttr], growth)

  return {
    ...player,
    morale,
    attributes: { ...player.attributes, [focusAttr]: newValue },
    development: { ...player.development, minutesThisSeason },
  }
}

export interface InjuryImpact {
  permanentAttributeLoss: Partial<Record<AttributeKey, number>>
  moralePenalty: number
  weeksOut: number
}

/** Lesão grave: perda permanente de atributos físicos + impacto psicológico (GDD 4). */
export function computeInjuryImpact(player: Player, severity: 'minor' | 'moderate' | 'severe'): InjuryImpact {
  const physicalAttrs: AttributeKey[] = ['pace', 'acceleration', 'stamina', 'strength', 'balance', 'agility', 'jumping']
  const lossBySeverity = { minor: 0, moderate: 0.5, severe: 1.5 }
  const weeksBySeverity = { minor: 1, moderate: 4, severe: 12 }
  const moraleBySeverity = { minor: -3, moderate: -8, severe: -15 }

  const permanentAttributeLoss: Partial<Record<AttributeKey, number>> = {}
  if (severity !== 'minor') {
    for (const attr of physicalAttrs) {
      permanentAttributeLoss[attr] = -lossBySeverity[severity] * (player.development.injuryProne ? 1.3 : 1)
    }
  }

  return {
    permanentAttributeLoss,
    moralePenalty: moraleBySeverity[severity],
    weeksOut: weeksBySeverity[severity],
  }
}

export function applyInjuryToPlayer(player: Player, impact: InjuryImpact): Player {
  const attributes = { ...player.attributes }
  for (const [key, delta] of Object.entries(impact.permanentAttributeLoss)) {
    const k = key as AttributeKey
    attributes[k] = Math.max(1, attributes[k] + (delta ?? 0))
  }
  return {
    ...player,
    attributes,
    morale: Math.max(0, player.morale + impact.moralePenalty),
    development: { ...player.development, injuryProne: true },
  }
}

/** Tick anual de regressão por idade. */
export function applyAnnualAgeRegression(player: Player): Player {
  const attributes = { ...player.attributes }
  for (const key of Object.keys(attributes) as AttributeKey[]) {
    const delta = computeRegressionDelta(key, player.age, player.development.injuryProne)
    if (delta !== 0) {
      attributes[key] = Math.max(1, Math.min(100, attributes[key] + delta))
    }
  }
  return { ...player, age: player.age + 1, attributes }
}
