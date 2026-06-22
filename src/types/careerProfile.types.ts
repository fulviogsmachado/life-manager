export type CareerTab = 'perfil_tecnico' | 'cursos' | 'licencas' | 'propostas'

export type CareerMissionTone = 'brand' | 'warn' | 'secondary'

export interface CareerAttributeMission {
  id: string
  title: string
  description: string
  current: number
  target: number
  progressLabel: string
  percent: number
  tone: CareerMissionTone
}

export interface CareerTechnicalAttribute {
  id: string
  label: string
  value: number
  max: number
  percent: number
}

export interface CareerTrophyDisplay {
  id: string
  label: string
  unlocked: boolean
}

export interface CareerClubSnapshot {
  clubName: string
  leagueLabel: string
  wins: number
  draws: number
  losses: number
  winRate: number
  tacticalFocus: string
}

export interface CareerProfileOverview {
  activeMissions: CareerAttributeMission[]
  technicalAttributes: CareerTechnicalAttribute[]
  trophies: CareerTrophyDisplay[]
  lastTitleLabel: string | null
  clubSnapshot: CareerClubSnapshot | null
}
