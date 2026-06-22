import { formatDate } from '../../lib/utils'

const WEEKDAYS = [
  'Domingo',
  'Segunda-feira',
  'Terça-feira',
  'Quarta-feira',
  'Quinta-feira',
  'Sexta-feira',
  'Sábado',
] as const

const MONTHS = [
  'janeiro',
  'fevereiro',
  'março',
  'abril',
  'maio',
  'junho',
  'julho',
  'agosto',
  'setembro',
  'outubro',
  'novembro',
  'dezembro',
] as const

const DAYS_IN_MONTH = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]

function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0
}

export function daysInMonth(month: number, year: number): number {
  if (month === 2 && isLeapYear(year)) return 29
  return DAYS_IN_MONTH[month - 1] ?? 30
}

export function addCalendarDay(day: number, month: number, year: number) {
  let nextDay = day + 1
  let nextMonth = month
  let nextYear = year

  if (nextDay > daysInMonth(nextMonth, nextYear)) {
    nextDay = 1
    nextMonth += 1
    if (nextMonth > 12) {
      nextMonth = 1
      nextYear += 1
    }
  }

  return { day: nextDay, month: nextMonth, year: nextYear }
}

export function formatDateLabel(day: number, month: number, year: number): string {
  const weekday = WEEKDAYS[new Date(year, month - 1, day).getDay()]
  return `${weekday}, ${day} de ${MONTHS[month - 1]} de ${year}`
}

export function formatShortDate(day: number, month: number, year: number): string {
  return formatDate(day, month, year)
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

export function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min
}
