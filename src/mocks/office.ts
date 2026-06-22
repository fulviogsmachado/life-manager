export type { DecisionItem, DecisionPriority, DecisionAction } from '../app/components/DecisionQueue'

/** @deprecated Use mockGameDecisions em src/mocks/decisions.ts */
export { mockGameDecisions as mockPendingDecisions } from './decisions'

export interface MockDaySummary {
  dateLabel: string
  narrative: string[]
}

export interface MockOfficeKpis {
  leaguePosition: number
  pointsToLeader: number
  squadMorale: number
  moraleDelta: number
  avgFitness: number
  fitnessDelta: number
  boardConfidence: number
  boardDelta: number
  balance: number
  transferBudget: number
  form: string[]
  injuries: number
  suspensions: number
  nextMatchInDays: number
}

export const mockDaySummary: MockDaySummary = {
  dateLabel: 'Quarta-feira, 12 de novembro de 2026',
  narrative: [
    'Ontem o elenco concluiu o treino tático focado em pressão alta no terço final.',
    'Marco Silva foi liberado pelo departamento médico e retornou ao grupo.',
    'A diretoria elogiou a campanha recente — confiança estável, sem novas exigências.',
  ],
}

export const mockOfficeKpis: MockOfficeKpis = {
  leaguePosition: 4,
  pointsToLeader: 9,
  squadMorale: 78,
  moraleDelta: -2,
  avgFitness: 91,
  fitnessDelta: 3,
  boardConfidence: 72,
  boardDelta: 4,
  balance: 18_450_000,
  transferBudget: 12_000_000,
  form: ['V', 'E', 'V', 'V', 'E'],
  injuries: 1,
  suspensions: 0,
  nextMatchInDays: 3,
}

export const mockNextMatchPreview = {
  homeClub: 'FC Aurora',
  homeShort: 'AUR',
  awayClub: 'Union City FC',
  awayShort: 'UCF',
  date: '15/11/2026',
  time: '15:00',
  competition: 'Liga Nacional',
  venue: 'Casa',
  homeStrength: 79,
  awayStrength: 82,
  prediction: 'Adversário favorito em casa',
  opponentForm: ['V', 'V', 'E', 'V', 'V'],
  daysUntil: 3,
}
