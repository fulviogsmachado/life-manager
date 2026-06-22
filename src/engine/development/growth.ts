import { ATTRIBUTE_LAYER, clampAttribute, type AttributeKey } from '../attributes'
import {
  AGE_GROWTH_FACTOR,
  POTENTIAL_FACTOR,
  agePhase,
  type GrowthInput,
  type GrowthResult,
  type PotentialStars,
} from '../../domain/development.types'

/**
 * Fórmula de crescimento (GDD seção 3):
 *
 *   Growth = Base_Training × (Minutos/Ideal) × Moral × Profissionalismo × Fator_Idade
 *
 * Ajustado por potencial, infraestrutura e staff.
 */
export function computeAttributeGrowth(input: GrowthInput): GrowthResult {
  const minutesRatio = clampAttribute(input.minutesPlayed) / Math.max(input.idealMinutes, 1)
  const clampedMinutesRatio = Math.max(0, Math.min(1.5, minutesRatio))
  const moraleFactor = moraleToGrowthFactor(input.morale)
  const profFactor = input.professionalism / 20
  const phase = agePhase(input.age)
  const layer = ATTRIBUTE_LAYER[input.attribute]
  const ageFactor = AGE_GROWTH_FACTOR[phase][layer]
  const potentialFactor = POTENTIAL_FACTOR[input.potentialStars as PotentialStars]
  const infraFactor = 1 + input.infrastructureBonus
  const staffFactor = 1 + input.staffBonus

  const delta =
    input.baseTrainingEffect *
    clampedMinutesRatio *
    moraleFactor *
    profFactor *
    ageFactor *
    potentialFactor *
    infraFactor *
    staffFactor

  return {
    attribute: input.attribute,
    delta,
    factors: {
      training: input.baseTrainingEffect,
      minutes: clampedMinutesRatio,
      morale: moraleFactor,
      professionalism: profFactor,
      age: ageFactor,
      potential: potentialFactor,
      infrastructure: infraFactor,
      staff: staffFactor,
    },
  }
}

/** Aplica crescimento acumulado e retorna novo valor do atributo. */
export function applyGrowth(currentValue: number, growth: GrowthResult): number {
  return clampAttribute(currentValue + growth.delta)
}

function moraleToGrowthFactor(morale: number): number {
  if (morale >= 80) return 1.1
  if (morale >= 50) return 1.0
  if (morale >= 30) return 0.85
  return 0.7
}

/** Efeito de regressão anual para jogadores em declínio. */
export function computeRegressionDelta(
  attribute: AttributeKey,
  age: number,
  injuryProne: boolean,
): number {
  if (age < 30) return 0
  const layer = ATTRIBUTE_LAYER[attribute]
  const baseLoss = age >= 34 ? 0.3 : age >= 32 ? 0.15 : 0.05
  const layerMultiplier = layer === 'physical' ? 1.0 : layer === 'technical' ? 0.5 : 0.3
  const injuryMultiplier = injuryProne ? 1.5 : 1.0
  return -(baseLoss * layerMultiplier * injuryMultiplier)
}
