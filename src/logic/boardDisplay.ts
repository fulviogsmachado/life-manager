import { getMaintenanceTotal } from './infrastructureDisplay'
import { formatMoney } from './progression'
import { getSquadSummary } from './squadDisplay'
import { dayToDate, formatGameDateHeader } from './time'
import type { CareerEvent, Club, Coach, Player } from '../types'
import type { ClubAcademyState } from '../types/youth.types'
import type { ClubInfrastructure } from '../types/infrastructure.types'
import type {
  BoardConfidenceBreakdown,
  BoardFinanceSnapshot,
  BoardObjective,
  BoardObjectiveStatus,
  BoardStatusTone,
  BoardTabOverview,
} from '../types/boardTab.types'

const MONTH_ABBR = ['JAN', 'FEV', 'MAR', 'ABR', 'MAI', 'JUN', 'JUL', 'AGO', 'SET', 'OUT', 'NOV', 'DEZ'] as const

const OBJECTIVE_STATUS_LABELS: Record<BoardObjectiveStatus, string> = {
  on_track: 'No caminho',
  in_progress: 'Em progresso',
  at_risk: 'Em risco',
}

export function getBoardObjectiveStatusLabel(status: BoardObjectiveStatus): string {
  return OBJECTIVE_STATUS_LABELS[status]
}

export function getBoardObjectiveStatusClasses(status: BoardObjectiveStatus): string {
  if (status === 'on_track') {
    return 'border-[var(--color-brand)] bg-[var(--color-brand)]/10 text-[var(--color-brand)]'
  }
  if (status === 'in_progress') {
    return 'border-[var(--color-warn)] bg-[var(--color-warn)]/10 text-[var(--color-warn)]'
  }
  return 'border-[var(--color-bad)] bg-[var(--color-bad)]/10 text-[var(--color-bad)]'
}

export function getBoardStatusToneClasses(tone: BoardStatusTone): string {
  if (tone === 'good') return 'text-[var(--color-brand)]'
  if (tone === 'warn') return 'text-[var(--color-warn)]'
  if (tone === 'bad') return 'text-[var(--color-bad)]'
  return 'text-[var(--color-muted)]'
}

function clampBars(value: number): number {
  return Math.min(4, Math.max(0, Math.round(value)))
}

function getHireDay(careerHistory: CareerEvent[]): number {
  const hiredEvents = careerHistory.filter((event) => event.type === 'hired')
  if (hiredEvents.length === 0) return 0
  return hiredEvents[hiredEvents.length - 1].day
}

export function getTenureDays(careerHistory: CareerEvent[], currentDay: number): number {
  const hireDay = getHireDay(careerHistory)
  return Math.max(0, currentDay - hireDay)
}

export function formatTenureDays(days: number): string {
  return `${days} ${days === 1 ? 'DIA' : 'DIAS'}`
}

export function getNextBoardMeetingDay(
  careerHistory: CareerEvent[],
  currentDay: number,
): number {
  const hireDay = getHireDay(careerHistory)
  const anchorDay = hireDay > 0 ? hireDay : currentDay
  const pastMeetings = careerHistory
    .filter((event) => event.type === 'board_meeting' && event.day <= currentDay)
    .map((event) => event.day)

  const lastMeeting =
    pastMeetings.length > 0 ? Math.max(...pastMeetings) : anchorDay
  const interval = 28
  let nextMeeting = lastMeeting + interval

  while (nextMeeting <= currentDay) {
    nextMeeting += interval
  }

  return nextMeeting
}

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
  limit = 4,
): Array<'win' | 'draw' | 'loss'> {
  return careerHistory
    .filter((event) => event.type === 'match')
    .slice(0, limit)
    .map((event) => parseMatchOutcome(event.description, clubName))
    .filter((outcome): outcome is 'win' | 'draw' | 'loss' => outcome !== null)
}

function deriveOverallStatus(boardConfidence: number): {
  label: string
  tone: BoardStatusTone
} {
  if (boardConfidence >= 70) return { label: 'Estável', tone: 'good' }
  if (boardConfidence >= 45) return { label: 'Sob observação', tone: 'warn' }
  return { label: 'Crítico', tone: 'bad' }
}

function deriveShortTermObjectives(
  recentOutcomes: Array<'win' | 'draw' | 'loss'>,
  wageBudgetUsedPercent: number,
): BoardObjective[] {
  const winsInLastThree = recentOutcomes.slice(0, 3).filter((outcome) => outcome === 'win').length
  const matchStatus: BoardObjectiveStatus =
    winsInLastThree >= 2 ? 'on_track' : winsInLastThree === 1 ? 'in_progress' : 'at_risk'

  const wageStatus: BoardObjectiveStatus =
    wageBudgetUsedPercent <= 75
      ? 'on_track'
      : wageBudgetUsedPercent <= 90
        ? 'in_progress'
        : 'at_risk'

  return [
    {
      id: 'win-next-three',
      label: 'Vencer as próximas 3 partidas',
      horizon: 'short',
      status: matchStatus,
    },
    {
      id: 'reduce-wages',
      label: 'Reduzir folha salarial',
      horizon: 'short',
      status: wageStatus,
    },
  ]
}

function deriveMediumTermObjectives(
  reputation: number,
  academyLevel: number,
): BoardObjective[] {
  const cupStatus: BoardObjectiveStatus =
    reputation >= 55 ? 'on_track' : reputation >= 40 ? 'in_progress' : 'at_risk'

  const youthStatus: BoardObjectiveStatus =
    academyLevel >= 3.5 ? 'on_track' : academyLevel >= 2.5 ? 'in_progress' : 'at_risk'

  return [
    {
      id: 'reach-quarter-finals',
      label: 'Chegar às quartas de final',
      horizon: 'medium',
      status: cupStatus,
    },
    {
      id: 'improve-youth',
      label: 'Elevar rating da base',
      horizon: 'medium',
      status: youthStatus,
    },
  ]
}

function deriveLongTermObjective(reputation: number, boardConfidence: number): BoardObjective {
  const progressPercent = Math.min(
    100,
    Math.round(reputation * 0.45 + boardConfidence * 0.35),
  )

  return {
    id: 'win-league',
    label: 'Conquistar o campeonato',
    horizon: 'long',
    status: progressPercent >= 60 ? 'on_track' : progressPercent >= 35 ? 'in_progress' : 'at_risk',
    progressPercent,
  }
}

function deriveStrategicMessage(
  boardConfidence: number,
  wageBudgetUsedPercent: number,
  academyLevel: number,
  moraleLabel: string,
): string {
  if (boardConfidence >= 75 && wageBudgetUsedPercent <= 80) {
    return 'A diretoria elogia o crescimento comercial do trimestre. Mantenha a disciplina financeira e prepare uma resposta firme nos próximos jogos fora.'
  }

  if (wageBudgetUsedPercent >= 90) {
    return 'O conselho está preocupado com a folha salarial. Espera-se ajustes no elenco ou renegociações antes da próxima janela de transferências.'
  }

  if (academyLevel < 2.5) {
    return 'Investimentos na categoria de base são prioridade. A diretoria quer ver evolução nas peneiras e no desenvolvimento dos jovens.'
  }

  if (moraleLabel === 'Instável' || moraleLabel === 'Regular') {
    return 'A queda recente de moral do elenco será tema da próxima reunião. Liderança dentro do vestiário precisa de atenção imediata.'
  }

  return 'O panorama geral é positivo, mas a diretoria monitora de perto a sequência de resultados e o equilíbrio entre custos e desempenho.'
}

function deriveConfidenceBreakdown(
  recentOutcomes: Array<'win' | 'draw' | 'loss'>,
  wageBudgetUsedPercent: number,
  moraleTone: BoardStatusTone,
  transferBudgetUsedPercent: number,
): BoardConfidenceBreakdown {
  const winPoints = recentOutcomes.reduce(
    (sum, outcome) => sum + (outcome === 'win' ? 1 : outcome === 'draw' ? 0.5 : 0),
    0,
  )

  const moraleScore =
    moraleTone === 'good' ? 3.5 : moraleTone === 'warn' ? 2 : moraleTone === 'bad' ? 0.5 : 2

  const financialScore = 4 - Math.min(3.5, (wageBudgetUsedPercent / 100) * 4)
  const transferScore = 4 - Math.min(3.5, (transferBudgetUsedPercent / 100) * 4)

  return {
    matchResults: clampBars(winPoints),
    financialControl: clampBars(financialScore),
    squadControl: clampBars(moraleScore),
    transfers: clampBars(transferScore),
  }
}

function deriveCashFlowMonths(currentDay: number, revenue: number, costs: number): BoardFinanceSnapshot['cashFlowMonths'] {
  const { month } = dayToDate(currentDay)
  const net = Math.max(revenue - costs, revenue * 0.15)

  return Array.from({ length: 6 }, (_, index) => {
    const monthIndex = ((month - 6 + index + 12) % 12)
    const wave = 0.55 + ((index + month) % 5) * 0.08
    const isCurrent = index === 5

    return {
      label: MONTH_ABBR[monthIndex],
      value: Math.round(net * wave),
      isCurrent,
    }
  })
}

function deriveFinances(
  club: Club,
  squadSummary: ReturnType<typeof getSquadSummary>,
  academy: ClubAcademyState,
  infrastructure: ClubInfrastructure,
  currentDay: number,
  seasonMultiplier: number,
): BoardFinanceSnapshot {
  const transferBudgetTotal = Math.max(club.budget * 0.4, 250_000) * seasonMultiplier
  const transferSpent = transferBudgetTotal * (0.15 + (club.reputation % 17) / 100)
  const transferBudgetRemaining = Math.max(transferBudgetTotal - transferSpent, 0)

  const wageBudgetWeekly = Math.max(
    squadSummary.totalWeeklyWages * 1.15,
    squadSummary.totalWeeklyWages + 25_000,
  )
  const scoutingLimit = Math.max(academy.annualBudget * 0.35, 120_000) * seasonMultiplier
  const scoutingUsed = scoutingLimit * Math.min(0.85, academy.level / 5 + 0.25)

  const maintenanceMonthly = getMaintenanceTotal(infrastructure.maintenanceCosts)
  const revenue = Math.max(
    club.budget * 0.08 * seasonMultiplier + squadSummary.wageBudgetMonthly * 0.6,
    maintenanceMonthly * 2.2,
  )
  const costs =
    squadSummary.totalWeeklyWages * 4 * seasonMultiplier +
    maintenanceMonthly +
    scoutingUsed / 12

  const balanceTrendPercent = Math.round(
    (club.reputation - 50) * 0.15 + (100 - squadSummary.wageBudgetUsedPercent) * 0.08,
  )

  return {
    totalBalance: club.budget,
    balanceTrendPercent,
    transferBudgetRemaining,
    transferBudgetTotal,
    wageBudgetWeekly,
    wageBillWeekly: squadSummary.totalWeeklyWages,
    budgetLines: [
      {
        label: 'Gastos em transferências',
        used: transferSpent,
        limit: transferBudgetTotal,
        percent: Math.round((transferSpent / transferBudgetTotal) * 100),
        tone: 'brand',
      },
      {
        label: 'Folha salarial',
        used: squadSummary.totalWeeklyWages,
        limit: wageBudgetWeekly,
        percent: Math.round((squadSummary.totalWeeklyWages / wageBudgetWeekly) * 100),
        tone: 'warn',
      },
      {
        label: 'Rede de olheiros',
        used: scoutingUsed,
        limit: scoutingLimit,
        percent: Math.round((scoutingUsed / scoutingLimit) * 100),
        tone: 'secondary',
      },
    ],
    cashFlowMonths: deriveCashFlowMonths(currentDay, revenue, costs),
    revenue,
    costs,
  }
}

function deriveActiveRequests(
  wageBudgetUsedPercent: number,
  boardConfidence: number,
  academyLevel: number,
): number {
  let count = 0
  if (wageBudgetUsedPercent >= 85) count += 1
  if (boardConfidence < 55) count += 1
  if (academyLevel < 2.5) count += 1
  return count
}

function deriveMoraleInfluencerMessage(moraleLabel: string): string {
  if (moraleLabel === 'Excelente' || moraleLabel === 'Boa') {
    return 'Líderes do elenco apoiam seu estilo de gestão.'
  }
  if (moraleLabel === 'Regular') {
    return 'Alguns jogadores-chave pedem mais clareza nas rotações.'
  }
  return 'Vestiário dividido — reuniões individuais são recomendadas.'
}

export interface DeriveBoardOverviewInput {
  coach: Coach
  club: Club
  squad: Player[]
  currentDay: number
  boardConfidence: number
  academy: ClubAcademyState
  infrastructure: ClubInfrastructure
  financePeriod: 'month' | 'season'
}

export function deriveBoardOverview(input: DeriveBoardOverviewInput): BoardTabOverview {
  const {
    coach,
    club,
    squad,
    currentDay,
    boardConfidence,
    academy,
    infrastructure,
    financePeriod,
  } = input

  const squadSummary = getSquadSummary(squad, currentDay, club.size)
  const recentOutcomes = getRecentMatchOutcomes(coach.careerHistory, club.name)
  const overall = deriveOverallStatus(boardConfidence)
  const seasonMultiplier = financePeriod === 'season' ? 1 : 1 / 10

  const finances = deriveFinances(
    club,
    squadSummary,
    academy,
    infrastructure,
    currentDay,
    seasonMultiplier,
  )

  const transferUsedPercent = finances.budgetLines[0]?.percent ?? 0

  return {
    overallStatus: overall.label,
    overallStatusTone: overall.tone,
    nextMeetingDay: getNextBoardMeetingDay(coach.careerHistory, currentDay),
    tenureDays: getTenureDays(coach.careerHistory, currentDay),
    objectives: [
      ...deriveShortTermObjectives(recentOutcomes, squadSummary.wageBudgetUsedPercent),
      ...deriveMediumTermObjectives(club.reputation, academy.level),
      deriveLongTermObjective(club.reputation, boardConfidence),
    ],
    strategicMessage: deriveStrategicMessage(
      boardConfidence,
      squadSummary.wageBudgetUsedPercent,
      academy.level,
      squadSummary.moraleLabel,
    ),
    boardConfidence,
    confidenceBreakdown: deriveConfidenceBreakdown(
      recentOutcomes,
      squadSummary.wageBudgetUsedPercent,
      squadSummary.moraleTone,
      transferUsedPercent,
    ),
    squadMoraleLabel: squadSummary.moraleLabel,
    squadMoraleTone: squadSummary.moraleTone,
    squadMoraleInfluencerMessage: deriveMoraleInfluencerMessage(squadSummary.moraleLabel),
    finances,
    activeRequests: deriveActiveRequests(
      squadSummary.wageBudgetUsedPercent,
      boardConfidence,
      academy.level,
    ),
    transferMarketOpen: true,
    sponsorshipsVerified: club.reputation >= 45,
  }
}

export function formatBoardMeetingDate(day: number): string {
  return formatGameDateHeader(day).toUpperCase()
}

export function formatBoardMoney(value: number): string {
  if (value >= 1_000_000) {
    return formatMoney(value)
  }
  return formatMoney(value)
}

export function formatCompactMoney(value: number): string {
  if (value >= 1_000_000) {
    return `R$ ${(value / 1_000_000).toFixed(1).replace('.', ',')}M`
  }
  if (value >= 1_000) {
    return `R$ ${Math.round(value / 1_000)}K`
  }
  return formatMoney(value)
}

export function formatTrendPercent(value: number): string {
  const prefix = value >= 0 ? '+' : ''
  return `${prefix}${value}%`
}
