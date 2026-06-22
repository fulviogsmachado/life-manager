import type { FormationId } from '../data/formations'
import { getClubById, getPlayersByClubId, getStaffByClubId } from '../data/sampleData'
import { buildAutoLineup } from './lineup'
import { teamStrength } from './teamStrength'
import type { Coach } from '../types'

/** Técnico NPC mínimo para estimar a força de clubes adversários. */
function createNpcCoach(): Coach {
  return {
    id: 'npc_coach',
    name: 'Técnico Adversário',
    age: 45,
    nationality: 'br',
    nativeLanguage: 'pt',
    attributes: {
      tactics: 10,
      leadership: 10,
      squadManagement: 10,
      media: 8,
      finance: 8,
      languages: 8,
    },
    unlockedSkills: [],
    personalFinances: { balance: 0, weeklyExpenses: 0 },
    reputation: 50,
    currentClubId: null,
    careerHistory: [],
  }
}

export function estimateClubTeamStrength(
  clubId: string,
  formationId: FormationId = '4-3-3',
): number {
  const squad = getPlayersByClubId(clubId)
  const staff = getStaffByClubId(clubId)
  const lineup = buildAutoLineup(squad, formationId)

  return teamStrength(lineup, squad, formationId, createNpcCoach(), staff)
}

export function getClubDisplayName(clubId: string): string {
  return getClubById(clubId)?.name ?? clubId
}
