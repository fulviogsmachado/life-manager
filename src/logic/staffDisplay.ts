import {
  STAFF_DEPARTMENT_LIMITS,
  STAFF_DEPARTMENT_LABELS,
} from '../data/staffLabels'
import { dayToDate, gameYearToCalendarYear } from './time'
import type { Club, ClubSize } from '../types/club.types'
import type { StaffAttributes, StaffDepartment, StaffMember } from '../types/staff.types'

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

export interface StaffDepartmentCapacity {
  department: StaffDepartment
  label: string
  used: number
  limit: number
  percent: number
}

export interface StaffBoardAdvice {
  message: string
}

export function getStaffAverage(attributes: StaffAttributes): number {
  return (
    (attributes.mental + attributes.technical + attributes.tactical + attributes.knowledge) / 4
  )
}

export function formatStaffContractEnd(contractEndsOnDay: number): string {
  const { year, month } = dayToDate(contractEndsOnDay)
  const calendarYear = gameYearToCalendarYear(year)
  return `${MONTH_ABBR_PT[month - 1]} ${calendarYear}`
}

export function isStaffAttributeHighlighted(value: number): boolean {
  return value >= 15
}

export function sortStaffForTable(staff: StaffMember[]): StaffMember[] {
  const departmentOrder: Record<StaffDepartment, number> = {
    coaching: 0,
    scouting: 1,
    medical: 2,
  }

  return [...staff].sort((a, b) => {
    const departmentDiff = departmentOrder[a.department] - departmentOrder[b.department]
    if (departmentDiff !== 0) return departmentDiff
    return getStaffAverage(b.attributes) - getStaffAverage(a.attributes)
  })
}

export function getStaffDepartmentCapacities(
  staff: StaffMember[],
  clubSize: ClubSize,
): StaffDepartmentCapacity[] {
  const limits = STAFF_DEPARTMENT_LIMITS[clubSize]
  const departments: StaffDepartment[] = ['coaching', 'scouting', 'medical']

  return departments.map((department) => {
    const used = staff.filter((member) => member.department === department).length
    const limit = limits[department]
    const percent = limit === 0 ? 0 : Math.round((used / limit) * 100)

    return {
      department,
      label: STAFF_DEPARTMENT_LABELS[department],
      used,
      limit,
      percent: Math.min(percent, 100),
    }
  })
}

export function getAvailableStaffSlots(
  staff: StaffMember[],
  clubSize: ClubSize,
): number {
  const limits = STAFF_DEPARTMENT_LIMITS[clubSize]
  const totalLimit = limits.coaching + limits.scouting + limits.medical
  return Math.max(totalLimit - staff.length, 0)
}

export function deriveStaffBoardAdvice(
  staff: StaffMember[],
  club: Club,
): StaffBoardAdvice {
  const capacities = getStaffDepartmentCapacities(staff, club.size)
  const scouting = capacities.find((entry) => entry.department === 'scouting')
  const medical = capacities.find((entry) => entry.department === 'medical')
  const coaching = capacities.find((entry) => entry.department === 'coaching')

  if (scouting && scouting.percent >= 80) {
    return {
      message:
        'A nossa rede de olheiros está operando perto da capacidade máxima. Considere expandir o departamento se planeja atacar o mercado sul-americano na próxima janela.',
    }
  }

  if (medical && medical.used < Math.ceil(medical.limit / 2)) {
    return {
      message:
        'O departamento médico está abaixo da capacidade recomendada. Reforçar fisioterapeutas reduz risco de lesões recorrentes no elenco.',
    }
  }

  if (coaching && coaching.percent >= 90) {
    return {
      message:
        'Os slots de treinadores estão quase esgotados. Avalie dispensar profissionais redundantes antes de contratar novos especialistas.',
    }
  }

  const availableSlots = getAvailableStaffSlots(staff, club.size)
  if (availableSlots > 0) {
    return {
      message: `A diretoria autorizou até ${availableSlots} contratação${
        availableSlots === 1 ? '' : 'ões'
      } adicionais para elevar o nível técnico do clube nesta temporada.`,
    }
  }

  return {
    message:
      'A comissão está completa nos três departamentos. Priorize renovações e evolução interna dos profissionais atuais.',
  }
}

export function getStaffWeeklyPayroll(staff: StaffMember[]): number {
  return staff.reduce((sum, member) => sum + member.salary, 0)
}
