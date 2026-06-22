export type CoachLicenseStatus = 'completed' | 'studying' | 'available' | 'locked'

export interface CoachLicensePerk {
  label: string
}

export interface CoachLicenseDisplay {
  id: string
  name: string
  description: string
  perks: CoachLicensePerk[]
  status: CoachLicenseStatus
  progressPercent: number | null
  daysRemaining: number | null
  requirementLabel: string | null
  levelRequiredLabel: string | null
  cost: number | null
  canEnroll: boolean
  disabledReason?: string
}

export type LanguageProficiencyState = 'native' | 'fluent' | 'advanced' | 'learning' | 'basic'

export interface CoachLanguageDisplay {
  id: string
  label: string
  levelLabel: string
  stars: number
  state: LanguageProficiencyState
  progressPercent: number | null
  targetLevelLabel: string | null
  monthlyInvestment: number | null
  completionLabel: string | null
  skillId: string | null
  canEnroll: boolean
  disabledReason?: string
}

export interface CareerLicensesOverview {
  licenses: CoachLicenseDisplay[]
  languages: CoachLanguageDisplay[]
  careerPoints: number
  careerFund: number
  availableLanguageCourses: number
}
