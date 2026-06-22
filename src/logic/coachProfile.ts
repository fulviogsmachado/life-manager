import { getSkillById } from './progression'
import type { Coach } from '../types'

const LICENSE_ORDER = ['license_pro', 'license_cbf_a', 'license_cbf_b', 'license_cbf_c'] as const

export function getHighestLicenseLabel(coach: Coach): string {
  for (const licenseId of LICENSE_ORDER) {
    if (coach.unlockedSkills.includes(licenseId)) {
      return getSkillById(licenseId)?.name ?? licenseId
    }
  }

  return 'Nenhuma licença'
}
