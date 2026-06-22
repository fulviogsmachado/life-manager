import { getTrainingSessionOption, WEEKDAY_LABELS } from '../data/trainingConfig'
import { derivePlayerCondition, derivePlayerEnergy } from './squadTacticsDisplay'
import { DAYS_PER_WEEK } from './time'
import type { Player } from '../types'
import type { StaffMember } from '../types/staff.types'
import type {
  ClubTrainingPlan,
  IndividualTrainingFocus,
  TrainingIntensity,
  TrainingSessionType,
} from '../types/training.types'

export interface TrainingStaffTip {
  author: string
  roleLabel: string
  message: string
}

const INTENSITY_LOAD: Record<TrainingIntensity, number> = {
  light: 0.75,
  normal: 1,
  heavy: 1.35,
}

const SESSION_LOAD: Record<TrainingSessionType, number> = {
  rest: 0,
  recovery: 0.35,
  physical: 1,
  technical: 0.65,
  tactical: 0.7,
  shooting: 0.75,
  set_pieces: 0.55,
  team_cohesion: 0.45,
  match_prep: 0.5,
}

export function getWeekdayIndex(absoluteDay: number): number {
  return ((absoluteDay % DAYS_PER_WEEK) + DAYS_PER_WEEK) % DAYS_PER_WEEK
}

export function getWeekdayLabel(index: number): string {
  return WEEKDAY_LABELS[index] ?? WEEKDAY_LABELS[0]
}

export function getMatchWeekdayIndex(matchDay: number | null, currentDay: number): number | null {
  if (matchDay === null) return null
  const diff = matchDay - currentDay
  if (diff < 0 || diff >= DAYS_PER_WEEK) return null
  return getWeekdayIndex(currentDay + diff)
}

export function estimateWeeklyTrainingLoad(plan: ClubTrainingPlan): number {
  const base =
    plan.weeklySchedule.reduce((total, session) => total + SESSION_LOAD[session], 0) /
    plan.weeklySchedule.length

  return Math.round(base * INTENSITY_LOAD[plan.intensity] * 100)
}

export function getAverageSquadCondition(players: Player[]): number {
  if (players.length === 0) return 0
  const total = players.reduce((sum, player) => sum + derivePlayerCondition(player), 0)
  return Math.round(total / players.length)
}

export function getAverageSquadEnergy(players: Player[]): number {
  if (players.length === 0) return 0
  const total = players.reduce((sum, player) => sum + derivePlayerEnergy(player), 0)
  return Math.round(total / players.length)
}

export function getStaffTrainingQuality(staff: StaffMember[]): number {
  if (staff.length === 0) return 0
  const total = staff.reduce(
    (sum, member) =>
      sum +
      (member.attributes.mental +
        member.attributes.technical +
        member.attributes.tactical +
        member.attributes.knowledge) /
        4,
    0,
  )
  return Math.round((total / staff.length) * 5)
}

export function deriveTrainingStaffTip(
  staff: StaffMember[],
  plan: ClubTrainingPlan,
  nextMatchDay: number | null,
  currentDay: number,
): TrainingStaffTip {
  const assistant =
    staff.find((member) => member.role === 'assistant') ??
    staff.find((member) => member.role === 'fitness_coach') ??
    staff[0]

  const author = assistant?.name ?? 'Comissão técnica'
  const roleLabel =
    assistant?.role === 'fitness_coach'
      ? 'Preparador físico'
      : assistant?.role === 'assistant'
        ? 'Auxiliar técnico'
        : 'Comissão'

  const matchWeekday = getMatchWeekdayIndex(nextMatchDay, currentDay)
  const heavyDays = plan.weeklySchedule.filter((session) =>
    ['physical', 'shooting'].includes(session),
  ).length

  if (matchWeekday !== null) {
    const matchLabel = getWeekdayLabel(matchWeekday)
    const dayBefore = (matchWeekday + DAYS_PER_WEEK - 1) % DAYS_PER_WEEK
    const prepSession = plan.weeklySchedule[dayBefore]

    if (prepSession === 'physical' || prepSession === 'shooting') {
      return {
        author,
        roleLabel,
        message: `Próximo jogo na ${matchLabel}. Evite carga alta na véspera; prefira ${getTrainingSessionOption('match_prep').label.toLowerCase()} ou ${getTrainingSessionOption('recovery').label.toLowerCase()}.`,
      }
    }

    return {
      author,
      roleLabel,
      message: `Partida marcada para ${matchLabel}. Mantenha ${getTrainingSessionOption('match_prep').label.toLowerCase()} um dia antes e ${getTrainingSessionOption('recovery').label.toLowerCase()} logo após o jogo.`,
    }
  }

  if (plan.intensity === 'heavy' && heavyDays >= 3) {
    return {
      author,
      roleLabel,
      message:
        'Intensidade pesada com muitos treinos físicos pode derrubar a condição do elenco. Distribua sessões de recuperação.',
    }
  }

  if (plan.weeklySchedule.filter((session) => session === 'rest').length === 0) {
    return {
      author,
      roleLabel,
      message:
        'Sem dia de descanso na semana. Reserve ao menos uma sessão de descanso ou recuperação para evitar queda de rendimento.',
    }
  }

  const cohesionSessions = plan.weeklySchedule.filter((session) => session === 'team_cohesion').length
  if (cohesionSessions === 0) {
    return {
      author,
      roleLabel,
      message:
        'Inclua treino de entrosamento para melhorar a adaptação coletiva às instruções táticas.',
    }
  }

  return {
    author,
    roleLabel,
    message:
      'Plano equilibrado. Ajuste treinos individuais nos jogadores-chave para acelerar evolução em pontos fracos.',
  }
}

export function getRecommendedIndividualFocus(player: Player): IndividualTrainingFocus {
  if (player.position === 'goalkeeper') return 'goalkeeping'

  const technicalKeys = ['passing', 'dribbling', 'firstTouch', 'finishing'] as const
  const physicalKeys = ['stamina', 'strength', 'pace', 'acceleration'] as const
  const tacticalKeys = ['positioning', 'marking', 'decisionMaking', 'concentration'] as const

  const average = (keys: readonly (keyof typeof player.attributes)[]) =>
    keys.reduce((sum, key) => sum + player.attributes[key], 0) / keys.length

  const scores = [
    { focus: 'technical' as const, value: average(technicalKeys) },
    { focus: 'physical' as const, value: average(physicalKeys) },
    { focus: 'tactical' as const, value: average(tacticalKeys) },
  ].sort((a, b) => a.value - b.value)

  return scores[0]?.focus ?? 'none'
}
