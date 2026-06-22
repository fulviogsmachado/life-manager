import { getStaffMarketListingById } from '../data/marketStaffListings'
import { getScoutMarketListingById } from '../data/marketScoutListings'
import { getStaffRoleLabel } from '../data/staffLabels'
import { getMarketListings, getTransferWindowDaysRemaining } from './marketDisplay'
import { formatCompactMoney } from './boardDisplay'
import { getStaffMonthlyBudgetLimit, getStaffMonthlyPayroll } from './marketStaffDisplay'
import { getSquadSummary } from './squadDisplay'
import type { Club } from '../types/club.types'
import type { ScoutSearchMission } from '../types/market.types'
import type {
  MarketStatusBudget,
  MarketStatusOverview,
  PlayerNegotiationDisplay,
  PlayerNegotiationStage,
  StaffNegotiationDisplay,
  StaffNegotiationStatus,
} from '../types/market.types'

const PLAYER_STAGE_LABELS: Record<PlayerNegotiationStage, string> = {
  club_response: 'Aguardando clube',
  personal_talks: 'Tratos pessoais',
  medical_exam: 'Exame médico',
  completed: 'Concluída',
}

const STAFF_STATUS_LABELS: Record<StaffNegotiationStatus, string> = {
  negotiating: 'Negociando contrato',
  accepted: 'Aceito',
  rejected: 'Recusado',
}

const CURATED_PLAYER_NEGOTIATIONS: PlayerNegotiationDisplay[] = [
  {
    id: 'status_player_almada',
    playerName: 'Thiago "El Mago" Almada',
    age: 23,
    clubName: 'Atlanta United',
    offerValue: 28_500_000,
    stage: 'medical_exam',
    progressPercent: 85,
  },
  {
    id: 'status_player_leonardo',
    playerName: 'Marcos Leonardo',
    age: 21,
    clubName: 'SL Benfica',
    offerValue: 12_000_000,
    stage: 'club_response',
    progressPercent: 30,
  },
  {
    id: 'status_player_lino',
    playerName: 'Samuel Lino',
    age: 24,
    clubName: 'Atlético Madrid',
    offerValue: 42_500_000,
    stage: 'personal_talks',
    progressPercent: 65,
  },
  {
    id: 'status_player_murilo',
    playerName: 'Murilo Cerqueira',
    age: 27,
    clubName: 'Palmeiras',
    offerValue: 8_500_000,
    stage: 'completed',
    progressPercent: 100,
  },
  {
    id: 'status_player_endrick',
    playerName: 'Endrick',
    age: 18,
    clubName: 'Real Madrid',
    offerValue: 45_000_000,
    stage: 'personal_talks',
    progressPercent: 52,
  },
]

const CURATED_STAFF_NEGOTIATIONS: StaffNegotiationDisplay[] = [
  {
    id: 'status_staff_tenhag',
    name: 'Erik ten Hag',
    roleLabel: 'Técnico',
    status: 'negotiating',
    detail: 'Pedido: R$ 450K/mês',
    department: 'coaching',
  },
  {
    id: 'status_staff_monchi',
    name: 'Monchi',
    roleLabel: 'Olheiro chefe',
    status: 'accepted',
    detail: 'Final: R$ 120K/mês',
    department: 'scouting',
  },
  {
    id: 'status_staff_doctor',
    name: 'Dr. Hans-Wilhelm',
    roleLabel: 'Médico',
    status: 'rejected',
    detail: 'Contrato recusado',
    department: 'medical',
  },
]

function hashSeed(value: string): number {
  let hash = 0
  for (let index = 0; index < value.length; index += 1) {
    hash = (hash * 31 + value.charCodeAt(index)) >>> 0
  }
  return hash
}

const STAGES: PlayerNegotiationStage[] = [
  'club_response',
  'personal_talks',
  'medical_exam',
  'completed',
]

function listingToPlayerNegotiation(
  listingId: string,
  currentDay: number,
): PlayerNegotiationDisplay | null {
  const listing = getMarketListings(null).find((entry) => entry.id === listingId)
  if (!listing) return null

  const seed = hashSeed(`${listingId}_${Math.floor(currentDay / 7)}`)
  const stage = STAGES[seed % 3]
  const progressPercent =
    stage === 'club_response'
      ? 20 + (seed % 25)
      : stage === 'personal_talks'
        ? 45 + (seed % 30)
        : 70 + (seed % 20)

  return {
    id: `status_shortlist_${listingId}`,
    playerName: listing.name,
    age: listing.age,
    clubName: listing.clubName,
    offerValue: listing.marketValue,
    stage,
    progressPercent,
  }
}

function deriveShortlistNegotiations(
  shortlistIds: string[],
  currentDay: number,
): PlayerNegotiationDisplay[] {
  return shortlistIds
    .map((listingId) => listingToPlayerNegotiation(listingId, currentDay))
    .filter((entry): entry is PlayerNegotiationDisplay => entry !== null)
}

function mergePlayerNegotiations(
  shortlistNegotiations: PlayerNegotiationDisplay[],
): PlayerNegotiationDisplay[] {
  const merged = new Map<string, PlayerNegotiationDisplay>()

  for (const negotiation of shortlistNegotiations) {
    merged.set(negotiation.id, negotiation)
  }

  for (const negotiation of CURATED_PLAYER_NEGOTIATIONS) {
    if (merged.size >= 5) break
    if (!merged.has(negotiation.id)) {
      merged.set(negotiation.id, negotiation)
    }
  }

  return [...merged.values()].slice(0, 5)
}

function deriveHiredStaffNegotiations(hiredStaffIds: string[]): StaffNegotiationDisplay[] {
  return hiredStaffIds
    .map((listingId) => {
      const listing = getStaffMarketListingById(listingId, [])
      if (!listing) return null

      const result: StaffNegotiationDisplay = {
        id: `status_hired_staff_${listingId}`,
        name: listing.name,
        roleLabel: getStaffRoleLabel(listing.role),
        status: 'accepted',
        detail: `Final: ${formatCompactMoney(listing.salary * 4)}/mês`,
        department: listing.department as StaffNegotiationDisplay['department'],
      }
      return result
    })
    .filter((entry): entry is StaffNegotiationDisplay => entry !== null)
}

function deriveHiredScoutNegotiations(hiredScoutIds: string[]): StaffNegotiationDisplay[] {
  return hiredScoutIds
    .map((listingId) => {
      const listing = getScoutMarketListingById(listingId, [])
      if (!listing) return null

      const result: StaffNegotiationDisplay = {
        id: `status_hired_scout_${listingId}`,
        name: listing.name,
        roleLabel: listing.role === 'chief_scout' ? 'Olheiro chefe' : 'Olheiro',
        status: 'accepted',
        detail: `Final: ${formatCompactMoney(listing.monthlySalary)}/mês`,
        department: 'scouting',
      }
      return result
    })
    .filter((entry): entry is StaffNegotiationDisplay => entry !== null)
}

function deriveScoutMissionNegotiation(
  mission: ScoutSearchMission | null,
): StaffNegotiationDisplay | null {
  if (!mission) return null

  const continentLabels: Record<ScoutSearchMission['params']['continent'], string> = {
    europe: 'Europa',
    south_america: 'América do Sul',
    africa: 'África',
    north_america: 'América do Norte',
    asia: 'Ásia',
    oceania: 'Oceania',
  }

  return {
    id: `status_scout_mission_${mission.id}`,
    name: 'Busca de olheiros',
    roleLabel: 'Missão ativa',
    status: 'negotiating',
    detail: `Região: ${continentLabels[mission.params.continent]}`,
    department: 'scouting',
  }
}

function mergeStaffNegotiations(
  dynamicNegotiations: StaffNegotiationDisplay[],
): StaffNegotiationDisplay[] {
  const merged = new Map<string, StaffNegotiationDisplay>()

  for (const negotiation of dynamicNegotiations) {
    merged.set(negotiation.id, negotiation)
  }

  for (const negotiation of CURATED_STAFF_NEGOTIATIONS) {
    if (merged.size >= 3) break
    if (!merged.has(negotiation.id)) {
      merged.set(negotiation.id, negotiation)
    }
  }

  return [...merged.values()].slice(0, 3)
}

function deriveMarketBudget(club: Club, squadSummary: ReturnType<typeof getSquadSummary>): MarketStatusBudget {
  const transferLimit = Math.max(club.budget * 0.4, 250_000)
  const transferUsed = transferLimit * (0.15 + (club.reputation % 17) / 100)
  const wageLimit = Math.max(squadSummary.totalWeeklyWages * 1.15, squadSummary.totalWeeklyWages + 25_000) * 4
  const wageUsed = squadSummary.totalWeeklyWages * 4

  return {
    transferUsed,
    transferLimit,
    transferPercent: Math.round((transferUsed / transferLimit) * 100),
    wageUsed,
    wageLimit,
    wagePercent: Math.round((wageUsed / wageLimit) * 100),
  }
}

export interface DeriveMarketStatusInput {
  club: Club
  squad: Parameters<typeof getSquadSummary>[0]
  currentDay: number
  marketShortlist: string[]
  hiredMarketStaffIds: string[]
  hiredMarketScoutIds: string[]
  scoutSearchMission: ScoutSearchMission | null
}

export function deriveMarketStatusOverview(input: DeriveMarketStatusInput): MarketStatusOverview {
  const {
    club,
    squad,
    currentDay,
    marketShortlist,
    hiredMarketStaffIds,
    hiredMarketScoutIds,
    scoutSearchMission,
  } = input

  const squadSummary = getSquadSummary(squad, currentDay, club.size)
  const shortlistNegotiations = deriveShortlistNegotiations(marketShortlist, currentDay)
  const playerNegotiations = mergePlayerNegotiations(shortlistNegotiations)

  const staffDynamic = [
    deriveScoutMissionNegotiation(scoutSearchMission),
    ...deriveHiredStaffNegotiations(hiredMarketStaffIds.slice(-2)),
    ...deriveHiredScoutNegotiations(hiredMarketScoutIds.slice(-1)),
  ].filter((entry): entry is StaffNegotiationDisplay => entry !== null)

  const staffNegotiations = mergeStaffNegotiations(staffDynamic)

  const budget = deriveMarketBudget(club, squadSummary)
  const completedNegotiations =
    playerNegotiations.filter((entry) => entry.stage === 'completed').length +
    staffNegotiations.filter((entry) => entry.status === 'accepted').length

  return {
    playerNegotiations,
    staffNegotiations,
    budget,
    summary: {
      targetedPlayers: Math.max(marketShortlist.length, 14),
      completedNegotiations,
      windowDaysRemaining: getTransferWindowDaysRemaining(currentDay),
      activePlayerNegotiations: playerNegotiations.filter((entry) => entry.stage !== 'completed')
        .length,
      activeStaffNegotiations: staffNegotiations.filter((entry) => entry.status === 'negotiating')
        .length,
    },
  }
}

export function getPlayerNegotiationStageLabel(stage: PlayerNegotiationStage): string {
  return PLAYER_STAGE_LABELS[stage]
}

export function getStaffNegotiationStatusLabel(status: StaffNegotiationStatus): string {
  return STAFF_STATUS_LABELS[status]
}

export function formatStatusMoney(value: number): string {
  return formatCompactMoney(value)
}

export function formatBudgetLine(used: number, limit: number): string {
  return `${formatCompactMoney(used)} / ${formatCompactMoney(limit)}`
}

export function getStaffMonthlyBudgetSummary(
  staff: Parameters<typeof getStaffMonthlyPayroll>[0],
  clubSize: Club['size'],
): string {
  const used = getStaffMonthlyPayroll(staff)
  const limit = getStaffMonthlyBudgetLimit(clubSize)
  return `${formatCompactMoney(used)} / ${formatCompactMoney(limit)}`
}
