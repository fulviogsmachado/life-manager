/** Sessão atribuída a um dia da semana no calendário de treinos. */
export type TrainingSessionType =
  | 'rest'
  | 'recovery'
  | 'physical'
  | 'technical'
  | 'tactical'
  | 'shooting'
  | 'set_pieces'
  | 'team_cohesion'
  | 'match_prep'

export type TrainingIntensity = 'light' | 'normal' | 'heavy'

/** Foco extra de treino individual por jogador. */
export type IndividualTrainingFocus =
  | 'none'
  | 'physical'
  | 'technical'
  | 'tactical'
  | 'goalkeeping'

export interface ClubTrainingPlan {
  /** Segunda (0) até domingo (6). */
  weeklySchedule: TrainingSessionType[]
  intensity: TrainingIntensity
  individualFocus: Record<string, IndividualTrainingFocus>
}
