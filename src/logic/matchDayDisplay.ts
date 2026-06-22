import { getLeagueDisplayName } from './officeDisplay'
import type { PreparedMatchSession } from './matchSession'
import { dayToDate, gameYearToCalendarYear, MONTH_NAMES_PT } from './time'
import type { MatchEvent } from '../types'

export function formatMatchDayDate(absoluteDay: number): string {
  const { year, month, day } = dayToDate(absoluteDay)
  const monthAbbr = MONTH_NAMES_PT[month - 1].slice(0, 3).toUpperCase()
  const calendarYear = gameYearToCalendarYear(year)
  return `${String(day).padStart(2, '0')} ${monthAbbr} ${calendarYear}`
}

export function getMatchDayHeader(session: PreparedMatchSession): {
  subtitle: string
  dateLabel: string
} {
  const round = Math.max(1, Math.floor(session.currentDay / 7) + 1)

  return {
    subtitle: `Rodada ${round} - ${getLeagueDisplayName()}`.toUpperCase(),
    dateLabel: formatMatchDayDate(session.nextMatch.day),
  }
}

export type TimelineEventKind = 'goal' | 'card' | 'sub' | 'other'

export function getTimelineEventKind(event: MatchEvent): TimelineEventKind {
  if (event.type === 'goal') return 'goal'

  const normalized = event.description.toLowerCase()
  if (normalized.includes('cartão') || normalized.includes('amarelo') || normalized.includes('vermelho')) {
    return 'card'
  }
  if (normalized.includes('substitu')) return 'sub'
  return 'other'
}

export function getGoalScorerIds(events: MatchEvent[]): Set<string> {
  const ids = new Set<string>()
  for (const event of events) {
    if (event.type === 'goal' && event.scorerPlayerId) {
      ids.add(event.scorerPlayerId)
    }
  }
  return ids
}

export function formatLiveClock(displayMinute: number, liveSeconds: number, isLive: boolean): string {
  const seconds = String(liveSeconds % 60).padStart(2, '0')
  const clock = `${displayMinute}:${seconds}`
  return isLive ? `${clock} ao vivo` : `${displayMinute}'`
}
