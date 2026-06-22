import { POSITION_LABELS } from '../data/positionLabels'
import { getPositionAbbreviation } from './squadDisplay'
import { dayToDate } from './time'
import type { Player } from '../types'
import type {
  InjurySeverity,
  MedicalStaffAdvisory,
  PlayerInjuryCase,
  SquadHealthMonth,
  TreatmentType,
} from '../types/medical.types'
import type { ClubTrainingPlan } from '../types/training.types'
import type { StaffMember } from '../types/staff.types'

const MONTH_ABBR_PT = [
  'JAN',
  'FEV',
  'MAR',
  'ABR',
  'MAI',
  'JUN',
  'JUL',
  'AGO',
  'SET',
  'OUT',
  'NOV',
  'DEZ',
] as const

const INJURY_TYPES = [
  'Estiramento isquiotibial',
  'Entorse de tornozelo',
  'Contusão costal',
  'Lesão no joelho',
  'Distensão muscular',
  'Pubalgia',
  'Fascite plantar',
  'Edema ósseo',
] as const

const SEVERITY_ORDER: Record<InjurySeverity, number> = {
  severe: 0,
  moderate: 1,
  light: 2,
}

function hashSeed(value: string): number {
  let hash = 0
  for (let index = 0; index < value.length; index += 1) {
    hash = (hash * 31 + value.charCodeAt(index)) >>> 0
  }
  return hash
}

function isPlayerInjured(playerId: string): boolean {
  return hashSeed(`${playerId}_injury`) % 7 === 0
}

function pickSeverity(playerId: string): InjurySeverity {
  const bucket = hashSeed(`${playerId}_severity`) % 7
  if (bucket <= 1) return 'severe'
  if (bucket <= 4) return 'moderate'
  return 'light'
}

function buildInjuryCase(player: Player, currentDay: number): PlayerInjuryCase {
  const seed = hashSeed(player.id)
  const severity = pickSeverity(player.id)
  const injuryType = INJURY_TYPES[seed % INJURY_TYPES.length]

  const severityConfig: Record<
    InjurySeverity,
    { progress: [number, number]; days: [number, number]; treatments: TreatmentType[] }
  > = {
    severe: {
      progress: [20, 45],
      days: [15, 30],
      treatments: ['physiotherapy', 'rest'],
    },
    moderate: {
      progress: [50, 80],
      days: [5, 12],
      treatments: ['light_training'],
    },
    light: {
      progress: [85, 98],
      days: [1, 3],
      treatments: ['medical_clearance'],
    },
  }

  const config = severityConfig[severity]
  const progressRange = config.progress[1] - config.progress[0]
  const daysRange = config.days[1] - config.days[0]
  const progressPercent =
    config.progress[0] + (hashSeed(`${player.id}_progress`) % (progressRange + 1))
  const daysUntilReturn = config.days[0] + (hashSeed(`${player.id}_return`) % (daysRange + 1))
  const returnDay = currentDay + daysUntilReturn

  return {
    playerId: player.id,
    playerName: player.name,
    position: player.position,
    positionLabel: POSITION_LABELS[player.position],
    positionAbbr: getPositionAbbreviation(player.position),
    injuryType,
    severity,
    progressPercent,
    treatments: config.treatments,
    daysUntilReturn,
    returnDay,
  }
}

export function derivePlayerInjuryCases(
  squad: Player[],
  currentDay: number,
): PlayerInjuryCase[] {
  return squad
    .filter((player) => isPlayerInjured(player.id))
    .map((player) => buildInjuryCase(player, currentDay))
    .sort((a, b) => {
      const severityDiff = SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity]
      if (severityDiff !== 0) return severityDiff
      return b.daysUntilReturn - a.daysUntilReturn
    })
}

export function getCriticalInjuryCount(cases: PlayerInjuryCase[]): number {
  return cases.filter((entry) => entry.severity === 'severe').length
}

export function getMedicalOccupancyRate(cases: PlayerInjuryCase[], squadSize: number): number {
  if (squadSize === 0) return 0
  return Math.round((cases.length / squadSize) * 100)
}

export function formatInjuryReturnLabel(injuryCase: PlayerInjuryCase): string {
  if (injuryCase.daysUntilReturn <= 1) return 'Amanhã'

  const { month, day } = dayToDate(injuryCase.returnDay)
  const monthLabel = MONTH_ABBR_PT[month - 1]
  const dayLabel = String(day).padStart(2, '0')

  return `${dayLabel} ${monthLabel} (${injuryCase.daysUntilReturn} dias)`
}

export function getInjurySeverityLabel(severity: InjurySeverity): string {
  if (severity === 'severe') return 'Severa'
  if (severity === 'moderate') return 'Moderada'
  return 'Leve'
}

export function deriveMedicalStaffAdvisories(
  cases: PlayerInjuryCase[],
  trainingPlan: ClubTrainingPlan,
  staff: StaffMember[],
): MedicalStaffAdvisory[] {
  const advisories: MedicalStaffAdvisory[] = []
  const severeCase = cases.find((entry) => entry.severity === 'severe')
  const releaseCandidate = cases.find((entry) => entry.progressPercent >= 95)
  const doctor = staff.find((member) => member.role === 'doctor')
  const physio = staff.find((member) => member.role === 'physiotherapist')

  if (severeCase && trainingPlan.intensity === 'heavy') {
    advisories.push({
      id: 'training-load',
      title: 'Carga de treino crítica',
      message: `${severeCase.playerName} apresenta sinais de fadiga extrema. Reduza a intensidade semanal para acelerar a recuperação.`,
      tone: 'warn',
      actionLabel: 'Ajustar carga agora',
    })
  } else if (severeCase) {
    advisories.push({
      id: 'severe-case',
      title: 'Caso em monitoramento',
      message: `${severeCase.playerName} segue tratamento intensivo por ${severeCase.injuryType.toLowerCase()}. Evite convocação até liberação médica.`,
      tone: 'warn',
    })
  }

  advisories.push({
    id: 'infrastructure',
    title: 'Infraestrutura',
    message:
      'Modernizar a sala de crioterapia pode reduzir o tempo médio de recuperação em cerca de 3 dias.',
    tone: 'brand',
    actionLabel: 'Ver orçamento',
  })

  if (releaseCandidate) {
    advisories.push({
      id: 'medical-release',
      title: 'Liberação médica',
      message: `${releaseCandidate.playerName} completou os testes de impacto. Disponível para o banco de reservas.`,
      tone: 'neutral',
    })
  }

  if (physio && doctor) {
    advisories.push({
      id: 'staff-ready',
      title: 'Equipe médica',
      message: `${doctor.name} e ${physio.name} estão operando com capacidade total no departamento.`,
      tone: 'neutral',
    })
  }

  return advisories.slice(0, 3)
}

export function deriveSquadHealthHistory(squad: Player[]): SquadHealthMonth[] {
  const squadSeed = squad.reduce((sum, player) => sum + hashSeed(player.id), 0)

  return MONTH_ABBR_PT.map((label, index) => {
    const value = 15 + ((squadSeed + index * 17) % 85)
    return { label, value }
  })
}

export function toMedicalCaseSummary(cases: PlayerInjuryCase[]) {
  return cases.map((entry) => ({
    playerId: entry.playerId,
    playerName: entry.playerName,
    weeksOut: Math.max(1, Math.ceil(entry.daysUntilReturn / 7)),
  }))
}
