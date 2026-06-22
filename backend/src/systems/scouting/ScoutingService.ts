import { generateId } from '../../utils/id'
import type { Player, ScoutingReport, Scout, StaffMember } from '../../entities'
import type { PotentialStars } from '../../../../src/domain/development.types'
import type { PlayerAttributes } from '../../../../src/engine/attributes'

export function scoutAccuracy(staff: StaffMember): number {
  const scouting = staff.attributes.scouting ?? staff.attributes.knowledge
  const judgment = staff.attributes.judgment ?? staff.attributes.mental
  const networking = staff.attributes.networking ?? staff.attributes.knowledge
  return Math.min(100, scouting * 4 + judgment * 2.5 + networking * 1.5)
}

export interface ScoutingMissionInput {
  scout: Scout
  staff: StaffMember
  targetPlayer: Player
  durationDays: number
  day: number
}

/**
 * Gera relatório com atributos parcialmente revelados conforme precisão do olheiro.
 */
export function generateScoutingReport(input: ScoutingMissionInput): ScoutingReport {
  const accuracy = scoutAccuracy(input.staff) / 100
  const knownAttributes = revealAttributes(input.targetPlayer.attributes, accuracy)
  const overallNoise = (1 - accuracy) * 12
  const knownOverall = Math.round(input.targetPlayer.overall + (Math.random() * 2 - 1) * overallNoise)

  let knownPotential: PotentialStars | null = null
  if (accuracy >= 0.55) {
    const potNoise = accuracy >= 0.8 ? 0 : 1
    knownPotential = Math.max(
      1,
      Math.min(5, input.targetPlayer.development.potentialStars + (Math.random() < 0.5 ? -potNoise : potNoise)),
    ) as PotentialStars
  }

  return {
    id: generateId(),
    scoutId: input.scout.id,
    playerId: input.targetPlayer.id,
    clubId: input.scout.clubId,
    knownOverall,
    knownPotential,
    knownAttributes,
    accuracy: Math.round(accuracy * 100),
    completedDay: input.day + input.durationDays,
  }
}

function revealAttributes(attrs: PlayerAttributes, accuracy: number): Partial<PlayerAttributes> {
  const result: Partial<PlayerAttributes> = {}
  const keys = Object.keys(attrs) as (keyof PlayerAttributes)[]
  const revealCount = Math.floor(keys.length * (0.25 + accuracy * 0.65))
  const shuffled = [...keys].sort(() => Math.random() - 0.5).slice(0, revealCount)
  for (const key of shuffled) {
    const noise = (1 - accuracy) * 10
    result[key] = Math.round(attrs[key] + (Math.random() * 2 - 1) * noise)
  }
  return result
}

export function scoutingMissionCost(durationDays: number, staff: StaffMember): number {
  const skill = staff.attributes.scouting ?? staff.attributes.knowledge
  return Math.round((durationDays * 2_500) / (0.5 + skill / 20))
}
