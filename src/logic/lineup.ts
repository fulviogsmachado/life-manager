import { getFormationById, type FormationId } from '../data/formations'
import { playerSlotFit } from './teamStrength'
import type { Player } from '../types'

const EMPTY_LINEUP: (string | null)[] = Array(11).fill(null)

export function buildAutoLineup(squad: Player[], formationId: FormationId): (string | null)[] {
  const formation = getFormationById(formationId)
  const lineup: (string | null)[] = [...EMPTY_LINEUP]
  const used = new Set<string>()

  formation.slots.forEach((slot, index) => {
    const best = squad
      .filter((player) => !used.has(player.id))
      .map((player) => ({
        player,
        score: player.overall * playerSlotFit(player, slot.position),
      }))
      .sort((a, b) => b.score - a.score)[0]?.player

    if (best) {
      lineup[index] = best.id
      used.add(best.id)
    }
  })

  return lineup
}

export function isLineupFilled(lineup: (string | null)[]): boolean {
  return lineup.length === 11 && lineup.every((slot) => slot !== null)
}

export function getLineupPlayers(lineup: (string | null)[], squad: Player[]): Player[] {
  const squadById = new Map(squad.map((player) => [player.id, player]))

  return lineup
    .filter((id): id is string => id !== null)
    .map((id) => squadById.get(id))
    .filter((player): player is Player => player !== undefined)
}
