import type { StaffMember, TrainingLoad, TrainingSchedule } from '../../entities'
import { computeAttributeGrowth, computeRegressionDelta } from '../../../../src/engine/development/growth'
import type { AttributeKey } from '../../../../src/engine/attributes'
import type { Player } from '../../entities'

const LOAD_MULTIPLIER: Record<TrainingLoad, { growth: number; fatigue: number; injuryRisk: number }> = {
  very_light: { growth: 0.5, fatigue: 0.4, injuryRisk: 0.5 },
  light: { growth: 0.75, fatigue: 0.65, injuryRisk: 0.7 },
  normal: { growth: 1.0, fatigue: 1.0, injuryRisk: 1.0 },
  heavy: { growth: 1.25, fatigue: 1.35, injuryRisk: 1.4 },
  extreme: { growth: 1.45, fatigue: 1.7, injuryRisk: 1.9 },
}

export function staffTrainingBonus(staff: StaffMember[], focus: 'physical' | 'technical' | 'tactical' | 'mental'): number {
  const relevant = staff.filter((s) =>
    focus === 'physical'
      ? s.role === 'fitness_coach' || s.role === 'physiotherapist'
      : focus === 'tactical'
        ? s.role === 'assistant' || s.role === 'analyst'
        : focus === 'technical'
          ? s.role === 'goalkeeping_coach' || s.role === 'assistant'
          : s.role === 'assistant',
  )
  if (relevant.length === 0) return 0
  const avg = relevant.reduce((sum, s) => sum + (s.attributes.tactical + s.attributes.technical) / 2, 0) / relevant.length
  return (avg / 20) * 0.15
}

export interface TrainingTickInput {
  player: Player
  schedule: TrainingSchedule
  staff: StaffMember[]
  sessionType: TrainingSchedule['weeklySessions'][number]
  infrastructureBonus: number
}

export function applyWeeklyTrainingTick(input: TrainingTickInput): {
  attributeDeltas: Partial<Record<AttributeKey, number>>
  fatigueAdded: number
  injuryRisk: number
} {
  const load = LOAD_MULTIPLIER[input.schedule.load]
  const focusMap: Record<string, 'physical' | 'technical' | 'tactical' | 'mental'> = {
    physical: 'physical',
    technical: 'technical',
    tactical: 'tactical',
    mental: 'mental',
    rest: 'physical',
    match_prep: 'tactical',
  }
  const focus = focusMap[input.sessionType] ?? 'tactical'
  const staffBonus = staffTrainingBonus(input.staff, focus)
  const targetAttr: AttributeKey = focus === 'physical' ? 'stamina' : focus === 'technical' ? 'passing' : focus === 'mental' ? 'decisions' : 'positioning'

  const growth = computeAttributeGrowth({
    attribute: targetAttr,
    baseTrainingEffect: 0.08 * load.growth,
    minutesPlayed: input.player.development.minutesThisSeason,
    idealMinutes: input.player.development.idealMinutesPerSeason,
    morale: input.player.morale,
    professionalism: input.player.development.professionalism,
    age: input.player.age,
    potentialStars: input.player.development.potentialStars,
    infrastructureBonus: input.infrastructureBonus,
    staffBonus,
  })

  const regression = computeRegressionDelta(targetAttr, input.player.age, input.player.development.injuryProne)
  const delta = growth.delta + regression

  return {
    attributeDeltas: { [targetAttr]: delta },
    fatigueAdded: 3 * load.fatigue,
    injuryRisk: 0.001 * load.injuryRisk,
  }
}
