export type JobOfferTier = 'elite' | 'standard' | 'development'

export interface JobOfferListItem {
  clubId: string
  clubName: string
  leagueLabel: string
  countryLabel: string
  salaryLabel: string
  budgetLabel: string
  contractYearsLabel: string
  expiresLabel: string | null
  isSelected: boolean
  isPrimaryOffer: boolean
  initials: string
  accentClass: string
}

export interface JobOfferObjective {
  id: string
  title: string
  description: string
  icon: 'trophy' | 'school' | 'wallet'
}

export interface JobOfferAssessmentBar {
  id: string
  label: string
  levelLabel: string
  percent: number
}

export interface JobOfferTransferTarget {
  id: string
  name: string
  initials: string
}

export interface JobOfferDetail {
  clubId: string
  clubName: string
  tier: JobOfferTier
  tierLabel: string | null
  venueLabel: string
  locationLabel: string
  stadiumCapacityLabel: string
  facilitiesLabel: string
  salaryShortLabel: string
  salaryMonthly: number
  objectives: JobOfferObjective[]
  assessment: JobOfferAssessmentBar[]
  transferTargets: JobOfferTransferTarget[]
  extraTransferCount: number
  initials: string
  accentClass: string
  isPrimaryOffer: boolean
  canReject: boolean
  canNegotiate: boolean
}

export interface CareerProposalsOverview {
  isEmployed: boolean
  currentClubName: string | null
  offers: JobOfferListItem[]
  selectedOffer: JobOfferDetail | null
  totalOffers: number
  showSideJobs: boolean
}
