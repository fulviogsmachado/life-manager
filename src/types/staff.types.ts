export type StaffRole =
  | 'assistant'
  | 'fitness_coach'
  | 'goalkeeping_coach'
  | 'analyst'
  | 'chief_scout'
  | 'scout'
  | 'physiotherapist'
  | 'doctor'
  | 'specialist'

export type StaffDepartment = 'coaching' | 'scouting' | 'medical'

export interface StaffAttributes {
  /** 1–20 */
  mental: number
  /** 1–20 */
  technical: number
  /** 1–20 */
  tactical: number
  /** 1–20 */
  knowledge: number
}

export interface StaffMember {
  id: string
  name: string
  role: StaffRole
  department: StaffDepartment
  attributes: StaffAttributes
  bonus: {
    kind: string
    value: number
  }
  salary: number
  clubId: string
  contractEndsOnDay: number
}
