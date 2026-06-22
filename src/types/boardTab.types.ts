export type BoardObjectiveStatus = 'on_track' | 'in_progress' | 'at_risk'

export type BoardObjectiveHorizon = 'short' | 'medium' | 'long'

export type BoardStatusTone = 'good' | 'warn' | 'bad' | 'neutral'

export interface BoardObjective {
  id: string
  label: string
  horizon: BoardObjectiveHorizon
  status: BoardObjectiveStatus
  progressPercent?: number
}

export interface BoardBudgetLine {
  label: string
  used: number
  limit: number
  percent: number
  tone: 'brand' | 'warn' | 'secondary'
}

export interface BoardCashFlowMonth {
  label: string
  value: number
  isCurrent: boolean
}

export interface BoardFinanceSnapshot {
  totalBalance: number
  balanceTrendPercent: number
  transferBudgetRemaining: number
  transferBudgetTotal: number
  wageBudgetWeekly: number
  wageBillWeekly: number
  budgetLines: BoardBudgetLine[]
  cashFlowMonths: BoardCashFlowMonth[]
  revenue: number
  costs: number
}

export interface BoardConfidenceBreakdown {
  matchResults: number
  financialControl: number
  squadControl: number
  transfers: number
}

export interface BoardTabOverview {
  overallStatus: string
  overallStatusTone: BoardStatusTone
  nextMeetingDay: number
  tenureDays: number
  objectives: BoardObjective[]
  strategicMessage: string
  boardConfidence: number
  confidenceBreakdown: BoardConfidenceBreakdown
  squadMoraleLabel: string
  squadMoraleTone: BoardStatusTone
  squadMoraleInfluencerMessage: string
  finances: BoardFinanceSnapshot
  activeRequests: number
  transferMarketOpen: boolean
  sponsorshipsVerified: boolean
}
