import type { CoachAttributes } from './coach.types'

export type StudyAttributePayload = { attributeKey: keyof CoachAttributes }
export type UnlockSkillPayload = { skillId: string }
export type SideJobPayload = { sideJobId: string }

export type PendingActivity =
  | {
      kind: 'study_attribute'
      payload: StudyAttributePayload
      finishesOnDay: number
    }
  | {
      kind: 'unlock_skill'
      payload: UnlockSkillPayload
      finishesOnDay: number
    }
  | {
      kind: 'side_job'
      payload: SideJobPayload
      finishesOnDay: number
    }
