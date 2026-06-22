import {
  ACADEMY_ANNUAL_BUDGET_BY_SIZE,
  ACADEMY_LEVEL_BY_SIZE,
  TRIAL_INTERVAL_DAYS,
} from '../data/youthConfig'
import type { Club } from '../types/club.types'
import type { ClubAcademyState } from '../types/youth.types'

export function createDefaultAcademyState(club: Club, currentDay: number): ClubAcademyState {
  return {
    level: ACADEMY_LEVEL_BY_SIZE[club.size],
    recruitmentFocus: 'attack',
    nextTrialDay: currentDay + TRIAL_INTERVAL_DAYS,
    annualBudget: ACADEMY_ANNUAL_BUDGET_BY_SIZE[club.size],
  }
}
