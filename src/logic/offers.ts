import { getSkillById } from './progression'
import type { Club, Coach } from '../types'

/** Folga de reputação: clubes acima disso ignoram o técnico no MVP. */
export const REPUTATION_OFFER_GAP = 30

const LICENSE_RANK: Record<string, number> = {
  license_cbf_c: 1,
  license_cbf_b: 2,
  license_cbf_a: 3,
  license_pro: 4,
}

export function coachHasLicenseForClub(coach: Coach, requiredLicenseId: string): boolean {
  const requiredRank = LICENSE_RANK[requiredLicenseId] ?? Number.MAX_SAFE_INTEGER

  return coach.unlockedSkills.some((skillId) => {
    const rank = LICENSE_RANK[skillId]
    return rank !== undefined && rank >= requiredRank
  })
}

export function isClubReputationCompatible(club: Club, coach: Coach): boolean {
  return club.reputation <= coach.reputation + REPUTATION_OFFER_GAP
}

export function generateOffers(coach: Coach, allClubs: Club[]): Club[] {
  return allClubs.filter(
    (club) =>
      coachHasLicenseForClub(coach, club.requiredLicenseId) &&
      isClubReputationCompatible(club, coach),
  )
}

export function getLicenseLabel(licenseId: string): string {
  return getSkillById(licenseId)?.name ?? licenseId
}

/** Chance de surgir proposta ao avançar o tempo estando desempregado. */
export const OFFER_CHANCE_ON_ADVANCE = 0.35

export function pickRandomOffer(offers: Club[]): Club | null {
  if (offers.length === 0) return null
  const index = Math.floor(Math.random() * offers.length)
  return offers[index] ?? null
}
