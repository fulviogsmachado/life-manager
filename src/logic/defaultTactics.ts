import type { FormationId } from '../data/formations'
import type { MatchTactics, SectorInstruction } from '../types/tactics.types'

export function createDefaultMatchTactics(formation: FormationId): MatchTactics {
  const defaultInstructions: SectorInstruction[] = [
    { sector: 'attack', instruction: 'balanced_width' },
    { sector: 'midfield', instruction: 'hold_shape' },
    { sector: 'defense', instruction: 'stay_compact' },
  ]

  return {
    formation,
    playStyle: 'balanced',
    markingStyle: 'zonal',
    defensiveLine: 'medium',
    mentality: 'balanced',
    sectorInstructions: defaultInstructions,
  }
}

export function updateSectorInstruction(
  tactics: MatchTactics,
  sector: SectorInstruction['sector'],
  instruction: string,
): MatchTactics {
  const sectorInstructions = tactics.sectorInstructions.map((entry) =>
    entry.sector === sector ? { ...entry, instruction } : entry,
  )

  if (!sectorInstructions.some((entry) => entry.sector === sector)) {
    sectorInstructions.push({ sector, instruction })
  }

  return { ...tactics, sectorInstructions }
}
