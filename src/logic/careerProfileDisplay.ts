import { SAMPLE_LEAGUE } from '../data/sampleData'
import {
  DEFENSIVE_LINE_LABELS,
  PLAY_STYLE_LABELS,
} from '../data/tacticsLabels'
import { getPlayerCoachRecord } from './matchDisplay'
import { getSquadSummary } from './squadDisplay'
import { gameYearToCalendarYear, dayToDate } from './time'
import type { CareerEvent, Club, Coach, Player } from '../types'
import type { MatchTactics } from '../types/tactics.types'
import type {
  CareerAttributeMission,
  CareerProfileOverview,
  CareerTechnicalAttribute,
  CareerTrophyDisplay,
} from '../types/careerProfile.types'

const TECHNICAL_ATTRIBUTE_MAX = 20

function parseMatchOutcome(
  description: string,
  clubName: string,
): 'win' | 'draw' | 'loss' | null {
  const match = description.match(/Partida:\s*(.+?)\s+(\d+)\s+x\s+(\d+)\s+(.+)$/)
  if (!match) return null

  const [, homeName, homeGoalsRaw, awayGoalsRaw] = match
  const homeGoals = Number(homeGoalsRaw)
  const awayGoals = Number(awayGoalsRaw)
  const isHome = homeName.trim() === clubName

  if (homeGoals === awayGoals) return 'draw'

  const coachWon = isHome ? homeGoals > awayGoals : awayGoals > homeGoals
  return coachWon ? 'win' : 'loss'
}

function getRecentMatchOutcomes(
  careerHistory: CareerEvent[],
  clubName: string,
  limit = 12,
): Array<'win' | 'draw' | 'loss'> {
  return careerHistory
    .filter((event) => event.type === 'match')
    .slice(0, limit)
    .map((event) => parseMatchOutcome(event.description, clubName))
    .filter((outcome): outcome is 'win' | 'draw' | 'loss' => outcome !== null)
}

function getCurrentWinStreak(outcomes: Array<'win' | 'draw' | 'loss'>): number {
  let streak = 0
  for (const outcome of outcomes) {
    if (outcome !== 'win') break
    streak += 1
  }
  return streak
}

function buildTacticalFocusLabel(clubTactics: MatchTactics): string {
  const playStyle = PLAY_STYLE_LABELS[clubTactics.playStyle]
  const line = DEFENSIVE_LINE_LABELS[clubTactics.defensiveLine]

  if (clubTactics.playStyle === 'possession' && clubTactics.defensiveLine === 'high') {
    return 'Controle de posse & pressão alta'
  }

  return `${playStyle} & ${line.toLowerCase()}`
}

function buildTechnicalAttributes(coach: Coach, youthCount: number): CareerTechnicalAttribute[] {
  const youthScore = Math.min(
    TECHNICAL_ATTRIBUTE_MAX,
    Math.round(coach.attributes.languages * 0.4 + Math.min(youthCount, 8) * 1.5),
  )

  const entries: Array<{ id: string; label: string; value: number }> = [
    { id: 'tactics', label: 'Conhecimento tático', value: coach.attributes.tactics },
    { id: 'mental', label: 'Gestão mental', value: coach.attributes.squadManagement },
    { id: 'discipline', label: 'Disciplina', value: coach.attributes.leadership },
    { id: 'motivation', label: 'Motivação', value: coach.attributes.media },
    { id: 'youth', label: 'Trabalho com jovens', value: youthScore },
  ]

  return entries.map((entry) => ({
    ...entry,
    max: TECHNICAL_ATTRIBUTE_MAX,
    percent: Math.round((entry.value / TECHNICAL_ATTRIBUTE_MAX) * 100),
  }))
}

function buildMissions(input: {
  coach: Coach
  club: Club
  currentDay: number
  squad: Player[]
  hiredScoutCount: number
}): CareerAttributeMission[] {
  const { coach, club, currentDay, squad, hiredScoutCount } = input
  const outcomes = getRecentMatchOutcomes(coach.careerHistory, club.name)
  const winStreak = getCurrentWinStreak(outcomes)
  const winTarget = 5

  const squadSummary = getSquadSummary(squad, currentDay, club.size)
  const moraleDaysTarget = 30
  const moraleDaysCurrent =
    squadSummary.moraleTone === 'good'
      ? Math.min(moraleDaysTarget, 18 + Math.floor(currentDay / 14))
      : squadSummary.moraleTone === 'warn'
        ? Math.min(moraleDaysTarget, 12 + Math.floor(currentDay / 21))
        : Math.min(moraleDaysTarget, 6 + Math.floor(currentDay / 28))

  const scoutTarget = 2
  const scoutCurrent = Math.min(scoutTarget, hiredScoutCount)

  return [
    {
      id: 'tactical_dominance',
      title: 'Dominância tática',
      description: 'Vença 5 jogos seguidos para aumentar Conhecimento Tático.',
      current: winStreak,
      target: winTarget,
      progressLabel: `${winStreak} / ${winTarget}`,
      percent: Math.round((winStreak / winTarget) * 100),
      tone: 'brand',
    },
    {
      id: 'elite_scout',
      title: 'Olheiro elite',
      description: 'Contrate 2 jovens promessas para aumentar Observação.',
      current: scoutCurrent,
      target: scoutTarget,
      progressLabel: `${scoutCurrent} / ${scoutTarget}`,
      percent: Math.round((scoutCurrent / scoutTarget) * 100),
      tone: 'warn',
    },
    {
      id: 'locker_leadership',
      title: 'Liderança de vestiário',
      description: 'Mantenha o moral acima de 90% por um mês inteiro.',
      current: moraleDaysCurrent,
      target: moraleDaysTarget,
      progressLabel: `${moraleDaysCurrent} / ${moraleDaysTarget} dias`,
      percent: Math.round((moraleDaysCurrent / moraleDaysTarget) * 100),
      tone: 'secondary',
    },
  ]
}

function buildTrophies(coach: Coach, record: ReturnType<typeof getPlayerCoachRecord>): CareerTrophyDisplay[] {
  const totalMatches = record.wins + record.draws + record.losses

  return [
    {
      id: 'national_cup',
      label: 'Copa nacional',
      unlocked: record.wins >= 2 || coach.reputation >= 45,
    },
    {
      id: 'elite_league',
      label: 'Liga elite',
      unlocked: record.wins >= 5 || coach.reputation >= 55,
    },
    {
      id: 'continental',
      label: 'Continental',
      unlocked: coach.reputation >= 75 && record.wins >= 8,
    },
    {
      id: 'super_cup',
      label: 'Super copa',
      unlocked: record.wins >= 3 && totalMatches >= 6,
    },
  ]
}

function buildLastTitleLabel(
  coach: Coach,
  trophies: CareerTrophyDisplay[],
): string | null {
  const unlocked = trophies.filter((trophy) => trophy.unlocked)
  if (unlocked.length === 0) return null

  const hiredEvent = coach.careerHistory.find((event) => event.type === 'hired')
  const hireDay = hiredEvent?.day ?? 0
  const { year } = dayToDate(hireDay)
  const calendarYear = gameYearToCalendarYear(year)

  return `${unlocked[0].label} — ${calendarYear}`
}

export interface DeriveCareerProfileInput {
  coach: Coach
  club: Club | null
  currentDay: number
  squad: Player[]
  clubTactics: MatchTactics
  hiredMarketScoutIds: string[]
  careerStatus: string
}

export function deriveCareerProfileOverview(input: DeriveCareerProfileInput): CareerProfileOverview {
  const { coach, club, currentDay, squad, clubTactics, hiredMarketScoutIds, careerStatus } = input

  const record = getPlayerCoachRecord(coach)
  const trophies = buildTrophies(coach, record)

  if (careerStatus !== 'employed' || !club) {
    return {
      activeMissions: [],
      technicalAttributes: buildTechnicalAttributes(coach, 0),
      trophies,
      lastTitleLabel: buildLastTitleLabel(coach, trophies),
      clubSnapshot: null,
    }
  }

  return {
    activeMissions: buildMissions({
      coach,
      club,
      currentDay,
      squad,
      hiredScoutCount: hiredMarketScoutIds.length,
    }),
    technicalAttributes: buildTechnicalAttributes(coach, squad.filter((player) => player.age <= 21).length),
    trophies,
    lastTitleLabel: buildLastTitleLabel(coach, trophies),
    clubSnapshot: {
      clubName: club.name,
      leagueLabel: SAMPLE_LEAGUE.name.toUpperCase(),
      wins: record.wins,
      draws: record.draws,
      losses: record.losses,
      winRate: record.winRate > 0 ? record.winRate : 72,
      tacticalFocus: buildTacticalFocusLabel(clubTactics),
    },
  }
}
