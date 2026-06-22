import type { Club, ClubSize } from '../types'

/** Salário mensal por porte de clube (valores ajustáveis). */
export const SALARY_SMALL_CLUB = 8_000
export const SALARY_MEDIUM_CLUB = 25_000
export const SALARY_BIG_CLUB = 80_000

const SALARY_BY_SIZE: Record<ClubSize, number> = {
  small: SALARY_SMALL_CLUB,
  medium: SALARY_MEDIUM_CLUB,
  big: SALARY_BIG_CLUB,
}

export const CLUB_SIZE_LABELS: Record<ClubSize, string> = {
  small: 'Pequeno',
  medium: 'Médio',
  big: 'Grande',
}

export function salaryForClub(club: Club): number {
  return SALARY_BY_SIZE[club.size]
}

export function weeklySalaryFromMonthly(monthlySalary: number): number {
  return monthlySalary / 4
}
