import { attributeStudyCost } from '../data/studyConfig'
import { SKILLS } from '../data/skills'
import { canStudyAttribute, canUnlockSkill, isSkillUnlocked } from './progression'
import type { Coach, PendingActivity } from '../types'
import type {
  CareerAttributeUpgradeRow,
  CareerCoursesOverview,
  CareerMasterclassDisplay,
} from '../types/careerCourses.types'

const ATTRIBUTE_ROWS: {
  key: keyof Coach['attributes']
  label: string
}[] = [
  { key: 'tactics', label: 'Poder ofensivo' },
  { key: 'leadership', label: 'Defesa tática' },
  { key: 'squadManagement', label: 'Motivação dos jogadores' },
  { key: 'finance', label: 'Condicionamento físico' },
  { key: 'media', label: 'Análise técnica' },
]

const TIER_LABELS = {
  basic: 'Básico',
  advanced: 'Avançado',
  expert: 'Expert',
} as const

const CATEGORY_LABELS = {
  tactical: 'Tático',
  development: 'Desenvolvimento',
  mental: 'Mental',
} as const

const CURATED_MASTERCLASSES: Omit<
  CareerMasterclassDisplay,
  'canEnroll' | 'enrolled' | 'disabledReason'
>[] = [
  {
    id: 'gegenpressing',
    title: 'Masterclass em Gegenpressing',
    tier: 'expert',
    tierLabel: TIER_LABELS.expert,
    category: 'tactical',
    categoryLabel: CATEGORY_LABELS.tactical,
    cost: 12_500,
    weeks: 3,
    bonusLabel: '+5 IQ tático',
    description:
      'Domine a recuperação imediata. Aumenta o desgaste do adversário e reduz o tempo de transição após perder a posse.',
    tone: 'brand',
    skillId: 'formation_433',
  },
  {
    id: 'youth_development_3',
    title: 'Desenvolvimento de jovens — Nível 3',
    tier: 'advanced',
    tierLabel: TIER_LABELS.advanced,
    category: 'development',
    categoryLabel: CATEGORY_LABELS.development,
    cost: 8_200,
    weeks: 5,
    bonusLabel: '+8 rating de jovens',
    description:
      'Metodologia avançada de scouting e crescimento. Melhora a identificação de talentos e o ritmo de evolução sub-21.',
    tone: 'warn',
    skillId: 'formation_442',
  },
  {
    id: 'media_pressure',
    title: 'Mídia e gestão de pressão',
    tier: 'basic',
    tierLabel: TIER_LABELS.basic,
    category: 'mental',
    categoryLabel: CATEGORY_LABELS.mental,
    cost: 3_500,
    weeks: 1,
    bonusLabel: '+3 mental',
    description:
      'Aprenda a navegar o escrutínio do futebol de elite. Reduz penalidades de moral após derrotas na imprensa.',
    tone: 'neutral',
    skillId: 'language_es',
  },
]

function attributeToLevel(value: number): number {
  return Math.round((value / 20) * 100)
}

function moneyToPoints(value: number): number {
  return Math.round(value / 10)
}

function deriveCareerPoints(coach: Coach): number {
  return Math.floor(coach.personalFinances.balance / 100) + coach.reputation * 5
}

function buildAttributeRows(
  coach: Coach,
  isBusy: boolean,
): CareerAttributeUpgradeRow[] {
  return ATTRIBUTE_ROWS.map(({ key, label }) => {
    const value = coach.attributes[key]
    const upgradeCostMoney = attributeStudyCost(value)
    const check = canStudyAttribute(coach, key)

    return {
      key,
      label,
      level: attributeToLevel(value),
      percent: attributeToLevel(value),
      upgradeCostMoney,
      upgradeCostPoints: moneyToPoints(upgradeCostMoney),
      canUpgrade: !isBusy && check.ok,
      disabledReason: isBusy ? 'Técnico ocupado com outro curso' : check.reason,
    }
  })
}

function buildMasterclasses(coach: Coach, isBusy: boolean): CareerMasterclassDisplay[] {
  return CURATED_MASTERCLASSES.map((course) => {
    const skill = course.skillId ? SKILLS.find((entry) => entry.id === course.skillId) : undefined
    const enrolled = course.skillId ? isSkillUnlocked(coach, course.skillId) : false

    let canEnroll = false
    let disabledReason: string | undefined

    if (enrolled) {
      disabledReason = 'Curso concluído'
    } else if (isBusy) {
      disabledReason = 'Técnico ocupado com outro curso'
    } else if (skill) {
      canEnroll = canUnlockSkill(coach, skill)
      if (!canEnroll) {
        disabledReason = 'Requisitos não atendidos'
      }
    } else {
      disabledReason = 'Indisponível'
    }

    return {
      ...course,
      cost: skill?.requirements.money ?? course.cost,
      weeks: skill?.requirements.timeWeeks ?? course.weeks,
      canEnroll,
      enrolled,
      disabledReason,
    }
  })
}

function deriveActiveStudy(
  pendingActivity: PendingActivity | null,
): { label: string | null } {
  if (!pendingActivity) {
    return { label: null }
  }

  if (pendingActivity.kind === 'study_attribute') {
    const row = ATTRIBUTE_ROWS.find((entry) => entry.key === pendingActivity.payload.attributeKey)
    return {
      label: row?.label ?? 'Estudo de atributo',
    }
  }

  if (pendingActivity.kind === 'unlock_skill') {
    const skill = SKILLS.find((entry) => entry.id === pendingActivity.payload.skillId)
    return {
      label: skill?.name ?? 'Especialização',
    }
  }

  return { label: 'Atividade em andamento' }
}

export interface DeriveCareerCoursesInput {
  coach: Coach
  pendingActivity: PendingActivity | null
}

export function deriveCareerCoursesOverview(input: DeriveCareerCoursesInput): CareerCoursesOverview {
  const { coach, pendingActivity } = input
  const isBusy = pendingActivity !== null

  const attributeRows = buildAttributeRows(coach, isBusy)
  const masterclasses = buildMasterclasses(coach, isBusy)
  const activeStudy = deriveActiveStudy(pendingActivity)

  return {
    careerPoints: deriveCareerPoints(coach),
    careerFund: coach.personalFinances.balance,
    attributeRows,
    masterclasses,
    availableSpecializations: masterclasses.filter((course) => course.canEnroll).length,
    activeStudyLabel: activeStudy.label,
    activeStudyProgress: null,
  }
}

export const CAREER_TABS = [
  { id: 'perfil_tecnico' as const, label: 'Perfil técnico' },
  { id: 'cursos' as const, label: 'Cursos' },
  { id: 'licencas' as const, label: 'Licenças' },
  { id: 'propostas' as const, label: 'Propostas' },
]
