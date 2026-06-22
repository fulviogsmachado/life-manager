export const BASE_ATTRIBUTE_VALUE = 5
export const ATTRIBUTE_POINTS_POOL = 12
export const MAX_ATTRIBUTE_AT_CREATION = 10
export const MIN_COACH_AGE = 18
export const STARTING_BALANCE = 10000
export const STARTING_WEEKLY_EXPENSES = 1500
export const STARTING_REPUTATION = 10
export const STARTING_LICENSE_ID = 'license_cbf_c'

export interface NationalityOption {
  id: string
  label: string
  nativeLanguage: string
}

export const NATIONALITIES: NationalityOption[] = [
  { id: 'br', label: 'Brasil', nativeLanguage: 'pt' },
  { id: 'ar', label: 'Argentina', nativeLanguage: 'es' },
  { id: 'pt', label: 'Portugal', nativeLanguage: 'pt' },
  { id: 'es', label: 'Espanha', nativeLanguage: 'es' },
  { id: 'it', label: 'Itália', nativeLanguage: 'it' },
  { id: 'fr', label: 'França', nativeLanguage: 'fr' },
]
