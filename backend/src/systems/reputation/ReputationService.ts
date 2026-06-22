import type { Club, Coach, Player } from '../../entities'

export type ReputationEvent =
  | { type: 'title_national'; delta: number }
  | { type: 'title_continental'; delta: number }
  | { type: 'relegation'; delta: number }
  | { type: 'financial_crisis'; delta: number }
  | { type: 'star_player'; delta: number }
  | { type: 'scandal'; delta: number }
  | { type: 'great_season'; delta: number }

const CLUB_REP_DELTAS: Record<ReputationEvent['type'], number> = {
  title_national: 12,
  title_continental: 25,
  relegation: -18,
  financial_crisis: -10,
  star_player: 6,
  scandal: -14,
  great_season: 8,
}

const COACH_REP_DELTAS: Record<ReputationEvent['type'], number> = {
  title_national: 80,
  title_continental: 150,
  relegation: -60,
  financial_crisis: -15,
  star_player: 15,
  scandal: -25,
  great_season: 40,
}

export function applyClubReputationEvent(club: Club, event: ReputationEvent): Club {
  const delta = CLUB_REP_DELTAS[event.type] * (event.delta / 100 || 1)
  return { ...club, reputation: clamp(club.reputation + delta, 0, 100) }
}

export function applyCoachReputationEvent(coach: Coach, event: ReputationEvent): Coach {
  const delta = COACH_REP_DELTAS[event.type] * (event.delta / 100 || 1)
  return { ...coach, reputation: clamp(coach.reputation + delta, 0, 1000) }
}

export function sponsorshipMultiplier(reputation: number): number {
  return 0.75 + reputation / 200
}

export function transferAttractionBonus(clubReputation: number, player: Player): number {
  return (clubReputation - player.reputation) / 100
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v))
}
