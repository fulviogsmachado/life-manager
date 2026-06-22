import type {
  Club,
  ClubAIProfile,
  ClubFinancials,
  Coach,
  Player,
  ScoutingReport,
  Stadium,
  StaffMember,
  TrainingSchedule,
  TransferOffer,
} from '../entities'

/** Estado global persistível do mundo de jogo. */
export interface WorldState {
  version: number
  currentDay: number
  season: number
  clubs: Record<string, Club>
  players: Record<string, Player>
  coaches: Record<string, Coach>
  staff: Record<string, StaffMember>
  stadiums: Record<string, Stadium>
  finances: Record<string, ClubFinancials>
  trainingSchedules: Record<string, TrainingSchedule>
  transferOffers: TransferOffer[]
  scoutingReports: ScoutingReport[]
  clubAIProfiles: Record<string, ClubAIProfile>
  activeCoachId: string
}

export function createEmptyWorldState(activeCoachId: string): WorldState {
  return {
    version: 1,
    currentDay: 1,
    season: 1,
    clubs: {},
    players: {},
    coaches: {},
    staff: {},
    stadiums: {},
    finances: {},
    trainingSchedules: {},
    transferOffers: [],
    scoutingReports: [],
    clubAIProfiles: {},
    activeCoachId,
  }
}
