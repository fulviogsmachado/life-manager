import type { Club, ClubFinancials, ExpenseType, FinancialReport, RevenueSource, Stadium } from '../../entities'

/** Constantes configuráveis de finanças. */
export const FINANCE_CONFIG = {
  fairPlayWarnThreshold: 1.15,
  fairPlaySanctionThreshold: 1.35,
  sponsorshipBaseBySize: { small: 80_000, medium: 250_000, big: 800_000 } as const,
  tvRightsBaseBySize: { small: 40_000, medium: 180_000, big: 600_000 } as const,
}

export function createEmptyFinancials(clubId: string): ClubFinancials {
  return {
    clubId,
    balance: 0,
    transferBudget: 0,
    wageBudgetCap: 0,
    wageBill: 0,
    financialReserve: 0,
    revenues: {
      sponsorship: 0,
      matchday: 0,
      membership: 0,
      tv_rights: 0,
      prize_money: 0,
      player_sales: 0,
      merchandising: 0,
      other: 0,
    },
    expenses: {
      player_wages: 0,
      staff_wages: 0,
      stadium_maintenance: 0,
      youth_academy: 0,
      training_center: 0,
      transfer_fees: 0,
      performance_bonuses: 0,
      debt_interest: 0,
      other: 0,
    },
    fairPlayRatio: 1.0,
    fairPlayWarning: false,
  }
}

export interface FinanceContext {
  club: Club
  stadium: Stadium
  finances: ClubFinancials
  /** Ocupação média 0–1. */
  attendanceRate: number
  seasonPerformanceIndex: number
}

export function calculateMonthlyRevenues(ctx: FinanceContext): Partial<Record<RevenueSource, number>> {
  const size = ctx.club.size as keyof typeof FINANCE_CONFIG.sponsorshipBaseBySize
  const repFactor = 0.7 + ctx.club.reputation / 200
  const perfFactor = 0.85 + ctx.seasonPerformanceIndex * 0.15

  const sponsorship = FINANCE_CONFIG.sponsorshipBaseBySize[size] * repFactor * perfFactor
  const tvRights = FINANCE_CONFIG.tvRightsBaseBySize[size] * repFactor
  const matchday =
    ctx.stadium.capacity *
    ctx.stadium.averageTicketPrice *
    ctx.attendanceRate *
    2 // ~2 jogos em casa/mês

  const merchandising = sponsorship * 0.08 * repFactor

  return {
    sponsorship: Math.round(sponsorship),
    tv_rights: Math.round(tvRights),
    matchday: Math.round(matchday),
    merchandising: Math.round(merchandising),
  }
}

export function calculateMonthlyExpenses(
  finances: ClubFinancials,
  stadium: Stadium,
): Partial<Record<ExpenseType, number>> {
  return {
    player_wages: finances.expenses.player_wages,
    staff_wages: finances.expenses.staff_wages,
    stadium_maintenance: stadium.maintenanceCostMonthly,
    youth_academy: Math.round(stadium.maintenanceCostMonthly * 0.4),
    training_center: Math.round(stadium.maintenanceCostMonthly * 0.35),
    debt_interest: finances.balance < 0 ? Math.round(Math.abs(finances.balance) * 0.02) : 0,
  }
}

export function applyMonthlyFinanceTick(ctx: FinanceContext): {
  finances: ClubFinancials
  report: FinancialReport
} {
  const revenues = calculateMonthlyRevenues(ctx)
  const expenses = calculateMonthlyExpenses(ctx.finances, ctx.stadium)

  const totalRevenue = sumRecord(revenues)
  const totalExpense = sumRecord(expenses)
  const net = totalRevenue - totalExpense

  const nextRevenues = { ...ctx.finances.revenues }
  const nextExpenses = { ...ctx.finances.expenses }
  for (const [k, v] of Object.entries(revenues)) {
    nextRevenues[k as RevenueSource] = (nextRevenues[k as RevenueSource] ?? 0) + (v ?? 0)
  }
  for (const [k, v] of Object.entries(expenses)) {
    nextExpenses[k as ExpenseType] = (nextExpenses[k as ExpenseType] ?? 0) + (v ?? 0)
  }

  const wageBill = nextExpenses.player_wages + nextExpenses.staff_wages
  const fairPlayRatio = wageBill > 0 ? totalRevenue / wageBill : 1

  const finances: ClubFinancials = {
    ...ctx.finances,
    balance: ctx.finances.balance + net,
    revenues: nextRevenues,
    expenses: nextExpenses,
    wageBill,
    fairPlayRatio,
    fairPlayWarning: fairPlayRatio < FINANCE_CONFIG.fairPlayWarnThreshold,
  }

  return {
    finances,
    report: {
      clubId: ctx.club.id,
      day: 0,
      netResult: net,
      revenues: revenues as Record<RevenueSource, number>,
      expenses: expenses as Record<ExpenseType, number>,
    },
  }
}

function sumRecord(rec: Partial<Record<string, number>>): number {
  return Object.values(rec).reduce<number>((a, b) => a + (b ?? 0), 0)
}

export function coachFinanceView(finances: ClubFinancials): {
  transferBudgetAvailable: number
  wageBudgetCap: number
  currentWageBill: number
} {
  return {
    transferBudgetAvailable: finances.transferBudget,
    wageBudgetCap: finances.wageBudgetCap,
    currentWageBill: finances.wageBill,
  }
}

export type FairPlaySanction = 'none' | 'warning' | 'transfer_restriction' | 'points_deduction'

export interface FairPlayAssessment {
  ratio: number
  sanction: FairPlaySanction
  transferBudgetMultiplier: number
  moralePenalty: number
}

/**
 * Fair Play Financeiro (GDD 5.1): monitora relação receita/folha e aplica sanções.
 */
export function assessFairPlay(finances: ClubFinancials): FairPlayAssessment {
  const ratio = finances.fairPlayRatio

  if (ratio >= FINANCE_CONFIG.fairPlayWarnThreshold) {
    return { ratio, sanction: 'none', transferBudgetMultiplier: 1, moralePenalty: 0 }
  }
  if (ratio >= FINANCE_CONFIG.fairPlaySanctionThreshold * 0.85) {
    return { ratio, sanction: 'warning', transferBudgetMultiplier: 0.9, moralePenalty: -2 }
  }
  if (ratio >= FINANCE_CONFIG.fairPlaySanctionThreshold * 0.7) {
    return { ratio, sanction: 'transfer_restriction', transferBudgetMultiplier: 0.5, moralePenalty: -5 }
  }
  return { ratio, sanction: 'points_deduction', transferBudgetMultiplier: 0.25, moralePenalty: -10 }
}

export function applyFairPlaySanctions(finances: ClubFinancials): ClubFinancials {
  const assessment = assessFairPlay(finances)
  return {
    ...finances,
    fairPlayWarning: assessment.sanction !== 'none',
    transferBudget: Math.round(finances.transferBudget * assessment.transferBudgetMultiplier),
  }
}
