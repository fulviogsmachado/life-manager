import type { Position } from './player.types'
import type { StaffAttributes, StaffDepartment, StaffRole } from './staff.types'

export type MarketTab = 'jogadores' | 'comissao' | 'olheiros' | 'status'

export type MarketPositionFilter = 'all' | Position

export type MarketAgeFilter = 'all' | 'u21' | '21-25' | '26-30' | '31+'

export type MarketValueFilter = 'all' | '5m' | '20m' | '50m' | '100m'

export interface TransferListing {
  id: string
  name: string
  position: Position
  age: number
  clubId: string
  clubName: string
  nationalityCode: string
  /** Valor pedido em BRL */
  marketValue: number
  overall: number
}

export type ScoutTipTone = 'opportunity' | 'urgent' | 'suggested' | 'talent'

export interface ScoutTip {
  id: string
  tone: ScoutTipTone
  title: string
  message: string
}

export interface MarketFilters {
  query: string
  position: MarketPositionFilter
  age: MarketAgeFilter
  maxValue: MarketValueFilter
}

export type MarketStaffRoleFilter = 'all' | StaffRole

export type MarketStaffNationalityFilter =
  | 'all'
  | 'BRA'
  | 'POR'
  | 'ITA'
  | 'ESP'
  | 'ARG'
  | 'USA'
  | 'DEU'
  | 'FRA'
  | 'ENG'

export type MarketStaffSalaryFilter = 'all' | '8k' | '12k' | '18k' | '25k'

export interface StaffMarketFilters {
  query: string
  role: MarketStaffRoleFilter
  nationality: MarketStaffNationalityFilter
  maxSalary: MarketStaffSalaryFilter
}

export interface StaffMarketListing {
  id: string
  name: string
  role: StaffRole
  department: StaffDepartment
  attributes: StaffAttributes
  nationalityCode: string
  nationalityLabel: string
  /** Salário semanal, alinhado ao modelo StaffMember */
  salary: number
  contractYears: number | null
  bonus: {
    kind: string
    value: number
  }
}

export type StaffStrategicAlertTone = 'brand' | 'bad' | 'warn'

export interface StaffStrategicAlert {
  id: string
  tone: StaffStrategicAlertTone
  before: string
  emphasis: string
  after: string
}

export interface StaffDepartmentDetail {
  department: StaffDepartment
  label: string
  used: number
  limit: number
  percent: number
  roleBreakdown: string
}

export type ScoutContinent =
  | 'europe'
  | 'south_america'
  | 'africa'
  | 'north_america'
  | 'asia'
  | 'oceania'

export type ScoutPositionGroup = 'goalkeeper' | 'defender' | 'midfielder' | 'forward'

export type ScoutValueCap = 'unlimited' | '5m' | '10m' | '25m'

export interface ScoutMarketListing {
  id: string
  name: string
  role: 'scout' | 'chief_scout'
  nationalityCode: string
  nationalityLabel: string
  /** 1–5 em incrementos de 0.5 */
  reputationStars: number
  /** Salário mensal para exibição */
  monthlySalary: number
  tags: string[]
  attributes: StaffAttributes
}

export interface ScoutSearchParams {
  continent: ScoutContinent
  positionGroup: ScoutPositionGroup
  ageMin: number
  ageMax: number
  minPotential: number
  valueCap: ScoutValueCap
}

export interface ScoutSearchMission {
  id: string
  params: ScoutSearchParams
  scoutListingId: string | null
  startDay: number
  endDay: number
}

export interface ScoutMarketTip {
  continentLabel: string
  message: string
  recommendation: string
}

export type ScoutContinentCounts = Record<ScoutContinent, number>

export type PlayerNegotiationStage =
  | 'club_response'
  | 'personal_talks'
  | 'medical_exam'
  | 'completed'

export type StaffNegotiationStatus = 'negotiating' | 'accepted' | 'rejected'

export interface PlayerNegotiationDisplay {
  id: string
  playerName: string
  age: number
  clubName: string
  offerValue: number
  stage: PlayerNegotiationStage
  progressPercent: number
}

export interface StaffNegotiationDisplay {
  id: string
  name: string
  roleLabel: string
  status: StaffNegotiationStatus
  detail: string
  department: 'coaching' | 'scouting' | 'medical'
}

export interface MarketStatusBudget {
  transferUsed: number
  transferLimit: number
  transferPercent: number
  wageUsed: number
  wageLimit: number
  wagePercent: number
}

export interface MarketStatusSummary {
  targetedPlayers: number
  completedNegotiations: number
  windowDaysRemaining: number
  activePlayerNegotiations: number
  activeStaffNegotiations: number
}

export interface MarketStatusOverview {
  playerNegotiations: PlayerNegotiationDisplay[]
  staffNegotiations: StaffNegotiationDisplay[]
  budget: MarketStatusBudget
  summary: MarketStatusSummary
}
