import type { ScoutMarketListing } from '../types/market.types'
import type { StaffAttributes } from '../types/staff.types'

const SCOUT_FIRST_NAMES = [
  'Bruno',
  'Liam',
  'Roberto',
  'Elena',
  'Tiago',
  'Mariana',
  'Lucas',
  'Pedro',
  'Sofia',
  'Carlos',
  'Ana',
  'Felipe',
]

const SCOUT_LAST_NAMES = [
  'Conti',
  'Vance',
  'Alvez',
  'Richter',
  'Mendes',
  'Costa',
  'Silva',
  'Rossi',
  'Garcia',
  'Schmidt',
  'Dupont',
  'Miller',
]

const SCOUT_TAGS = [
  ['Tático', 'Talento top', 'Experiente'],
  ['Análise de dados', 'Especialista base'],
  ['Técnico', 'Networker'],
  ['Juventude', 'Mercado local'],
  ['Olheiro sênior', 'Internacional'],
  ['Relacionamento', 'Descobridor'],
]

const NATIONALITIES = [
  { code: 'ITA', label: 'Itália' },
  { code: 'ENG', label: 'Inglaterra' },
  { code: 'BRA', label: 'Brasil' },
  { code: 'DEU', label: 'Alemanha' },
  { code: 'POR', label: 'Portugal' },
  { code: 'ESP', label: 'Espanha' },
  { code: 'ARG', label: 'Argentina' },
  { code: 'FRA', label: 'França' },
  { code: 'USA', label: 'EUA' },
  { code: 'COL', label: 'Colômbia' },
  { code: 'URU', label: 'Uruguai' },
  { code: 'NED', label: 'Holanda' },
] as const

function hashSeed(value: string): number {
  let hash = 0
  for (let index = 0; index < value.length; index += 1) {
    hash = (hash * 31 + value.charCodeAt(index)) >>> 0
  }
  return hash
}

function buildAttributes(seed: number, premium: boolean): StaffAttributes {
  const base = premium ? 14 : 10 + (seed % 6)

  return {
    mental: Math.min(20, base + (seed % 4)),
    technical: Math.min(20, base + ((seed >> 2) % 3)),
    tactical: Math.min(20, base - 1 + ((seed >> 3) % 4)),
    knowledge: Math.min(20, base + ((seed >> 4) % 5)),
  }
}

function buildListing(
  id: string,
  name: string,
  nationalityCode: string,
  nationalityLabel: string,
  reputationStars: number,
  monthlySalary: number,
  tags: string[],
  attributes: StaffAttributes,
  role: 'scout' | 'chief_scout' = 'scout',
): ScoutMarketListing {
  return {
    id,
    name,
    role,
    nationalityCode,
    nationalityLabel,
    reputationStars,
    monthlySalary,
    tags,
    attributes,
  }
}

export const CURATED_SCOUT_MARKET_LISTINGS: ScoutMarketListing[] = [
  buildListing(
    'market_scout_conti',
    'Bruno Conti',
    'ITA',
    'Itália',
    5,
    12_500,
    ['Tático', 'Talento top', 'Experiente'],
    { mental: 18, technical: 16, tactical: 17, knowledge: 19 },
    'chief_scout',
  ),
  buildListing(
    'market_scout_vance',
    'Liam Vance',
    'ENG',
    'Inglaterra',
    4.5,
    8_200,
    ['Análise de dados', 'Especialista base'],
    { mental: 16, technical: 17, tactical: 13, knowledge: 18 },
  ),
  buildListing(
    'market_scout_alvez',
    'Roberto Alvez',
    'BRA',
    'Brasil',
    3,
    6_400,
    ['Técnico', 'Networker'],
    { mental: 13, technical: 14, tactical: 12, knowledge: 15 },
  ),
  buildListing(
    'market_scout_richter',
    'Elena Richter',
    'DEU',
    'Alemanha',
    4.5,
    9_100,
    ['Mercado europeu', 'Relacionamento'],
    { mental: 15, technical: 15, tactical: 14, knowledge: 16 },
    'chief_scout',
  ),
]

function generateScoutListing(index: number): ScoutMarketListing {
  const seed = hashSeed(`market_scout_gen_${index}`)
  const nationality = NATIONALITIES[seed % NATIONALITIES.length]
  const firstName = SCOUT_FIRST_NAMES[(seed >> 3) % SCOUT_FIRST_NAMES.length]
  const lastName = SCOUT_LAST_NAMES[(seed >> 5) % SCOUT_LAST_NAMES.length]
  const attributes = buildAttributes(seed, seed % 5 === 0)
  const average =
    (attributes.mental + attributes.technical + attributes.tactical + attributes.knowledge) / 4
  const reputationStars = Math.min(5, Math.max(2, Math.round(average / 4)))
  const monthlySalary = 5_500 + Math.round(average) * 420 + (seed % 6) * 350
  const tags = SCOUT_TAGS[seed % SCOUT_TAGS.length]
  const role = reputationStars >= 4 && seed % 3 === 0 ? 'chief_scout' : 'scout'

  return buildListing(
    `market_scout_gen_${index}`,
    `${firstName} ${lastName}`,
    nationality.code,
    nationality.label,
    reputationStars,
    monthlySalary,
    tags,
    attributes,
    role,
  )
}

const GENERATED_SCOUT_COUNT = 8

export function buildScoutMarketListings(excludeIds: string[] = []): ScoutMarketListing[] {
  const excluded = new Set(excludeIds)
  const generated = Array.from({ length: GENERATED_SCOUT_COUNT }, (_, index) =>
    generateScoutListing(index),
  )

  return [...CURATED_SCOUT_MARKET_LISTINGS, ...generated]
    .filter((listing) => !excluded.has(listing.id))
    .sort((a, b) => b.reputationStars - a.reputationStars || b.monthlySalary - a.monthlySalary)
}

export function getScoutMarketListingById(
  listingId: string,
  excludeIds: string[] = [],
): ScoutMarketListing | undefined {
  return buildScoutMarketListings(excludeIds).find((listing) => listing.id === listingId)
}
