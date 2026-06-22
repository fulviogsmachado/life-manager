/** Ano civil de início da carreira (dia 0 = 1 de janeiro deste ano). */
export const GAME_START_CALENDAR_YEAR = 2026

/** Dias por semana no calendário do jogo. */
export const DAYS_PER_WEEK = 7

/** Dias por ano no calendário do jogo. */
export const DAYS_PER_YEAR = 365

/** Meses simplificados com 30 dias cada (12 × 30 = 360; o restante fica no último mês). */
const DAYS_PER_MONTH = 30
const MONTHS_PER_YEAR = 12
const DAYS_PER_GAME_YEAR = DAYS_PER_MONTH * MONTHS_PER_YEAR

export interface GameDate {
  year: number
  month: number
  day: number
}

/**
 * Converte o dia absoluto em data legível.
 * Dia 0 = 1 de janeiro de 2026 (meses fixos de 30 dias por simplicidade).
 */
export function dayToDate(absoluteDay: number): GameDate {
  const year = Math.floor(absoluteDay / DAYS_PER_GAME_YEAR) + 1
  const dayOfYear = absoluteDay % DAYS_PER_GAME_YEAR
  const month = Math.floor(dayOfYear / DAYS_PER_MONTH) + 1
  const day = (dayOfYear % DAYS_PER_MONTH) + 1

  return { year, month, day }
}

/** Converte o ano interno do jogo (1, 2, 3…) para ano civil (2026, 2027…). */
export function gameYearToCalendarYear(gameYear: number): number {
  return GAME_START_CALENDAR_YEAR + gameYear - 1
}

export function formatGameDate(absoluteDay: number): string {
  const { year, month, day } = dayToDate(absoluteDay)
  const dayLabel = String(day).padStart(2, '0')
  const monthLabel = String(month).padStart(2, '0')
  const calendarYear = gameYearToCalendarYear(year)

  return `${dayLabel}/${monthLabel}/${calendarYear}`
}

const MONTH_ABBR_PT = [
  'JAN',
  'FEV',
  'MAR',
  'ABR',
  'MAI',
  'JUN',
  'JUL',
  'AGO',
  'SET',
  'OUT',
  'NOV',
  'DEZ',
] as const

/** Formato compacto para o topo do escritório (ex: 12 SET 2026). */
export function formatGameDateHeader(absoluteDay: number): string {
  const { year, month, day } = dayToDate(absoluteDay)
  const calendarYear = gameYearToCalendarYear(year)
  return `${day} ${MONTH_ABBR_PT[month - 1]} ${calendarYear}`
}

export const MONTH_NAMES_PT = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
] as const

/** Formato longo para o header (ex: 01 janeiro 2026). */
export function formatGameDateLong(absoluteDay: number): string {
  const { year, month, day } = dayToDate(absoluteDay)
  const dayLabel = String(day).padStart(2, '0')
  const calendarYear = gameYearToCalendarYear(year)
  const monthName = MONTH_NAMES_PT[month - 1].toLowerCase()
  return `${dayLabel} ${monthName} ${calendarYear}`
}

/**
 * @param initialAge Idade do técnico no dia 0 da carreira.
 */
export function ageAt(initialAge: number, absoluteDay: number): number {
  return initialAge + Math.floor(absoluteDay / DAYS_PER_YEAR)
}

export function yearsElapsedBetween(fromDay: number, toDay: number): number {
  if (toDay <= fromDay) return 0
  return Math.floor(toDay / DAYS_PER_YEAR) - Math.floor(fromDay / DAYS_PER_YEAR)
}
