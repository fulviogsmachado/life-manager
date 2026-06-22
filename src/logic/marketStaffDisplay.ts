import { buildStaffMarketListings } from '../data/marketStaffListings'
import {
  STAFF_DEPARTMENT_LABELS,
  STAFF_ROLE_LABELS,
  getStaffRoleLabel,
} from '../data/staffLabels'
import { formatMoney } from './progression'
import {
  getStaffAverage,
  getStaffDepartmentCapacities,
  getStaffWeeklyPayroll,
} from './staffDisplay'
import type { ClubSize } from '../types/club.types'
import type {
  MarketStaffNationalityFilter,
  MarketStaffRoleFilter,
  MarketStaffSalaryFilter,
  StaffDepartmentDetail,
  StaffMarketFilters,
  StaffMarketListing,
  StaffStrategicAlert,
} from '../types/market.types'
import type { StaffDepartment, StaffMember, StaffRole } from '../types/staff.types'

export const MARKET_STAFF_PAGE_SIZE = 5

export const MARKET_STAFF_ROLE_OPTIONS: { id: MarketStaffRoleFilter; label: string }[] = [
  { id: 'all', label: 'Todos os cargos' },
  ...(Object.entries(STAFF_ROLE_LABELS) as [StaffRole, string][]).map(([id, label]) => ({
    id,
    label,
  })),
]

export const MARKET_STAFF_NATIONALITY_OPTIONS: {
  id: MarketStaffNationalityFilter
  label: string
}[] = [
  { id: 'all', label: 'Nacionalidade' },
  { id: 'BRA', label: 'Brasil' },
  { id: 'POR', label: 'Portugal' },
  { id: 'ITA', label: 'Itália' },
  { id: 'ESP', label: 'Espanha' },
  { id: 'ARG', label: 'Argentina' },
  { id: 'USA', label: 'EUA' },
  { id: 'DEU', label: 'Alemanha' },
  { id: 'FRA', label: 'França' },
  { id: 'ENG', label: 'Inglaterra' },
]

export const MARKET_STAFF_SALARY_OPTIONS: { id: MarketStaffSalaryFilter; label: string }[] = [
  { id: 'all', label: 'Salário máximo' },
  { id: '8k', label: 'Até R$ 8K/mês' },
  { id: '12k', label: 'Até R$ 12K/mês' },
  { id: '18k', label: 'Até R$ 18K/mês' },
  { id: '25k', label: 'Até R$ 25K/mês' },
]

const ROLE_BREAKDOWN_LABELS: Partial<Record<StaffRole, string>> = {
  assistant: 'Auxiliares',
  fitness_coach: 'Prep. Físicos',
  goalkeeping_coach: 'Prep. Goleiros',
  specialist: 'Especialistas',
  doctor: 'Médicos',
  physiotherapist: 'Fisioterapeutas',
  chief_scout: 'Olheiros sênior',
  scout: 'Olheiros',
  analyst: 'Analistas',
}

function getMaxMonthlySalaryLimit(filter: MarketStaffSalaryFilter): number | null {
  if (filter === 'all') return null
  if (filter === '8k') return 8_000
  if (filter === '12k') return 12_000
  if (filter === '18k') return 18_000
  return 25_000
}

export function filterStaffMarketListings(
  listings: StaffMarketListing[],
  filters: StaffMarketFilters,
): StaffMarketListing[] {
  const normalizedQuery = filters.query.trim().toLowerCase()
  const maxMonthlySalary = getMaxMonthlySalaryLimit(filters.maxSalary)

  return listings.filter((listing) => {
    if (normalizedQuery && !listing.name.toLowerCase().includes(normalizedQuery)) {
      return false
    }

    if (filters.role !== 'all' && listing.role !== filters.role) {
      return false
    }

    if (filters.nationality !== 'all' && listing.nationalityCode !== filters.nationality) {
      return false
    }

    if (maxMonthlySalary !== null && listing.salary * 4 > maxMonthlySalary) {
      return false
    }

    return true
  })
}

export function getStaffMarketListings(hiredIds: string[]): StaffMarketListing[] {
  return buildStaffMarketListings(hiredIds)
}

export function getStaffStarCount(attributes: StaffMarketListing['attributes']): number {
  const average = getStaffAverage(attributes)
  if (average >= 18) return 5
  if (average >= 16) return 4
  if (average >= 14) return 3
  if (average >= 12) return 2
  return 1
}

export function formatStaffContractLabel(contractYears: number | null): string {
  if (contractYears === null) return 'Indeterminado'
  return `${contractYears} ${contractYears === 1 ? 'Ano' : 'Anos'}`
}

export function formatStaffMonthlySalary(weeklySalary: number): string {
  return `${formatMoney(weeklySalary * 4)}/mês`
}

export function getStaffRoleToneClass(role: StaffRole): string {
  if (role === 'doctor' || role === 'physiotherapist') {
    return 'text-[var(--color-secondary)]'
  }
  if (role === 'assistant' || role === 'chief_scout') {
    return 'text-[var(--color-warn)]'
  }
  if (role === 'fitness_coach') {
    return 'text-[var(--color-brand)]'
  }
  return 'text-[var(--color-muted)]'
}

function countRoles(staff: StaffMember[], roles: StaffRole[]): number {
  return staff.filter((member) => roles.includes(member.role)).length
}

function formatRoleBreakdown(staff: StaffMember[], department: StaffDepartment): string {
  const members = staff.filter((member) => member.department === department)
  const counts = new Map<string, number>()

  for (const member of members) {
    const label = ROLE_BREAKDOWN_LABELS[member.role] ?? getStaffRoleLabel(member.role)
    counts.set(label, (counts.get(label) ?? 0) + 1)
  }

  return [...counts.entries()]
    .map(([label, count]) => `${label} (${count})`)
    .join(' · ')
}

export function getStaffDepartmentDetails(
  staff: StaffMember[],
  clubSize: ClubSize,
): StaffDepartmentDetail[] {
  const capacities = getStaffDepartmentCapacities(staff, clubSize)

  return capacities.map((capacity) => ({
    department: capacity.department,
    label:
      capacity.department === 'coaching'
        ? 'Departamento de treino'
        : capacity.department === 'medical'
          ? 'Departamento médico'
          : 'Setor de scouting',
    used: capacity.used,
    limit: capacity.limit,
    percent: capacity.percent,
    roleBreakdown: formatRoleBreakdown(staff, capacity.department) || 'Sem profissionais',
  }))
}

export function getStaffMonthlyBudgetLimit(clubSize: ClubSize): number {
  if (clubSize === 'big') return 350_000
  if (clubSize === 'medium') return 200_000
  return 80_000
}

export function getStaffMonthlyPayroll(staff: StaffMember[]): number {
  return getStaffWeeklyPayroll(staff) * 4
}

export function deriveStaffStrategicAlerts(
  staff: StaffMember[],
  clubSize: ClubSize,
): StaffStrategicAlert[] {
  const alerts: StaffStrategicAlert[] = []
  const capacities = getStaffDepartmentCapacities(staff, clubSize)
  const coaching = capacities.find((entry) => entry.department === 'coaching')
  const medical = capacities.find((entry) => entry.department === 'medical')
  const monthlyPayroll = getStaffMonthlyPayroll(staff)
  const monthlyLimit = getStaffMonthlyBudgetLimit(clubSize)

  const assistants = countRoles(staff, ['assistant', 'specialist'])
  const fitnessCoaches = countRoles(staff, ['fitness_coach'])
  const doctors = countRoles(staff, ['doctor'])

  if (coaching && coaching.percent >= 75 && fitnessCoaches <= assistants) {
    alerts.push({
      id: 'overloaded',
      tone: 'brand',
      before: 'A equipe técnica atual está ',
      emphasis: 'SOBRECARREGADA',
      after: '. A carga de treinamento está reduzindo a recuperação dos atletas.',
    })
  }

  if (doctors === 0) {
    alerts.push({
      id: 'no_doctor',
      tone: 'bad',
      before: 'Ausência de ',
      emphasis: 'MÉDICO TITULAR',
      after: ' está aumentando o tempo de DM em 15%.',
    })
  }

  if (medical && medical.used < Math.max(1, Math.ceil(medical.limit * 0.35))) {
    alerts.push({
      id: 'medical_understaffed',
      tone: 'warn',
      before: 'O ',
      emphasis: 'DEPARTAMENTO MÉDICO',
      after: ' opera abaixo da capacidade recomendada para a temporada.',
    })
  }

  if (monthlyPayroll >= monthlyLimit * 0.9) {
    alerts.push({
      id: 'budget_pressure',
      tone: 'warn',
      before: 'A folha da comissão está próxima do teto autorizado pela ',
      emphasis: 'DIRETORIA',
      after: '.',
    })
  }

  return alerts
}

export function canHireStaffListing(
  staff: StaffMember[],
  listing: StaffMarketListing,
  clubSize: ClubSize,
): { allowed: boolean; reason?: string } {
  const capacities = getStaffDepartmentCapacities(staff, clubSize)
  const departmentCapacity = capacities.find((entry) => entry.department === listing.department)

  if (!departmentCapacity || departmentCapacity.used >= departmentCapacity.limit) {
    return {
      allowed: false,
      reason: `Sem vagas em ${STAFF_DEPARTMENT_LABELS[listing.department].toLowerCase()}.`,
    }
  }

  const monthlyPayroll = getStaffMonthlyPayroll(staff) + listing.salary * 4
  const monthlyLimit = getStaffMonthlyBudgetLimit(clubSize)

  if (monthlyPayroll > monthlyLimit) {
    return {
      allowed: false,
      reason: 'Orçamento mensal da comissão insuficiente.',
    }
  }

  return { allowed: true }
}

export function listingToStaffMember(
  listing: StaffMarketListing,
  clubId: string,
  currentDay: number,
): StaffMember {
  const contractYears = listing.contractYears ?? 3

  return {
    id: crypto.randomUUID(),
    name: listing.name,
    role: listing.role,
    department: listing.department,
    attributes: listing.attributes,
    bonus: listing.bonus,
    salary: listing.salary,
    clubId,
    contractEndsOnDay: currentDay + contractYears * 365,
  }
}

export function getDepartmentBarClass(department: StaffDepartment): string {
  if (department === 'coaching') {
    return 'bg-gradient-to-r from-[var(--color-secondary)] to-[var(--color-brand)]'
  }
  if (department === 'medical') {
    return 'bg-[var(--color-secondary)]'
  }
  return 'bg-[var(--color-warn)]'
}
