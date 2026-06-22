import type { CoachAttributes } from './coach.types'

export type CareerMasterclassTier = 'basic' | 'advanced' | 'expert'

export type CareerMasterclassCategory = 'tactical' | 'development' | 'mental'

export type CareerMasterclassTone = 'brand' | 'warn' | 'neutral'

export interface CareerAttributeUpgradeRow {
  key: keyof CoachAttributes
  label: string
  level: number
  percent: number
  upgradeCostMoney: number
  upgradeCostPoints: number
  canUpgrade: boolean
  disabledReason?: string
}

export interface CareerMasterclassDisplay {
  id: string
  title: string
  tier: CareerMasterclassTier
  tierLabel: string
  category: CareerMasterclassCategory
  categoryLabel: string
  cost: number
  weeks: number
  bonusLabel: string
  description: string
  tone: CareerMasterclassTone
  skillId?: string
  canEnroll: boolean
  enrolled: boolean
  disabledReason?: string
}

export interface CareerCoursesOverview {
  careerPoints: number
  careerFund: number
  attributeRows: CareerAttributeUpgradeRow[]
  masterclasses: CareerMasterclassDisplay[]
  availableSpecializations: number
  activeStudyLabel: string | null
  activeStudyProgress: number | null
}
