import {
  createFollowingNextMatch,
  getOpponentIdFromMatch,
  MATCH_INTERVAL_DAYS,
  type NextMatch,
} from '../data/schedule'
import { getTrainingSessionOption } from '../data/trainingConfig'
import { getClubDisplayName } from './opponentTeam'
import { getLeagueDisplayName } from './officeDisplay'
import {
  dayToDate,
  gameYearToCalendarYear,
  MONTH_NAMES_PT,
} from './time'
import type { ClubTrainingPlan } from '../types/training.types'
import type { ScheduledEvent } from '../types'
import type { ScoutSearchMission } from '../types/market.types'
import type {
  CalendarDayCell,
  CalendarDayEvent,
  CalendarMonthGrid,
  CalendarNextCommitment,
  CalendarOverview,
  CalendarWorkloadStat,
} from '../types/calendar.types'

const DAYS_PER_MONTH = 30
const DAYS_PER_GAME_YEAR = 360
const WEEKDAY_OFFSET = 4

const WEEKDAY_LABELS_PT = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'] as const

const TRAINING_WEEKDAY_OFFSET = 3

export interface CalendarMonthRef {
  year: number
  month: number
}

export interface DeriveCalendarOverviewInput {
  currentDay: number
  playerClubId: string | null
  playerClubName: string | null
  nextMatch: NextMatch | null
  clubTraining: ClubTrainingPlan
  scheduledEvents: ScheduledEvent[]
  scoutSearchMission: ScoutSearchMission | null
  unreadMessages: number
  viewedMonth: CalendarMonthRef
}

export function getCalendarMonthFromDay(absoluteDay: number): CalendarMonthRef {
  const { year, month } = dayToDate(absoluteDay)
  return { year, month }
}

export function shiftCalendarMonth(
  monthRef: CalendarMonthRef,
  delta: number,
): CalendarMonthRef {
  const absoluteIndex = (monthRef.year - 1) * 12 + (monthRef.month - 1) + delta
  const year = Math.floor(absoluteIndex / 12) + 1
  const month = (absoluteIndex % 12) + 1
  return { year, month }
}

export function dateToAbsoluteDay(year: number, month: number, day: number): number {
  return (year - 1) * DAYS_PER_GAME_YEAR + (month - 1) * DAYS_PER_MONTH + (day - 1)
}

export function getMonthStartDay(monthRef: CalendarMonthRef): number {
  return dateToAbsoluteDay(monthRef.year, monthRef.month, 1)
}

export function getMonthEndDay(monthRef: CalendarMonthRef): number {
  return dateToAbsoluteDay(monthRef.year, monthRef.month, DAYS_PER_MONTH)
}

function getWeekdaySundayStart(absoluteDay: number): number {
  return (absoluteDay + WEEKDAY_OFFSET) % 7
}

function getTrainingWeekdayIndex(absoluteDay: number): number {
  return (absoluteDay + TRAINING_WEEKDAY_OFFSET) % 7
}

function getMonthLabel(monthRef: CalendarMonthRef): string {
  const calendarYear = gameYearToCalendarYear(monthRef.year)
  return `${MONTH_NAMES_PT[monthRef.month - 1]} ${calendarYear}`
}

function buildMatchEvent(
  match: NextMatch,
  playerClubId: string,
  matchIndex: number,
): CalendarDayEvent {
  const opponentId = getOpponentIdFromMatch(match, playerClubId)
  const opponentName = getClubDisplayName(opponentId)
  const isHome = match.homeClubId === playerClubId
  const isCup = matchIndex % 3 === 0

  return {
    id: `match_${match.day}_${opponentId}`,
    kind: isCup ? 'match_cup' : 'match_league',
    label: isHome ? `VS ${opponentName}` : `@ ${opponentName}`,
    shortLabel: isCup ? 'Copa' : getLeagueDisplayName().split(' ')[0],
    opponentName,
    isHome,
    isHighlighted: matchIndex === 0,
  }
}

function projectMatchesInRange(
  nextMatch: NextMatch | null,
  playerClubId: string,
  startDay: number,
  endDay: number,
): Map<number, CalendarDayEvent[]> {
  const byDay = new Map<number, CalendarDayEvent[]>()
  if (!nextMatch) return byDay

  let match: NextMatch | null = nextMatch
  let matchIndex = 0

  while (match && match.day < startDay) {
    match = createFollowingNextMatch(match.day, playerClubId, match)
    matchIndex += 1
  }

  while (match && match.day <= endDay) {
    const event = buildMatchEvent(match, playerClubId, matchIndex)
    byDay.set(match.day, [event])
    match = createFollowingNextMatch(match.day, playerClubId, match)
    matchIndex += 1
  }

  return byDay
}

function buildTrainingEvents(
  clubTraining: ClubTrainingPlan,
  startDay: number,
  endDay: number,
  matchDays: Set<number>,
): Map<number, CalendarDayEvent[]> {
  const byDay = new Map<number, CalendarDayEvent[]>()

  for (let day = startDay; day <= endDay; day += 1) {
    if (matchDays.has(day)) continue

    const sessionType = clubTraining.weeklySchedule[getTrainingWeekdayIndex(day)]
    if (!sessionType || sessionType === 'rest' || sessionType === 'recovery') continue

    const session = getTrainingSessionOption(sessionType)
    byDay.set(day, [
      {
        id: `training_${day}_${sessionType}`,
        kind: 'training',
        label: `Treino ${session.label}`,
        shortLabel: session.shortLabel,
      },
    ])
  }

  return byDay
}

function buildBoardEvents(
  monthRef: CalendarMonthRef,
  scheduledEvents: ScheduledEvent[],
  startDay: number,
  endDay: number,
): Map<number, CalendarDayEvent[]> {
  const byDay = new Map<number, CalendarDayEvent[]>()

  for (const entry of scheduledEvents) {
    if (entry.event.type !== 'board_meeting') continue
    if (entry.day < startDay || entry.day > endDay) continue

    byDay.set(entry.day, [
      {
        id: `board_${entry.day}`,
        kind: 'board',
        label: 'Diretoria',
        shortLabel: 'Diretoria',
      },
    ])
  }

  const boardDay = dateToAbsoluteDay(monthRef.year, monthRef.month, 17)
  if (boardDay >= startDay && boardDay <= endDay && !byDay.has(boardDay)) {
    byDay.set(boardDay, [
      {
        id: `board_curated_${boardDay}`,
        kind: 'board',
        label: 'Diretoria',
        shortLabel: 'Diretoria',
      },
    ])
  }

  return byDay
}

function buildScoutMissionEvents(
  mission: ScoutSearchMission | null,
  startDay: number,
  endDay: number,
): Map<number, CalendarDayEvent[]> {
  const byDay = new Map<number, CalendarDayEvent[]>()
  if (!mission) return byDay

  const missionStart = Math.max(mission.startDay, startDay)
  const missionEnd = Math.min(mission.endDay, endDay)
  if (missionStart > missionEnd) return byDay

  for (let day = missionStart; day <= missionEnd; day += 1) {
    byDay.set(day, [
      {
        id: `scout_mission_${day}`,
        kind: 'scout_mission',
        label: 'Busca de olheiros',
        shortLabel: 'Olheiros',
      },
    ])
  }

  return byDay
}

function mergeEventsByDay(
  ...sources: Map<number, CalendarDayEvent[]>[]
): Map<number, CalendarDayEvent[]> {
  const merged = new Map<number, CalendarDayEvent[]>()

  for (const source of sources) {
    for (const [day, events] of source.entries()) {
      const existing = merged.get(day) ?? []
      merged.set(day, [...existing, ...events])
    }
  }

  return merged
}

function buildMonthGrid(
  monthRef: CalendarMonthRef,
  currentDay: number,
  eventsByDay: Map<number, CalendarDayEvent[]>,
): CalendarMonthGrid {
  const monthStart = getMonthStartDay(monthRef)
  const leadingBlanks = getWeekdaySundayStart(monthStart)
  const cells: CalendarDayCell[] = []

  for (let index = 0; index < leadingBlanks; index += 1) {
    cells.push({
      absoluteDay: null,
      dayNumber: null,
      isCurrentMonth: false,
      isToday: false,
      events: [],
    })
  }

  for (let dayNumber = 1; dayNumber <= DAYS_PER_MONTH; dayNumber += 1) {
    const absoluteDay = dateToAbsoluteDay(monthRef.year, monthRef.month, dayNumber)
    cells.push({
      absoluteDay,
      dayNumber,
      isCurrentMonth: true,
      isToday: absoluteDay === currentDay,
      events: eventsByDay.get(absoluteDay) ?? [],
    })
  }

  while (cells.length % 7 !== 0) {
    cells.push({
      absoluteDay: null,
      dayNumber: null,
      isCurrentMonth: false,
      isToday: false,
      events: [],
    })
  }

  return {
    year: monthRef.year,
    month: monthRef.month,
    monthLabel: getMonthLabel(monthRef),
    weekdayLabels: [...WEEKDAY_LABELS_PT],
    cells,
  }
}

function formatCommitmentDate(absoluteDay: number): string {
  const { month, day } = dayToDate(absoluteDay)
  return `${String(day).padStart(2, '0')} ${MONTH_NAMES_PT[month - 1].slice(0, 3).toUpperCase()}`
}

function deriveNextCommitment(
  nextMatch: NextMatch | null,
  playerClubId: string | null,
  playerClubName: string | null,
): CalendarNextCommitment | null {
  if (!nextMatch || !playerClubId) return null

  const opponentId = getOpponentIdFromMatch(nextMatch, playerClubId)
  const opponentName = getClubDisplayName(opponentId)
  const isHome = nextMatch.homeClubId === playerClubId
  const competitionLabel = getLeagueDisplayName()
  const venueLabel = isHome
    ? playerClubName ?? 'Casa'
    : `${opponentName} (F)`

  return {
    opponentName,
    competitionLabel,
    stageLabel: isHome ? 'Em casa' : 'Fora de casa',
    dateLabel: formatCommitmentDate(nextMatch.day),
    timeLabel: '21:30',
    venueLabel,
    absoluteDay: nextMatch.day,
  }
}

function deriveWorkload(
  monthRef: CalendarMonthRef,
  eventsByDay: Map<number, CalendarDayEvent[]>,
): CalendarWorkloadStat[] {
  const startDay = getMonthStartDay(monthRef)
  const endDay = getMonthEndDay(monthRef)

  let matchCount = 0
  let trainingCount = 0
  let travelCount = 0

  for (let day = startDay; day <= endDay; day += 1) {
    const events = eventsByDay.get(day) ?? []
    for (const event of events) {
      if (event.kind === 'match_league' || event.kind === 'match_cup' || event.kind === 'match_friendly') {
        matchCount += 1
        if (event.isHome === false) travelCount += 1
      }
      if (event.kind === 'training') trainingCount += 1
    }
  }

  const matchCapacity = Math.max(4, Math.ceil(DAYS_PER_MONTH / MATCH_INTERVAL_DAYS))
  const trainingCapacity = Math.max(trainingCount, 12)
  const travelCapacity = Math.max(travelCount, 4)

  return [
    {
      id: 'matches',
      label: 'Jogos',
      current: matchCount,
      total: matchCapacity,
      percent: Math.round((matchCount / matchCapacity) * 100),
      tone: 'brand',
    },
    {
      id: 'training',
      label: 'Treinos',
      current: trainingCount,
      total: trainingCapacity,
      percent: Math.round((trainingCount / trainingCapacity) * 100),
      tone: 'warn',
    },
    {
      id: 'travel',
      label: 'Viagens',
      current: travelCount,
      total: travelCapacity,
      percent: Math.round((travelCount / travelCapacity) * 100),
      tone: 'secondary',
    },
  ]
}

export function deriveCalendarOverview(input: DeriveCalendarOverviewInput): CalendarOverview {
  const {
    currentDay,
    playerClubId,
    playerClubName,
    nextMatch,
    clubTraining,
    scheduledEvents,
    scoutSearchMission,
    unreadMessages,
    viewedMonth,
  } = input

  const startDay = getMonthStartDay(viewedMonth)
  const endDay = getMonthEndDay(viewedMonth)

  const matchEvents =
    playerClubId !== null
      ? projectMatchesInRange(nextMatch, playerClubId, startDay, endDay)
      : new Map<number, CalendarDayEvent[]>()

  const matchDays = new Set(matchEvents.keys())
  const trainingEvents = buildTrainingEvents(clubTraining, startDay, endDay, matchDays)
  const boardEvents = buildBoardEvents(viewedMonth, scheduledEvents, startDay, endDay)
  const scoutEvents = buildScoutMissionEvents(scoutSearchMission, startDay, endDay)

  const eventsByDay = mergeEventsByDay(matchEvents, trainingEvents, boardEvents, scoutEvents)

  return {
    grid: buildMonthGrid(viewedMonth, currentDay, eventsByDay),
    nextCommitment: deriveNextCommitment(nextMatch, playerClubId, playerClubName),
    workload: deriveWorkload(viewedMonth, eventsByDay),
    unreadMessages,
  }
}

export function getCalendarEventToneClass(kind: CalendarDayEvent['kind']): string {
  switch (kind) {
    case 'match_cup':
      return 'text-[var(--color-brand)] border-[var(--color-brand)]'
    case 'match_league':
      return 'text-[var(--color-warn,#ea580c)] border-[var(--color-warn,#ea580c)]'
    case 'match_friendly':
      return 'text-[var(--color-muted)] border-[var(--color-edge)]'
    case 'training':
      return 'text-[var(--color-warn,#fbbf24)] border-[var(--color-warn,#fbbf24)]'
    case 'board':
      return 'text-[var(--color-bad,#f87171)] border-[var(--color-bad,#f87171)]'
    case 'scout_mission':
      return 'text-[var(--color-brand)] border-[var(--color-brand)]/60'
    default:
      return 'text-[var(--color-muted)] border-[var(--color-edge)]'
  }
}

export function getCalendarLegendItems(): { kind: CalendarDayEvent['kind']; label: string; className: string }[] {
  return [
    { kind: 'match_league', label: 'Liga nacional', className: 'bg-[var(--color-warn,#ea580c)]' },
    { kind: 'match_cup', label: 'Copa continental', className: 'bg-[var(--color-brand)]' },
    { kind: 'training', label: 'Treino', className: 'bg-[var(--color-warn,#fbbf24)]' },
    { kind: 'board', label: 'Urgente', className: 'bg-[var(--color-bad,#f87171)]' },
    { kind: 'match_friendly', label: 'Amistoso', className: 'bg-[var(--color-muted)] border border-[var(--color-edge)]' },
  ]
}
