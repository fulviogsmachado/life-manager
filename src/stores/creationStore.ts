import { create } from 'zustand'
import type { Coach, CoachAttributes } from '../types'
import {
  ATTRIBUTE_POINTS_POOL,
  BASE_ATTRIBUTE_VALUE,
  MAX_ATTRIBUTE_AT_CREATION,
  MIN_COACH_AGE,
  NATIONALITIES,
  STARTING_BALANCE,
  STARTING_LICENSE_ID,
  STARTING_REPUTATION,
  STARTING_WEEKLY_EXPENSES,
} from '../data/creationConfig'

const initialAttributes = (): CoachAttributes => ({
  tactics: BASE_ATTRIBUTE_VALUE,
  leadership: BASE_ATTRIBUTE_VALUE,
  squadManagement: BASE_ATTRIBUTE_VALUE,
  media: BASE_ATTRIBUTE_VALUE,
  finance: BASE_ATTRIBUTE_VALUE,
  languages: BASE_ATTRIBUTE_VALUE,
})

function computePointsSpent(attributes: CoachAttributes): number {
  return (Object.keys(attributes) as (keyof CoachAttributes)[]).reduce(
    (sum, key) => sum + (attributes[key] - BASE_ATTRIBUTE_VALUE),
    0,
  )
}

interface CreationState {
  name: string
  age: number
  nationalityId: string
  attributes: CoachAttributes
  pointsSpent: () => number
  pointsRemaining: () => number
  setName: (name: string) => void
  setAge: (age: number) => void
  setNationality: (nationalityId: string) => void
  incrementAttribute: (key: keyof CoachAttributes) => void
  decrementAttribute: (key: keyof CoachAttributes) => void
  canConfirm: () => boolean
  buildCoach: () => Coach
  reset: () => void
}

export const useCreationStore = create<CreationState>((set, get) => ({
  name: '',
  age: MIN_COACH_AGE,
  nationalityId: '',
  attributes: initialAttributes(),

  pointsSpent: () => computePointsSpent(get().attributes),

  pointsRemaining: () => ATTRIBUTE_POINTS_POOL - computePointsSpent(get().attributes),

  setName: (name) => set({ name }),

  setAge: (age) => {
    if (age < MIN_COACH_AGE) return
    set({ age })
  },

  setNationality: (nationalityId) => set({ nationalityId }),

  incrementAttribute: (key) => {
    const { attributes } = get()
    const current = attributes[key]
    const pointsRemaining = ATTRIBUTE_POINTS_POOL - computePointsSpent(attributes)

    if (pointsRemaining <= 0 || current >= MAX_ATTRIBUTE_AT_CREATION) return

    set({
      attributes: {
        ...attributes,
        [key]: current + 1,
      },
    })
  },

  decrementAttribute: (key) => {
    const { attributes } = get()
    const current = attributes[key]

    if (current <= BASE_ATTRIBUTE_VALUE) return

    set({
      attributes: {
        ...attributes,
        [key]: current - 1,
      },
    })
  },

  canConfirm: () => {
    const { name, age, nationalityId, attributes } = get()
    const pointsRemaining = ATTRIBUTE_POINTS_POOL - computePointsSpent(attributes)

    return (
      name.trim().length > 0 &&
      age >= MIN_COACH_AGE &&
      nationalityId.length > 0 &&
      pointsRemaining === 0
    )
  },

  buildCoach: () => {
    const { name, age, nationalityId, attributes } = get()
    const nationality = NATIONALITIES.find((entry) => entry.id === nationalityId)

    if (!nationality) {
      throw new Error('Nacionalidade inválida ao montar o técnico.')
    }

    return {
      id: crypto.randomUUID(),
      name: name.trim(),
      age,
      nationality: nationality.id,
      nativeLanguage: nationality.nativeLanguage,
      attributes: { ...attributes },
      unlockedSkills: [STARTING_LICENSE_ID],
      personalFinances: {
        balance: STARTING_BALANCE,
        weeklyExpenses: STARTING_WEEKLY_EXPENSES,
      },
      reputation: STARTING_REPUTATION,
      currentClubId: null,
      careerHistory: [],
    }
  },

  reset: () =>
    set({
      name: '',
      age: MIN_COACH_AGE,
      nationalityId: '',
      attributes: initialAttributes(),
    }),
}))
