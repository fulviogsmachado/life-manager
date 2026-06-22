import { STAFF_DEPARTMENT_BY_ROLE } from './staffLabels'
import type { StaffMarketListing } from '../types/market.types'
import type { StaffAttributes, StaffRole } from '../types/staff.types'

const NATIONALITIES = [
  { code: 'BRA', label: 'Brasil' },
  { code: 'POR', label: 'Portugal' },
  { code: 'ITA', label: 'Itália' },
  { code: 'ESP', label: 'Espanha' },
  { code: 'ARG', label: 'Argentina' },
  { code: 'USA', label: 'EUA' },
  { code: 'DEU', label: 'Alemanha' },
  { code: 'FRA', label: 'França' },
  { code: 'ENG', label: 'Inglaterra' },
  { code: 'URU', label: 'Uruguai' },
  { code: 'COL', label: 'Colômbia' },
] as const

const FIRST_NAMES = [
  'Ricardo',
  'Bruno',
  'Sarah',
  'Hans',
  'Tiago',
  'Mariana',
  'Lucas',
  'Elena',
  'Pedro',
  'Sofia',
  'Felipe',
  'Ana',
  'Carlos',
  'Julia',
  'Miguel',
  'Laura',
]

const LAST_NAMES = [
  'Menezes',
  'Conti',
  'Jenkins',
  'Mueller',
  'Alves',
  'Costa',
  'Silva',
  'Rossi',
  'Garcia',
  'Schmidt',
  'Dupont',
  'Miller',
  'Santos',
  'Oliveira',
  'Fernandes',
  'Lima',
]

const MARKET_ROLES: StaffRole[] = [
  'assistant',
  'fitness_coach',
  'goalkeeping_coach',
  'specialist',
  'doctor',
  'physiotherapist',
  'chief_scout',
  'scout',
  'analyst',
]

function hashSeed(value: string): number {
  let hash = 0
  for (let index = 0; index < value.length; index += 1) {
    hash = (hash * 31 + value.charCodeAt(index)) >>> 0
  }
  return hash
}

function weeklyFromMonthly(monthly: number): number {
  return Math.round(monthly / 4)
}

function buildListing(
  id: string,
  name: string,
  role: StaffRole,
  nationalityCode: string,
  nationalityLabel: string,
  attributes: StaffAttributes,
  monthlySalary: number,
  contractYears: number | null,
  bonusKind: string,
  bonusValue: number,
): StaffMarketListing {
  return {
    id,
    name,
    role,
    department: STAFF_DEPARTMENT_BY_ROLE[role],
    attributes,
    nationalityCode,
    nationalityLabel,
    salary: weeklyFromMonthly(monthlySalary),
    contractYears,
    bonus: { kind: bonusKind, value: bonusValue },
  }
}

export const CURATED_STAFF_MARKET_LISTINGS: StaffMarketListing[] = [
  buildListing(
    'market_staff_menezes',
    'Dr. Ricardo Menezes',
    'doctor',
    'BRA',
    'Brasil',
    { mental: 17, technical: 16, tactical: 8, knowledge: 18 },
    12_500,
    2,
    'injury_prevention',
    2,
  ),
  buildListing(
    'market_staff_conti',
    'Bruno Conti',
    'assistant',
    'ITA',
    'Itália',
    { mental: 18, technical: 17, tactical: 18, knowledge: 17 },
    18_000,
    3,
    'tactics_support',
    3,
  ),
  buildListing(
    'market_staff_jenkins',
    'Sarah Jenkins',
    'fitness_coach',
    'USA',
    'EUA',
    { mental: 14, technical: 16, tactical: 10, knowledge: 12 },
    9_200,
    1,
    'fitness',
    2,
  ),
  buildListing(
    'market_staff_mueller',
    'Hans Mueller',
    'physiotherapist',
    'DEU',
    'Alemanha',
    { mental: 15, technical: 17, tactical: 7, knowledge: 14 },
    11_000,
    2,
    'recovery',
    2,
  ),
  buildListing(
    'market_staff_alves',
    'Tiago Alves',
    'chief_scout',
    'POR',
    'Portugal',
    { mental: 12, technical: 13, tactical: 11, knowledge: 15 },
    6_500,
    null,
    'scouting_network',
    2,
  ),
]

function generateStaffAttributes(seed: number, role: StaffRole): StaffAttributes {
  const base = 10 + (seed % 8)
  const boost = role === 'doctor' || role === 'chief_scout' ? 2 : 1

  return {
    mental: Math.min(20, base + boost + (seed % 3)),
    technical: Math.min(20, base + (seed % 4)),
    tactical: Math.min(20, base - 1 + (seed % 3)),
    knowledge: Math.min(20, base + (seed % 5)),
  }
}

function generateMarketStaffListing(index: number): StaffMarketListing {
  const seed = hashSeed(`market_staff_gen_${index}`)
  const role = MARKET_ROLES[seed % MARKET_ROLES.length]
  const nationality = NATIONALITIES[seed % NATIONALITIES.length]
  const firstName = FIRST_NAMES[(seed >> 3) % FIRST_NAMES.length]
  const lastName = LAST_NAMES[(seed >> 5) % LAST_NAMES.length]
  const attributes = generateStaffAttributes(seed, role)
  const average =
    (attributes.mental + attributes.technical + attributes.tactical + attributes.knowledge) / 4
  const monthlySalary = 6_000 + Math.round(average) * 650 + (seed % 5) * 400
  const contractYears = seed % 7 === 0 ? null : 1 + (seed % 3)

  return buildListing(
    `market_staff_gen_${index}`,
    `${firstName} ${lastName}`,
    role,
    nationality.code,
    nationality.label,
    attributes,
    monthlySalary,
    contractYears,
    role === 'doctor' ? 'injury_prevention' : role === 'scout' ? 'scouting' : 'support',
    1 + (seed % 3),
  )
}

const GENERATED_STAFF_COUNT = 59

export function buildStaffMarketListings(excludeIds: string[] = []): StaffMarketListing[] {
  const excluded = new Set(excludeIds)
  const generated = Array.from({ length: GENERATED_STAFF_COUNT }, (_, index) =>
    generateMarketStaffListing(index),
  )

  return [...CURATED_STAFF_MARKET_LISTINGS, ...generated]
    .filter((listing) => !excluded.has(listing.id))
    .sort((a, b) => {
      const avgA =
        a.attributes.mental + a.attributes.technical + a.attributes.tactical + a.attributes.knowledge
      const avgB =
        b.attributes.mental + b.attributes.technical + b.attributes.tactical + b.attributes.knowledge
      return avgB - avgA || a.name.localeCompare(b.name)
    })
}

export function getStaffMarketListingById(
  listingId: string,
  excludeIds: string[] = [],
): StaffMarketListing | undefined {
  return buildStaffMarketListings(excludeIds).find((listing) => listing.id === listingId)
}
