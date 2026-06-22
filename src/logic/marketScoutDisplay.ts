import { buildScoutMarketListings, getScoutMarketListingById } from '../data/marketScoutListings'
import { formatMoney } from './progression'
import { getStaffDepartmentCapacities } from './staffDisplay'
import { canHireStaffListing, listingToStaffMember } from './marketStaffDisplay'
import type { ClubSize } from '../types/club.types'
import type {
  ScoutContinent,
  ScoutContinentCounts,
  ScoutMarketListing,
  ScoutMarketTip,
  ScoutPositionGroup,
  ScoutSearchMission,
  ScoutSearchParams,
  ScoutValueCap,
  StaffMarketListing,
} from '../types/market.types'
import type { CareerEvent, StaffMember } from '../types'

export const SCOUT_CONTINENT_OPTIONS: { id: ScoutContinent; label: string; shortLabel: string }[] = [
  { id: 'europe', label: 'Europa', shortLabel: 'Europa' },
  { id: 'south_america', label: 'América do Sul', shortLabel: 'S. América' },
  { id: 'africa', label: 'África', shortLabel: 'África' },
  { id: 'north_america', label: 'América do Norte', shortLabel: 'N. América' },
  { id: 'asia', label: 'Ásia', shortLabel: 'Ásia' },
  { id: 'oceania', label: 'Oceania', shortLabel: 'Oceania' },
]

export const SCOUT_POSITION_GROUPS: {
  id: ScoutPositionGroup
  label: string
}[] = [
  { id: 'goalkeeper', label: 'GOL' },
  { id: 'defender', label: 'DEF' },
  { id: 'midfielder', label: 'MEI' },
  { id: 'forward', label: 'ATA' },
]

export const SCOUT_VALUE_CAP_OPTIONS: { id: ScoutValueCap; label: string }[] = [
  { id: 'unlimited', label: 'Ilimitado' },
  { id: '5m', label: 'R$ 5M' },
  { id: '10m', label: 'R$ 10M' },
  { id: '25m', label: 'R$ 25M' },
]

export const EMPTY_SCOUT_CONTINENT_COUNTS: ScoutContinentCounts = {
  europe: 0,
  south_america: 0,
  africa: 0,
  north_america: 0,
  asia: 0,
  oceania: 0,
}

export function getScoutMarketListings(hiredIds: string[]): ScoutMarketListing[] {
  return buildScoutMarketListings(hiredIds)
}

export function getScoutStarFillStates(stars: number): Array<'full' | 'half' | 'empty'> {
  const states: Array<'full' | 'half' | 'empty'> = []
  for (let index = 1; index <= 5; index += 1) {
    if (stars >= index) states.push('full')
    else if (stars >= index - 0.5) states.push('half')
    else states.push('empty')
  }
  return states
}

export function formatScoutMonthlySalary(value: number): string {
  return formatMoney(value)
}

export function formatScoutReputation(stars: number): string {
  const full = Math.floor(stars)
  const half = stars % 1 >= 0.5
  return `${'★'.repeat(full)}${half ? '½' : ''}${'☆'.repeat(Math.max(0, 5 - full - (half ? 1 : 0)))}`
}

function scoutListingToStaffListing(listing: ScoutMarketListing): StaffMarketListing {
  return {
    id: listing.id,
    name: listing.name,
    role: listing.role,
    department: 'scouting',
    attributes: listing.attributes,
    nationalityCode: listing.nationalityCode,
    nationalityLabel: listing.nationalityLabel,
    salary: Math.round(listing.monthlySalary / 4),
    contractYears: listing.role === 'chief_scout' ? 3 : 2,
    bonus: {
      kind: listing.role === 'chief_scout' ? 'scouting_network' : 'scouting',
      value: listing.role === 'chief_scout' ? 3 : 2,
    },
  }
}

export function canHireScoutListing(
  staff: StaffMember[],
  listing: ScoutMarketListing,
  clubSize: ClubSize,
): { allowed: boolean; reason?: string } {
  return canHireStaffListing(staff, scoutListingToStaffListing(listing), clubSize)
}

export function hireScoutListingAsStaff(
  listing: ScoutMarketListing,
  clubId: string,
  currentDay: number,
): StaffMember {
  return listingToStaffMember(scoutListingToStaffListing(listing), clubId, currentDay)
}

export function deriveScoutMarketTip(
  continent: ScoutContinent,
  positionGroup: ScoutPositionGroup,
): ScoutMarketTip {
  const continentLabel =
    SCOUT_CONTINENT_OPTIONS.find((entry) => entry.id === continent)?.label ?? 'região selecionada'
  const positionLabel =
    SCOUT_POSITION_GROUPS.find((entry) => entry.id === positionGroup)?.label ?? 'MEI'

  if (continent === 'south_america') {
    return {
      continentLabel,
      message: `A equipe de olheiros sugere focar na ${continentLabel} para jovens de alto potencial. Dados históricos apontam retorno 18% acima da média nas categorias de base desta região.`,
      recommendation: `Recomendação: ${positionLabel === 'MEI' ? 'Meias' : positionLabel}`,
    }
  }

  if (continent === 'europe') {
    return {
      continentLabel,
      message: `Mercados maduros na ${continentLabel} oferecem jogadores prontos para competir, com custo elevado porém menor risco de adaptação.`,
      recommendation: `Recomendação: ${positionLabel}`,
    }
  }

  return {
    continentLabel,
    message: `Expandir a rede na ${continentLabel} diversifica o pipeline de talentos e reduz dependência de um único mercado.`,
    recommendation: `Recomendação: ${positionLabel}`,
  }
}

export function estimateScoutSearchDuration(
  params: ScoutSearchParams,
  listing: ScoutMarketListing | null,
): number {
  let duration = 14

  if (params.continent === 'south_america' || params.continent === 'north_america') {
    duration -= 1
  }
  if (params.continent === 'asia' || params.continent === 'oceania') {
    duration += 4
  }
  if (params.minPotential >= 85) duration += 3
  if (params.valueCap !== 'unlimited') duration -= 1
  if (listing && listing.reputationStars >= 4.5) duration -= 2
  if (listing && listing.reputationStars <= 3) duration += 2

  return Math.max(7, Math.min(28, duration))
}

export function canStartScoutSearch(
  staff: StaffMember[],
  clubSize: ClubSize,
  activeMission: ScoutSearchMission | null,
  params: ScoutSearchParams,
): { allowed: boolean; reason?: string } {
  if (activeMission) {
    return { allowed: false, reason: 'Já existe uma busca de olheiros em andamento.' }
  }

  if (params.ageMin > params.ageMax) {
    return { allowed: false, reason: 'Faixa etária inválida.' }
  }

  const scoutingCapacity = getStaffDepartmentCapacities(staff, clubSize).find(
    (entry) => entry.department === 'scouting',
  )

  if (!scoutingCapacity || scoutingCapacity.used === 0) {
    return {
      allowed: false,
      reason: 'Contrate ao menos um olheiro antes de iniciar a busca.',
    }
  }

  return { allowed: true }
}

export function createScoutSearchMission(
  params: ScoutSearchParams,
  currentDay: number,
  scoutListingId: string | null,
  listing: ScoutMarketListing | null,
): ScoutSearchMission {
  const duration = estimateScoutSearchDuration(params, listing)

  return {
    id: crypto.randomUUID(),
    params,
    scoutListingId,
    startDay: currentDay,
    endDay: currentDay + duration,
  }
}

export function createScoutSearchCompleteEvent(
  day: number,
  mission: ScoutSearchMission,
): CareerEvent {
  const continentLabel =
    SCOUT_CONTINENT_OPTIONS.find((entry) => entry.id === mission.params.continent)?.label ??
    'região selecionada'
  const positionLabel =
    SCOUT_POSITION_GROUPS.find((entry) => entry.id === mission.params.positionGroup)?.label ??
    'posição'

  return {
    id: crypto.randomUUID(),
    type: 'side_job',
    day,
    description: `Busca de olheiros concluída na ${continentLabel} (${positionLabel}, potencial ${mission.params.minPotential}+)`,
  }
}

export function incrementContinentCount(
  counts: ScoutContinentCounts,
  continent: ScoutContinent,
): ScoutContinentCounts {
  return {
    ...counts,
    [continent]: counts[continent] + 1,
  }
}

export function getScoutListingById(
  listingId: string,
  hiredIds: string[],
): ScoutMarketListing | undefined {
  return getScoutMarketListingById(listingId, hiredIds)
}

export function getActiveMissionProgress(
  mission: ScoutSearchMission,
  currentDay: number,
): { daysLeft: number; percent: number } {
  const total = mission.endDay - mission.startDay
  const elapsed = Math.max(0, currentDay - mission.startDay)
  const daysLeft = Math.max(0, mission.endDay - currentDay)
  const percent = total > 0 ? Math.min(100, Math.round((elapsed / total) * 100)) : 100

  return { daysLeft, percent }
}
