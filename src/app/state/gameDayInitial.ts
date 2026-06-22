import { mockSeason } from '../../mocks/game'
import { mockGameDecisions, mockMiscInboxMessages } from '../../mocks/decisions'
import {
  mockDaySummary,
  mockNextMatchPreview,
  mockOfficeKpis,
} from '../../mocks/office'
import type { GameWorldState, NextMilestone } from './gameDay.types'

const initialMilestone: NextMilestone = {
  type: 'match',
  headline: 'Liga Nacional — Union City FC',
  detail: 'Partida em casa · adversário favorito',
  daysUntil: mockNextMatchPreview.daysUntil,
}

/** Estado inicial espelhando os mocks — ponto único de troca por dados reais. */
export function createInitialWorldState(): GameWorldState {
  return {
    date: {
      day: 12,
      month: 11,
      year: 2026,
      seasonLabel: mockSeason.seasonLabel,
    },
    daySummary: { ...mockDaySummary },
    decisions: mockGameDecisions.map((d) => ({ ...d })),
    nextMatch: { ...mockNextMatchPreview },
    nextMilestone: { ...initialMilestone },
    kpis: { ...mockOfficeKpis },
    inboxMessages: mockMiscInboxMessages.map((m) => ({ ...m })),
  }
}
