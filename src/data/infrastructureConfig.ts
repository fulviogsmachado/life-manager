import type { ClubSize } from '../types/club.types'

export const STADIUM_RANK_BY_SIZE: Record<ClubSize, string> = {
  small: 'C',
  medium: 'A',
  big: 'S',
}

export const STADIUM_CAPACITY_BY_SIZE: Record<ClubSize, { current: number; max: number }> = {
  small: { current: 12_000, max: 15_000 },
  medium: { current: 45_000, max: 50_000 },
  big: { current: 55_000, max: 60_000 },
}

export const MAINTENANCE_COSTS_BY_SIZE: Record<
  ClubSize,
  { stadium: number; trainingCenter: number; other: number }
> = {
  small: { stadium: 120_000, trainingCenter: 45_000, other: 20_000 },
  medium: { stadium: 450_000, trainingCenter: 125_000, other: 45_000 },
  big: { stadium: 720_000, trainingCenter: 210_000, other: 80_000 },
}

export const YOUTH_LODGING_BY_SIZE: Record<ClubSize, number> = {
  small: 12,
  medium: 24,
  big: 36,
}
