import { formationSkillId, getFormationById, type FormationId } from '../data/formations'
import { getSkillById } from './progression'
import type { Coach, Player, Position, StaffMember } from '../types'

/** Penalidade ao jogar completamente fora de posição. */
const OUT_OF_POSITION_FIT = 0.65

/**
 * Fator de adequação do jogador ao slot (0–1).
 * Posição exata = 1; qualquer outra posição recebe penalidade fixa.
 */
export function playerSlotFit(player: Player, slotPosition: Position): number {
  if (player.position === slotPosition) return 1
  return OUT_OF_POSITION_FIT
}

export function teamStrength(
  lineup: (string | null)[],
  squad: Player[],
  formationId: FormationId,
  coach: Coach,
  staff: StaffMember[],
): number {
  const formation = getFormationById(formationId)
  const squadById = new Map(squad.map((player) => [player.id, player]))

  let adjustedOverallSum = 0
  let filledSlots = 0

  formation.slots.forEach((slot, index) => {
    const playerId = lineup[index]
    if (!playerId) return

    const player = squadById.get(playerId)
    if (!player) return

    const fit = playerSlotFit(player, slot.position)
    adjustedOverallSum += player.overall * fit
    filledSlots += 1
  })

  if (filledSlots === 0) return 0

  // Média ponderada pelo encaixe tático de cada jogador escalado.
  const lineupStrength = adjustedOverallSum / filledSlots

  // Bônus se o técnico domina a formação escolhida (habilidade de formação).
  let formationBonus = 0
  const skillId = formationSkillId(formationId)
  if (coach.unlockedSkills.includes(skillId)) {
    formationBonus = getSkillById(skillId)?.bonus?.value ?? 0
  }

  // Soma dos bônus da comissão técnica (escala reduzida para não dominar o cálculo).
  const staffBonus = staff.reduce((sum, member) => sum + member.bonus.value, 0) * 0.25

  // Influência leve de Tática e Liderança do técnico.
  const coachBonus = (coach.attributes.tactics + coach.attributes.leadership) * 0.15

  const total = lineupStrength + formationBonus + staffBonus + coachBonus

  return Math.min(100, Math.round(total))
}
