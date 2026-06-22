export type CalendarViewMode = 'monthly' | 'weekly' | 'list'

export type CalendarEventKind =
  | 'match_league'
  | 'match_cup'
  | 'match_friendly'
  | 'training'
  | 'board'
  | 'scout_mission'
  | 'activity'

export interface CalendarDayEvent {
  id: string
  kind: CalendarEventKind
  label: string
  shortLabel?: string
  opponentName?: string
  isHome?: boolean
  isHighlighted?: boolean
}

export interface CalendarDayCell {
  absoluteDay: number | null
  dayNumber: number | null
  isCurrentMonth: boolean
  isToday: boolean
  events: CalendarDayEvent[]
}

export interface CalendarMonthGrid {
  year: number
  month: number
  monthLabel: string
  weekdayLabels: string[]
  cells: CalendarDayCell[]
}

export interface CalendarNextCommitment {
  opponentName: string
  competitionLabel: string
  stageLabel: string
  dateLabel: string
  timeLabel: string
  venueLabel: string
  absoluteDay: number
}

export interface CalendarWorkloadStat {
  id: 'matches' | 'training' | 'travel'
  label: string
  current: number
  total: number
  percent: number
  tone: 'brand' | 'warn' | 'secondary'
}

export interface CalendarOverview {
  grid: CalendarMonthGrid
  nextCommitment: CalendarNextCommitment | null
  workload: CalendarWorkloadStat[]
  unreadMessages: number
}
