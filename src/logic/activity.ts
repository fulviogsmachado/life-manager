import { ATTRIBUTE_LABELS } from '../data/attributeLabels'
import { getSideJobById } from '../data/sideJobs'
import { getSkillById } from './progression'
import type { PendingActivity } from '../types'

export function getActivityLabel(activity: PendingActivity): string {
  if (activity.kind === 'study_attribute') {
    return ATTRIBUTE_LABELS[activity.payload.attributeKey]
  }

  if (activity.kind === 'side_job') {
    const job = getSideJobById(activity.payload.sideJobId)
    return job?.name ?? activity.payload.sideJobId
  }

  const skill = getSkillById(activity.payload.skillId)
  return skill?.name ?? activity.payload.skillId
}

export function buildCourseCompletedDescription(activity: PendingActivity): string {
  if (activity.kind === 'study_attribute') {
    const label = ATTRIBUTE_LABELS[activity.payload.attributeKey]
    return `Curso concluído: ${label} (+1)`
  }

  if (activity.kind === 'side_job') {
    const job = getSideJobById(activity.payload.sideJobId)
    return `Bico concluído: ${job?.name ?? activity.payload.sideJobId}`
  }

  const skill = getSkillById(activity.payload.skillId)
  return `Curso concluído: ${skill?.name ?? activity.payload.skillId}`
}
