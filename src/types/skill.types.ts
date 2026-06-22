import type { CoachAttributes } from './coach.types'

export type SkillType = 'license' | 'formation' | 'language'

export interface SkillRequirements {
  attributes?: Partial<CoachAttributes>
  money?: number
  timeWeeks?: number
  prerequisiteSkillId?: string
}

export interface Skill {
  id: string
  /** Nome em PT-BR */
  name: string
  type: SkillType
  requirements: SkillRequirements
  /** Descrição do efeito em PT-BR */
  effectDescription: string
  bonus?: {
    kind: string
    value: number
  }
}
