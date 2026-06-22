import { ATTRIBUTE_LABELS } from '../data/attributeLabels'
import { SKILLS } from '../data/skills'
import { attributeStudyCost, MAX_ATTRIBUTE } from '../data/studyConfig'
import type { Coach, CoachAttributes, Skill } from '../types'

export function formatMoney(value: number): string {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

export function getSkillById(id: string): Skill | undefined {
  return SKILLS.find((skill) => skill.id === id)
}

export function isSkillUnlocked(coach: Coach, skillId: string): boolean {
  return coach.unlockedSkills.includes(skillId)
}

export function getMissingRequirements(coach: Coach, skill: Skill): string[] {
  const reasons: string[] = []

  if (isSkillUnlocked(coach, skill.id)) {
    return reasons
  }

  const { prerequisiteSkillId, attributes, money } = skill.requirements

  if (prerequisiteSkillId && !isSkillUnlocked(coach, prerequisiteSkillId)) {
    const prerequisite = getSkillById(prerequisiteSkillId)
    reasons.push(`Requer ${prerequisite?.name ?? prerequisiteSkillId}`)
  }

  if (attributes) {
    for (const key of Object.keys(attributes) as (keyof CoachAttributes)[]) {
      const required = attributes[key]
      if (required === undefined) continue

      const current = coach.attributes[key]
      if (current < required) {
        reasons.push(`Falta ${ATTRIBUTE_LABELS[key]} ${required} (atual ${current})`)
      }
    }
  }

  if (money !== undefined && coach.personalFinances.balance < money) {
    const missing = money - coach.personalFinances.balance
    reasons.push(`Saldo insuficiente: faltam ${formatMoney(missing)}`)
  }

  return reasons
}

export function canUnlockSkill(coach: Coach, skill: Skill): boolean {
  if (isSkillUnlocked(coach, skill.id)) return false
  return getMissingRequirements(coach, skill).length === 0
}

export function canStudyAttribute(
  coach: Coach,
  key: keyof CoachAttributes,
): { ok: boolean; reason?: string } {
  const current = coach.attributes[key]

  if (current >= MAX_ATTRIBUTE) {
    return {
      ok: false,
      reason: `${ATTRIBUTE_LABELS[key]} já está no teto (${MAX_ATTRIBUTE}).`,
    }
  }

  const cost = attributeStudyCost(current)
  if (coach.personalFinances.balance < cost) {
    const missing = cost - coach.personalFinances.balance
    return {
      ok: false,
      reason: `Saldo insuficiente: faltam ${formatMoney(missing)}.`,
    }
  }

  return { ok: true }
}
