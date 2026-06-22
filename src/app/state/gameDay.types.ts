import type { GameDecision } from './decisions.types'
import type { MockDaySummary, MockOfficeKpis } from '../../mocks/office'

export type InboxCategory = 'board' | 'scouting' | 'medical' | 'match' | 'transfer'

export interface InboxMessage {
  id: string
  /** Presente quando a mensagem espelha uma decisão pendente. */
  decisionId?: string
  from: string
  subject: string
  preview: string
  date: string
  unread: boolean
  category: InboxCategory
}

export interface NextMatchPreview {
  homeClub: string
  homeShort: string
  awayClub: string
  awayShort: string
  date: string
  time: string
  competition: string
  venue: string
  homeStrength: number
  awayStrength: number
  prediction: string
  opponentForm: string[]
  daysUntil: number
}

export type MilestoneType = 'match' | 'deadline' | 'event'

export interface NextMilestone {
  type: MilestoneType
  headline: string
  detail: string
  daysUntil: number
}

export interface GameDate {
  day: number
  month: number
  year: number
  seasonLabel: string
}

/** Estado do mundo simulado — substituível por payload do backend no futuro. */
export interface GameWorldState {
  date: GameDate
  daySummary: MockDaySummary
  decisions: GameDecision[]
  nextMatch: NextMatchPreview
  nextMilestone: NextMilestone
  kpis: MockOfficeKpis
  /** Mensagens informativas sem decisão vinculada. */
  inboxMessages: InboxMessage[]
}

export interface AdvanceDayResult {
  world: GameWorldState
  toastMessage: string
  newMessageCount: number
  newDecisionCount: number
}
