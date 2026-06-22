import type { ClubSize } from '../types/club.types'
import type { RecruitmentFocus } from '../types/youth.types'

export const RECRUITMENT_FOCUS_OPTIONS: {
  id: RecruitmentFocus
  label: string
}[] = [
  { id: 'attack', label: 'Ataque' },
  { id: 'defense', label: 'Defesa' },
  { id: 'midfield', label: 'Meio-campo' },
  { id: 'goalkeeper', label: 'Goleiro' },
]

export const ACADEMY_CAPACITY_BY_SIZE: Record<ClubSize, number> = {
  small: 15,
  medium: 25,
  big: 35,
}

export const ACADEMY_LEVEL_BY_SIZE: Record<ClubSize, number> = {
  small: 2.5,
  medium: 3.5,
  big: 4.5,
}

export const ACADEMY_ANNUAL_BUDGET_BY_SIZE: Record<ClubSize, number> = {
  small: 600_000,
  medium: 1_200_000,
  big: 2_500_000,
}

export const ACADEMY_UPGRADE_COST = 4_500_000

export const TRIAL_INTERVAL_DAYS = 45

export function getRecruitmentFocusLabel(focus: RecruitmentFocus): string {
  return RECRUITMENT_FOCUS_OPTIONS.find((option) => option.id === focus)?.label ?? focus
}
