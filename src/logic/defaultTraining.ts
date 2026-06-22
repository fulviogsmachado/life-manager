import type { ClubTrainingPlan } from '../types/training.types'

export function createDefaultTrainingPlan(): ClubTrainingPlan {
  return {
    weeklySchedule: [
      'physical',
      'technical',
      'tactical',
      'physical',
      'team_cohesion',
      'rest',
      'recovery',
    ],
    intensity: 'normal',
    individualFocus: {},
  }
}
