import { generatePlayerAttributes } from '../logic/playerAttributes'
import { getClubById, SAMPLE_PLAYERS } from './sampleData'
import type { TransferListing } from '../types/market.types'
import type { Player, Position } from '../types'

/** Destaques globais disponíveis na janela (fora dos elencos locais de exemplo). */
export const CURATED_TRANSFER_LISTINGS: TransferListing[] = [
  {
    id: 'market_rashford',
    name: 'Marcus Rashford',
    position: 'striker',
    age: 26,
    clubId: 'market_club_man_utd',
    clubName: 'Man Utd',
    nationalityCode: 'ENG',
    marketValue: 60_500_000,
    overall: 84,
  },
  {
    id: 'market_odegaard',
    name: 'Martin Ødegaard',
    position: 'attacking_midfielder',
    age: 25,
    clubId: 'market_club_arsenal',
    clubName: 'Arsenal',
    nationalityCode: 'NOR',
    marketValue: 95_000_000,
    overall: 87,
  },
  {
    id: 'market_oblak',
    name: 'Jan Oblak',
    position: 'goalkeeper',
    age: 31,
    clubId: 'market_club_atletico',
    clubName: 'Atl. Madrid',
    nationalityCode: 'SVN',
    marketValue: 35_000_000,
    overall: 88,
  },
  {
    id: 'market_vinicius',
    name: 'Vinícius Jr.',
    position: 'left_winger',
    age: 23,
    clubId: 'market_club_real',
    clubName: 'Real Madrid',
    nationalityCode: 'BRA',
    marketValue: 150_000_000,
    overall: 90,
  },
  {
    id: 'market_endrick',
    name: 'Endrick',
    position: 'striker',
    age: 18,
    clubId: 'market_club_real',
    clubName: 'Real Madrid',
    nationalityCode: 'BRA',
    marketValue: 45_000_000,
    overall: 78,
  },
  {
    id: 'market_diaz',
    name: 'Luis Díaz',
    position: 'left_winger',
    age: 27,
    clubId: 'market_club_liverpool',
    clubName: 'Liverpool',
    nationalityCode: 'COL',
    marketValue: 72_000_000,
    overall: 85,
  },
  {
    id: 'market_lukeba',
    name: 'Castello Lukeba',
    position: 'center_back',
    age: 21,
    clubId: 'market_club_lyon',
    clubName: 'Lyon',
    nationalityCode: 'FRA',
    marketValue: 28_000_000,
    overall: 79,
  },
  {
    id: 'market_palmer',
    name: 'Cole Palmer',
    position: 'attacking_midfielder',
    age: 22,
    clubId: 'market_club_chelsea',
    clubName: 'Chelsea',
    nationalityCode: 'ENG',
    marketValue: 88_000_000,
    overall: 86,
  },
]

const NATIONALITY_CODES = ['BRA', 'ARG', 'POR', 'ESP', 'FRA', 'ITA', 'URU', 'COL'] as const

function hashSeed(value: string): number {
  let hash = 0
  for (let index = 0; index < value.length; index += 1) {
    hash = (hash * 31 + value.charCodeAt(index)) >>> 0
  }
  return hash
}

function estimateMarketValue(overall: number, age: number, position: Position): number {
  const ageFactor = age <= 23 ? 1.25 : age <= 27 ? 1.1 : age <= 30 ? 0.95 : 0.75
  const positionBoost = position === 'striker' || position === 'goalkeeper' ? 1.08 : 1
  const base = overall * overall * 12_000

  return Math.round(base * ageFactor * positionBoost)
}

function playerToListing(player: Player): TransferListing {
  const club = getClubById(player.clubId)

  return {
    id: player.id,
    name: player.name,
    position: player.position,
    age: player.age,
    clubId: player.clubId,
    clubName: club?.name ?? player.clubId,
    nationalityCode: NATIONALITY_CODES[hashSeed(player.id) % NATIONALITY_CODES.length],
    marketValue: estimateMarketValue(player.overall, player.age, player.position),
    overall: player.overall,
  }
}

/** Jogadores de outros clubes + destaques curados, excluindo o clube do técnico. */
export function buildTransferMarketListings(excludeClubId: string | null): TransferListing[] {
  const localListings = SAMPLE_PLAYERS.filter((player) => player.clubId !== excludeClubId).map(
    playerToListing,
  )

  const curated = CURATED_TRANSFER_LISTINGS.filter(
    (listing) => listing.clubId !== excludeClubId,
  )

  const merged = new Map<string, TransferListing>()
  for (const listing of [...curated, ...localListings]) {
    merged.set(listing.id, listing)
  }

  return [...merged.values()].sort(
    (a, b) => b.marketValue - a.marketValue || b.overall - a.overall,
  )
}

/** Garante atributos para jogadores curados quando necessário (futuro). */
export function getCuratedPlayerStub(listingId: string): Player | undefined {
  const listing = CURATED_TRANSFER_LISTINGS.find((entry) => entry.id === listingId)
  if (!listing) return undefined

  return {
    id: listing.id,
    name: listing.name,
    position: listing.position,
    overall: listing.overall,
    attributes: generatePlayerAttributes(listing.id, listing.position, listing.overall),
    clubId: listing.clubId,
    age: listing.age,
  }
}
