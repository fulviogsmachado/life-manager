import { generateId } from '../../utils/id'
import type { Club, ClubAIProfile, Player, TransferOffer, TransferType } from '../../entities'

export interface MarketValueInput {
  player: Player
  clubReputation: number
  contractYearsRemaining: number
}

/**
 * Valor de mercado (GDD 5.2):
 * overall, potencial, idade, contrato, moral, reputação, posição.
 */
export function calculateMarketValue(input: MarketValueInput): number {
  const { player, clubReputation, contractYearsRemaining } = input
  const ageFactor =
    player.age <= 21 ? 1.15 : player.age <= 25 ? 1.1 : player.age <= 28 ? 1.0 : player.age <= 32 ? 0.85 : 0.6
  const potentialFactor = 0.75 + player.development.potentialStars * 0.1
  const moraleFactor = 0.9 + player.morale / 500
  const repFactor = 0.85 + clubReputation / 300
  const contractFactor = contractYearsRemaining <= 0.5 ? 0.55 : contractYearsRemaining <= 1 ? 0.75 : 1.0
  const positionPremium = player.position === 'striker' ? 1.12 : player.position === 'goalkeeper' ? 0.92 : 1.0

  const base = (player.overall ** 2.2) * 8_000
  return Math.round(base * ageFactor * potentialFactor * moraleFactor * repFactor * contractFactor * positionPremium)
}

export interface OfferAcceptanceInput {
  offer: TransferOffer
  player: Player
  sellingClub: Club
  buyingClub: Club
  sellerAI: ClubAIProfile
  playerImportance: number
}

/**
 * Probabilidade de aceitação da proposta pelo clube vendedor.
 */
export function calculateOfferAcceptanceChance(input: OfferAcceptanceInput): number {
  const marketValue = input.player.marketValue
  const offerRatio = input.offer.fee / Math.max(marketValue, 1)
  const financialNeed = input.sellerAI.sellPressure * 0.15
  const importancePenalty = input.playerImportance * 0.12
  const repGap = (input.buyingClub.reputation - input.sellingClub.reputation) / 200

  let chance = 0.2
  if (offerRatio >= 1.1) chance += 0.45
  else if (offerRatio >= 0.95) chance += 0.3
  else if (offerRatio >= 0.8) chance += 0.12
  else chance -= 0.1

  chance += financialNeed + repGap - importancePenalty
  return Math.max(0.05, Math.min(0.95, chance))
}

export interface PlayerInterestInput {
  player: Player
  offer: TransferOffer
  buyingClub: Club
  projectedWeeklyWage: number
}

export function calculatePlayerInterest(input: PlayerInterestInput): number {
  const wageRatio = input.projectedWeeklyWage / Math.max(input.player.contract.weeklyWage, 1)
  const repBonus = input.buyingClub.reputation / 200
  const moraleFactor = input.player.morale / 100
  const interest = 0.35 + (wageRatio - 1) * 0.25 + repBonus - (1 - moraleFactor) * 0.1
  return Math.max(0.05, Math.min(0.98, interest))
}

export function createTransferOffer(params: {
  type: TransferType
  player: Player
  fromClubId: string
  toClubId: string
  fee: number
  weeklyWage: number
  contractYears: number
  day: number
  acceptanceChance: number
}): TransferOffer {
  return {
    id: generateId(),
    type: params.type,
    playerId: params.player.id,
    fromClubId: params.fromClubId,
    toClubId: params.toClubId,
    fee: params.fee,
    weeklyWage: params.weeklyWage,
    contractYears: params.contractYears,
    status: 'pending',
    successProbability: params.acceptanceChance,
    createdDay: params.day,
  }
}

export function desiredWeeklyWage(player: Player, buyingClubReputation: number): number {
  const base = player.contract.weeklyWage
  const upgrade = 1 + buyingClubReputation / 300 + player.development.potentialStars * 0.04
  return Math.round(base * upgrade)
}
