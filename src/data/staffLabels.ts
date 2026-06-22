import type { StaffDepartment, StaffRole } from '../types/staff.types'
import type { ClubSize } from '../types/club.types'

export const STAFF_ROLE_LABELS: Record<StaffRole, string> = {
  assistant: 'Adjunto',
  fitness_coach: 'Prep. Físico',
  goalkeeping_coach: 'Prep. de Goleiros',
  analyst: 'Analista',
  chief_scout: 'Olheiro chefe',
  scout: 'Olheiro',
  physiotherapist: 'Fisioterapeuta',
  doctor: 'Médico',
  specialist: 'Especialista',
}

export const STAFF_DEPARTMENT_LABELS: Record<StaffDepartment, string> = {
  coaching: 'Treinadores & Preparadores',
  scouting: 'Olheiros',
  medical: 'Depto. Médico',
}

export const STAFF_DEPARTMENT_BY_ROLE: Record<StaffRole, StaffDepartment> = {
  assistant: 'coaching',
  fitness_coach: 'coaching',
  goalkeeping_coach: 'coaching',
  analyst: 'scouting',
  chief_scout: 'scouting',
  scout: 'scouting',
  physiotherapist: 'medical',
  doctor: 'medical',
  specialist: 'coaching',
}

export const STAFF_DEPARTMENT_LIMITS: Record<
  ClubSize,
  Record<StaffDepartment, number>
> = {
  small: {
    coaching: 3,
    scouting: 5,
    medical: 2,
  },
  medium: {
    coaching: 6,
    scouting: 15,
    medical: 5,
  },
  big: {
    coaching: 8,
    scouting: 20,
    medical: 8,
  },
}

export const STAFF_ATTRIBUTE_LABELS = {
  mental: 'Mental',
  technical: 'Técnico',
  tactical: 'Tático',
  knowledge: 'Conhec.',
} as const

export const STAFF_ATTRIBUTE_KEYS = [
  'mental',
  'technical',
  'tactical',
  'knowledge',
] as const satisfies readonly (keyof typeof STAFF_ATTRIBUTE_LABELS)[]

export function getStaffRoleLabel(role: StaffRole): string {
  return STAFF_ROLE_LABELS[role]
}
