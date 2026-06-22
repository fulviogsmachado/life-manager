/**
 * Modelos de domínio das áreas de gestão do clube (seção 4 do GDD).
 * Interagem com a simulação via atributos, moral, finanças e elenco.
 */

import type { StaffRole } from '../types/staff.types'
import type { TrainingIntensity, TrainingSessionType } from '../types/training.types'

// —— 4.1 Finanças —— //

export interface ClubFinances {
  clubId: string
  /** Saldo total do clube (visão interna; treinador vê subconjunto). */
  balance: number
  /** Orçamento disponível para transferências na janela atual. */
  transferBudget: number
  /** Teto de folha salarial mensal. */
  wageBudgetCap: number
  /** Folha salarial atual (jogadores + staff). */
  wageBill: number
  revenues: ClubRevenueBreakdown
  expenses: ClubExpenseBreakdown
  /** Projeção para próxima temporada (ajustada por desempenho). */
  projectedTransferBudget: number
}

export interface ClubRevenueBreakdown {
  sponsorship: number
  matchday: number
  playerSales: number
  prizeMoney: number
  other: number
}

export interface ClubExpenseBreakdown {
  playerWages: number
  staffWages: number
  stadiumMaintenance: number
  transferFees: number
  performanceBonuses: number
  other: number
}

/** Visão limitada que o treinador tem das finanças (conforme GDD de carreira). */
export interface CoachFinanceView {
  transferBudgetAvailable: number
  infrastructureBudgetAvailable: number
  currentWageBill: number
  wageBudgetCap: number
}

// —— 4.2 Transferências / Mercado —— //

export type TransferType = 'purchase' | 'sale' | 'loan_out' | 'loan_in' | 'free_transfer'

export type NegotiationStatus =
  | 'scouting'
  | 'bid_submitted'
  | 'club_negotiating'
  | 'personal_terms'
  | 'medical'
  | 'completed'
  | 'rejected'
  | 'cancelled'

export interface PlayerContractTerms {
  weeklyWage: number
  durationYears: number
  releaseClause: number | null
  goalBonus: number
  assistBonus: number
  titleBonusPercent: number
  autoRenewal: boolean
}

export interface TransferNegotiation {
  id: string
  type: TransferType
  playerId: string
  fromClubId: string
  toClubId: string
  status: NegotiationStatus
  /** Valor de mercado estimado no início. */
  marketValue: number
  /** Oferta atual em negociação. */
  currentOffer: number
  contractTerms: PlayerContractTerms | null
  /** 0–100 probabilidade de sucesso estimada. */
  successProbability: number
  /** Fatores que influenciam: reputação, moral do jogador, salário atual. */
  factors: NegotiationFactor[]
  startedDay: number
  deadlineDay: number | null
}

export interface NegotiationFactor {
  key: 'club_reputation' | 'player_morale' | 'wage_gap' | 'playing_time' | 'rivalry' | 'window_pressure'
  weight: number
  value: number
}

export interface TransferMarket {
  clubId: string
  windowOpen: boolean
  windowClosesDay: number
  activeNegotiations: TransferNegotiation[]
  /** Jogadores marcados pelo treinador como alvo. */
  coachTargets: string[]
  /** Jogadores listados para venda/empréstimo. */
  listedPlayers: ListedPlayer[]
}

export interface ListedPlayer {
  playerId: string
  listType: 'sale' | 'loan'
  askingPrice: number
  listedDay: number
}

export interface ScoutReport {
  id: string
  playerId: string
  scoutId: string
  /** Atributos conhecidos (parcial se olheiro fraco). */
  knownAttributes: Partial<Record<string, number>>
  potentialStars: number | null
  accuracy: number
  completedDay: number
}

// —— 4.3 Treinamento —— //

export interface ClubTrainingProgram {
  clubId: string
  /** Segunda (0) a domingo (6). */
  weeklySchedule: TrainingSessionType[]
  intensity: TrainingIntensity
  /** Foco individual por jogador. */
  individualFocus: Record<string, TrainingFocus>
  /** Eficácia agregada da comissão (0–100). */
  staffEffectiveness: StaffEffectiveness
}

export type TrainingFocus = 'none' | 'physical' | 'technical' | 'tactical' | 'mental' | 'goalkeeping'

export interface StaffEffectiveness {
  physical: number
  technical: number
  tactical: number
  mental: number
  medical: number
}

export interface TrainingSession {
  dayOfWeek: number
  type: TrainingSessionType
  intensity: TrainingIntensity
  /** Impacto estimado em fadiga (0–100). */
  fatigueCost: number
  /** Atributos alvo afetados. */
  targetAttributes: string[]
}

// —— 4.4 Estádio —— //

export interface StadiumManagement {
  clubId: string
  name: string
  capacity: number
  maxCapacity: number
  condition: number
  averageAttendance: number
  averageTicketPrice: number
  /** Upgrade em andamento, se houver. */
  pendingUpgrade: StadiumUpgrade | null
}

export interface StadiumUpgrade {
  targetCapacity: number
  cost: number
  completionDay: number
  reputationRequired: number
}

// —— 4.5 Reputação e licença —— //

export type ReputationTier =
  | 'regional'
  | 'national'
  | 'continental'
  | 'international'
  | 'legendary'

export interface ClubReputation {
  clubId: string
  score: number
  tier: ReputationTier
  /** Conquistas que compõem a reputação. */
  titles: TitleRecord[]
}

export interface CoachReputation {
  coachId: string
  score: number
  tier: ReputationTier
}

export interface TitleRecord {
  competitionId: string
  competitionName: string
  season: string
  place: number
}

export interface LeagueLicense {
  leagueId: string
  divisionLevel: number
  /** Requisito de licença do treinador para competir. */
  requiredCoachLicenseId: string
  /** Requisito UEFA para competições continentais. */
  continentalLicenseId: string | null
}

// —— 4.6 Calendário e eventos —— //

export type NewsCategory =
  | 'press'
  | 'social'
  | 'board'
  | 'player'
  | 'transfer'
  | 'injury'
  | 'promise'
  | 'achievement'

export type NewsImpactTarget = 'coach_morale' | 'player_morale' | 'board_confidence' | 'finances' | 'reputation'

export interface GameNewsEvent {
  id: string
  day: number
  category: NewsCategory
  title: string
  body: string
  /** Respostas possíveis do treinador (Caixa de Entrada). */
  responses?: NewsResponse[]
  impacts: NewsImpact[]
  read: boolean
}

export interface NewsResponse {
  id: string
  tone: 'positive' | 'neutral' | 'aggressive'
  label: string
  impacts: NewsImpact[]
}

export interface NewsImpact {
  target: NewsImpactTarget
  entityId?: string
  delta: number
}

export interface CalendarDay {
  day: number
  dateLabel: string
  events: ScheduledClubEvent[]
  isMatchDay: boolean
  isTrainingDay: boolean
  isRestDay: boolean
}

export type ScheduledClubEvent =
  | { kind: 'match'; matchId: string; opponentName: string; venue: 'home' | 'away' }
  | { kind: 'training'; sessionType: TrainingSessionType }
  | { kind: 'transfer_deadline' }
  | { kind: 'board_meeting' }
  | { kind: 'friendly'; opponentName: string }

// —— Agregado: Clube completo (relações) —— //

export interface ManagedClub {
  id: string
  name: string
  leagueId: string
  finances: ClubFinances
  stadium: StadiumManagement
  reputation: ClubReputation
  training: ClubTrainingProgram
  transferMarket: TransferMarket
  /** IDs dos jogadores no elenco. */
  squadPlayerIds: string[]
  /** IDs do staff. */
  staffIds: string[]
  staffSlots: Record<StaffRole, { used: number; limit: number }>
}

/** Promessa do treinador a um jogador — impacto crítico na moral. */
export interface PlayerPromise {
  id: string
  playerId: string
  coachId: string
  type: 'playing_time' | 'not_sell' | 'new_contract' | 'captaincy'
  deadlineDay: number
  fulfilled: boolean
  broken: boolean
  /** Penalidade de moral se quebrada. */
  moralePenalty: number
}
