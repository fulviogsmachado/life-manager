import type { StaffMember } from '../../entities'

export function directorNegotiationBonus(director: StaffMember | undefined): number {
  if (!director) return 0
  const neg = director.attributes.negotiation ?? director.attributes.knowledge
  return neg / 20
}

export function fitnessRecoveryBonus(staff: StaffMember[]): number {
  const physios = staff.filter((s) => s.role === 'physiotherapist' || s.role === 'doctor')
  if (physios.length === 0) return 0
  const avg = physios.reduce((s, p) => s + (p.attributes.physiotherapy ?? p.attributes.knowledge), 0) / physios.length
  return avg / 20
}

export function assistantTacticalBonus(assistant: StaffMember | undefined): number {
  if (!assistant) return 0
  return (assistant.attributes.tactical + assistant.attributes.mental) / 40
}

export function youthDevelopmentBonus(coordinator: StaffMember | undefined): number {
  if (!coordinator) return 0
  return (coordinator.attributes.knowledge + coordinator.attributes.technical) / 40
}
