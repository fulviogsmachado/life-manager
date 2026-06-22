/**
 * Entidades centrais do backend Life Manager.
 * Tipos puros — sem dependência de React ou UI.
 */

import type { PlayerAttributes } from '../../../src/engine/attributes'
import type { PotentialStars } from '../../../src/domain/development.types'

export type Position =
  | 'goalkeeper'
  | 'center_back'
  | 'right_back'
  | 'left_back'
  | 'defensive_midfielder'
  | 'central_midfielder'
  | 'attacking_midfielder'
  | 'right_winger'
  | 'left_winger'
  | 'striker'

export interface PlayerContract {
  id: string
  playerId: string
  clubId: string
  weeklyWage: number
  startDay: number
  endDay: number
  releaseClause: number | null
  goalBonus: number
  assistBonus: number
  titleBonusPercent: number
  autoRenewal: boolean
}

export interface PlayerDevelopmentState {
  potentialStars: PotentialStars
  professionalism: number
  minutesThisSeason: number
  idealMinutesPerSeason: number
  injuryProne: boolean
}

export interface Player {
  id: string
  name: string
  age: number
  nationality: string
  position: Position
  clubId: string
  /** Atributos base 1–100 (motor profundo). */
  attributes: PlayerAttributes
  overall: number
  morale: number
  reputation: number
  marketValue: number
  contract: PlayerContract
  development: PlayerDevelopmentState
}

export type ClubSize = 'small' | 'medium' | 'big'

export interface Club {
  id: string
  name: string
  leagueId: string
  size: ClubSize
  reputation: number
  stadiumId: string
  /** Licença mínima exigida para o técnico. */
  requiredLicenseId: string
  playerIds: string[]
  staffIds: string[]
}

export interface Coach {
  id: string
  name: string
  age: number
  nationality: string
  attributes: {
    tactics: number
    leadership: number
    squadManagement: number
    media: number
    finance: number
    languages: number
  }
  reputation: number
  currentClubId: string | null
  personalBalance: number
  weeklyExpenses: number
  unlockedSkillIds: string[]
}

export type StaffRole =
  | 'assistant'
  | 'fitness_coach'
  | 'goalkeeping_coach'
  | 'analyst'
  | 'chief_scout'
  | 'scout'
  | 'physiotherapist'
  | 'doctor'
  | 'director_of_football'
  | 'youth_coordinator'

export interface StaffMember {
  id: string
  name: string
  role: StaffRole
  clubId: string
  attributes: {
    mental: number
    technical: number
    tactical: number
    knowledge: number
    negotiation?: number
    fitness?: number
    physiotherapy?: number
    scouting?: number
    judgment?: number
    networking?: number
  }
  salary: number
  contractEndsOnDay: number
}

export interface Stadium {
  id: string
  clubId: string
  name: string
  capacity: number
  maxCapacity: number
  quality: number
  averageTicketPrice: number
  maintenanceCostMonthly: number
  pendingUpgrade: {
    targetCapacity: number
    cost: number
    completionDay: number
  } | null
}

export interface Scout {
  id: string
  staffId: string
  clubId: string
  regions: string[]
  specialtyPositions: Position[]
  accuracy: number
}

export interface ScoutingReport {
  id: string
  scoutId: string
  playerId: string
  clubId: string
  knownOverall: number | null
  knownPotential: PotentialStars | null
  knownAttributes: Partial<PlayerAttributes>
  accuracy: number
  completedDay: number
}

export type RevenueSource =
  | 'sponsorship'
  | 'matchday'
  | 'membership'
  | 'tv_rights'
  | 'prize_money'
  | 'player_sales'
  | 'merchandising'
  | 'other'

export type ExpenseType =
  | 'player_wages'
  | 'staff_wages'
  | 'stadium_maintenance'
  | 'youth_academy'
  | 'training_center'
  | 'transfer_fees'
  | 'performance_bonuses'
  | 'debt_interest'
  | 'other'

export interface ClubFinancials {
  clubId: string
  balance: number
  transferBudget: number
  wageBudgetCap: number
  wageBill: number
  financialReserve: number
  revenues: Record<RevenueSource, number>
  expenses: Record<ExpenseType, number>
  fairPlayRatio: number
  fairPlayWarning: boolean
}

export interface FinancialReport {
  clubId: string
  day: number
  netResult: number
  revenues: Record<RevenueSource, number>
  expenses: Record<ExpenseType, number>
}

export type TransferType = 'purchase' | 'sale' | 'loan_out' | 'loan_in' | 'free_transfer'

export interface TransferOffer {
  id: string
  type: TransferType
  playerId: string
  fromClubId: string
  toClubId: string
  fee: number
  weeklyWage: number
  contractYears: number
  status: 'pending' | 'accepted' | 'rejected' | 'counter'
  successProbability: number
  createdDay: number
}

export interface ClubAIProfile {
  clubId: string
  transferAggressiveness: number
  wageFlexibility: number
  youthFocus: number
  sellPressure: number
}

export type TrainingLoad = 'very_light' | 'light' | 'normal' | 'heavy' | 'extreme'

export interface TrainingSchedule {
  clubId: string
  weeklySessions: Array<'rest' | 'physical' | 'technical' | 'tactical' | 'mental' | 'match_prep'>
  load: TrainingLoad
  individualFocus: Record<string, 'physical' | 'technical' | 'tactical' | 'mental' | 'none'>
}
