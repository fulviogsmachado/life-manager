import { SKILLS } from '../data/skills'
import { DAYS_PER_WEEK, dayToDate, gameYearToCalendarYear, MONTH_NAMES_PT } from './time'
import {
  canUnlockSkill,
  getMissingRequirements,
  getSkillById,
  isSkillUnlocked,
} from './progression'
import type { Coach, PendingActivity, Skill } from '../types'
import type {
  CareerLicensesOverview,
  CoachLanguageDisplay,
  CoachLicenseDisplay,
  LanguageProficiencyState,
} from '../types/careerLicenses.types'

const LICENSE_ORDER = ['license_cbf_c', 'license_cbf_b', 'license_cbf_a', 'license_pro'] as const

const LICENSE_COPY: Record<
  string,
  { description: string; perks: string[]; levelRequiredLabel?: string }
> = {
  license_cbf_c: {
    description: 'Focado em fundamentos técnicos e gestão básica de elenco.',
    perks: ['Gestão +2', 'Tática +1'],
  },
  license_cbf_b: {
    description: 'Aprofundamento tático e análise de desempenho avançada.',
    perks: ['Tática +2', 'Análise +1'],
  },
  license_cbf_a: {
    description: 'Gestão de alta performance e liderança estratégica.',
    perks: ['Liderança +2', 'Gestão +1'],
  },
  license_pro: {
    description: 'A credencial máxima para treinadores de elite mundial.',
    perks: ['Elite +3', 'Reputação +2'],
    levelRequiredLabel: 'Nível 30 requerido',
  },
}

const LANGUAGE_ENTRIES: {
  id: string
  label: string
  skillId: string | null
  nativeCode?: string
}[] = [
  { id: 'pt', label: 'Português', skillId: null, nativeCode: 'pt' },
  { id: 'en', label: 'Inglês', skillId: 'language_en' },
  { id: 'es', label: 'Espanhol', skillId: 'language_es' },
  { id: 'de', label: 'Alemão', skillId: 'language_de' },
]

function deriveCareerPoints(coach: Coach): number {
  return Math.floor(coach.personalFinances.balance / 100) + coach.reputation * 5
}

function attributeToStars(value: number): number {
  return Math.min(5, Math.max(1, Math.round((value / 20) * 5)))
}

function getPrerequisiteLabel(skill: Skill): string | null {
  const prerequisiteId = skill.requirements.prerequisiteSkillId
  if (!prerequisiteId) return null

  const prerequisite = getSkillById(prerequisiteId)
  return `Requisito: concluir ${prerequisite?.name ?? 'licença anterior'}`
}

function getLicenseStatus(
  skill: Skill,
  coach: Coach,
  pendingActivity: PendingActivity | null,
  currentDay: number,
): Pick<
  CoachLicenseDisplay,
  'status' | 'progressPercent' | 'daysRemaining' | 'requirementLabel' | 'canEnroll' | 'disabledReason'
> {
  if (isSkillUnlocked(coach, skill.id)) {
    return {
      status: 'completed',
      progressPercent: 100,
      daysRemaining: null,
      requirementLabel: null,
      canEnroll: false,
    }
  }

  if (
    pendingActivity?.kind === 'unlock_skill' &&
    pendingActivity.payload.skillId === skill.id
  ) {
    const weeks = skill.requirements.timeWeeks ?? 4
    const finishesOnDay = pendingActivity.finishesOnDay
    const startDay = finishesOnDay - weeks * DAYS_PER_WEEK
    const totalDays = Math.max(1, finishesOnDay - startDay)
    const elapsed = Math.max(0, currentDay - startDay)
    const progressPercent = Math.min(99, Math.max(5, Math.round((elapsed / totalDays) * 100)))

    return {
      status: 'studying',
      progressPercent,
      daysRemaining: Math.max(0, finishesOnDay - currentDay),
      requirementLabel: null,
      canEnroll: false,
    }
  }

  if (canUnlockSkill(coach, skill)) {
    return {
      status: 'available',
      progressPercent: null,
      daysRemaining: null,
      requirementLabel: null,
      canEnroll: true,
    }
  }

  const missing = getMissingRequirements(coach, skill)
  const prerequisiteLabel = getPrerequisiteLabel(skill)

  return {
    status: 'locked',
    progressPercent: null,
    daysRemaining: null,
    requirementLabel: prerequisiteLabel ?? missing[0] ?? 'Requisitos pendentes',
    canEnroll: false,
    disabledReason: missing[0],
  }
}

function buildLicenseCards(
  coach: Coach,
  pendingActivity: PendingActivity | null,
  currentDay: number,
): CoachLicenseDisplay[] {
  return LICENSE_ORDER.map((licenseId) => {
    const skill = SKILLS.find((entry) => entry.id === licenseId)
    if (!skill) {
      throw new Error(`Licença não encontrada: ${licenseId}`)
    }

    const copy = LICENSE_COPY[licenseId]
    const statusInfo = getLicenseStatus(skill, coach, pendingActivity, currentDay)

    return {
      id: skill.id,
      name: skill.name,
      description: copy.description,
      perks: copy.perks.map((label) => ({ label })),
      levelRequiredLabel:
        statusInfo.status === 'locked' && licenseId === 'license_pro'
          ? copy.levelRequiredLabel ?? null
          : null,
      cost: skill.requirements.money ?? null,
      ...statusInfo,
    }
  })
}

function formatCompletionMonth(absoluteDay: number): string {
  const { month, year } = dayToDate(absoluteDay)
  return `${MONTH_NAMES_PT[month - 1]} ${gameYearToCalendarYear(year)}`
}

function getLanguageLevelLabel(state: LanguageProficiencyState, stars: number): string {
  if (state === 'native') return 'Nativo'
  if (state === 'learning') return 'Aprendendo...'
  if (stars >= 4) return 'Fluente'
  if (stars >= 3) return 'Avançado'
  return 'Básico'
}

function buildLanguageCards(
  coach: Coach,
  pendingActivity: PendingActivity | null,
  currentDay: number,
): CoachLanguageDisplay[] {
  return LANGUAGE_ENTRIES.map((entry) => {
    const skill = entry.skillId ? getSkillById(entry.skillId) : null
    const isNative = entry.nativeCode !== undefined && coach.nativeLanguage === entry.nativeCode

    if (isNative) {
      return {
        id: entry.id,
        label: entry.label,
        levelLabel: 'Nativo',
        stars: 5,
        state: 'native',
        progressPercent: null,
        targetLevelLabel: null,
        monthlyInvestment: null,
        completionLabel: null,
        skillId: null,
        canEnroll: false,
      }
    }

    if (
      skill &&
      pendingActivity?.kind === 'unlock_skill' &&
      pendingActivity.payload.skillId === skill.id
    ) {
      const weeks = skill.requirements.timeWeeks ?? 6
      const finishesOnDay = pendingActivity.finishesOnDay
      const startDay = finishesOnDay - weeks * DAYS_PER_WEEK
      const totalDays = Math.max(1, finishesOnDay - startDay)
      const elapsed = Math.max(0, currentDay - startDay)
      const progressPercent = Math.min(95, Math.max(8, Math.round((elapsed / totalDays) * 100)))

      return {
        id: entry.id,
        label: entry.label,
        levelLabel: 'Aprendendo...',
        stars: attributeToStars(coach.attributes.languages),
        state: 'learning',
        progressPercent,
        targetLevelLabel: 'Nível alvo: B1',
        monthlyInvestment: skill.requirements.money
          ? Math.round(skill.requirements.money / Math.max(weeks, 1))
          : 4500,
        completionLabel: formatCompletionMonth(finishesOnDay),
        skillId: skill.id,
        canEnroll: false,
      }
    }

    if (skill && isSkillUnlocked(coach, skill.id)) {
      const stars = entry.id === 'en' ? 4 : 3
      return {
        id: entry.id,
        label: entry.label,
        levelLabel: getLanguageLevelLabel(stars >= 4 ? 'fluent' : 'advanced', stars),
        stars,
        state: stars >= 4 ? 'fluent' : 'advanced',
        progressPercent: null,
        targetLevelLabel: null,
        monthlyInvestment: null,
        completionLabel: null,
        skillId: skill.id,
        canEnroll: false,
      }
    }

    const stars = attributeToStars(coach.attributes.languages)
    const canEnroll = skill ? canUnlockSkill(coach, skill) && pendingActivity === null : false
    const missing = skill ? getMissingRequirements(coach, skill) : ['Indisponível']

    return {
      id: entry.id,
      label: entry.label,
      levelLabel: getLanguageLevelLabel('basic', stars),
      stars: Math.min(stars, entry.id === 'es' ? 3 : 2),
      state: 'basic',
      progressPercent: null,
      targetLevelLabel: null,
      monthlyInvestment: skill?.requirements.money ?? null,
      completionLabel: null,
      skillId: skill?.id ?? null,
      canEnroll,
      disabledReason: canEnroll ? undefined : missing[0],
    }
  })
}

export interface DeriveCareerLicensesInput {
  coach: Coach
  pendingActivity: PendingActivity | null
  currentDay: number
}

export function deriveCareerLicensesOverview(
  input: DeriveCareerLicensesInput,
): CareerLicensesOverview {
  const { coach, pendingActivity, currentDay } = input
  const languages = buildLanguageCards(coach, pendingActivity, currentDay)

  return {
    licenses: buildLicenseCards(coach, pendingActivity, currentDay),
    languages,
    careerPoints: deriveCareerPoints(coach),
    careerFund: coach.personalFinances.balance,
    availableLanguageCourses: languages.filter((entry) => entry.canEnroll).length,
  }
}

export function getNextEnrollableLanguageSkillId(
  coach: Coach,
  pendingActivity: PendingActivity | null,
): string | null {
  if (pendingActivity !== null) return null

  const languageSkills = SKILLS.filter((skill) => skill.type === 'language')
  const next = languageSkills.find((skill) => canUnlockSkill(coach, skill))
  return next?.id ?? null
}

export { formatMoney as formatLicenseMoney } from './progression'
