import { ATTRIBUTE_KEYS, ATTRIBUTE_LABELS } from '../data/attributeLabels'
import { SAMPLE_CLUBS, SAMPLE_LEAGUE } from '../data/sampleData'
import type { CareerEvent, Coach, CoachAttributes } from '../types'

export interface LeagueTableRow {
  position: number
  clubId: string
  clubName: string
  points: number
  played: number
  isPlayerClub: boolean
}

export interface OfficeNewsItem {
  id: string
  badge: string
  title: string
  description: string
  target: 'inbox' | 'career' | 'development' | 'squad'
}

export interface ManagementAttributeRow {
  key: keyof CoachAttributes
  label: string
  percent: number
}

const FILLER_CLUB_NAMES = [
  'Clube Exemplo D',
  'Clube Exemplo E',
  'Clube Exemplo F',
  'Clube Exemplo G',
  'Clube Exemplo H',
] as const

export function attributeToPercent(value: number, max = 20): number {
  return Math.min(100, Math.round((value / max) * 100))
}

export function getManagementAttributes(coach: Coach): ManagementAttributeRow[] {
  return ATTRIBUTE_KEYS.map((key) => ({
    key,
    label: ATTRIBUTE_LABELS[key],
    percent: attributeToPercent(coach.attributes[key]),
  }))
}

/** Tabela simplificada derivada dos clubes de exemplo (MVP — sem campeonato completo). */
export function getSampleLeagueTable(playerClubId: string | null): LeagueTableRow[] {
  const sampleRows = SAMPLE_CLUBS.map((club, index) => ({
    clubId: club.id,
    clubName: club.name,
    points: Math.max(8, 38 - index * 4 + Math.round(club.reputation * 0.15)),
    played: 8 + index,
    isPlayerClub: club.id === playerClubId,
  }))

  const fillerRows = FILLER_CLUB_NAMES.map((name, index) => ({
    clubId: `filler-${index}`,
    clubName: name,
    points: Math.max(4, 28 - index * 3),
    played: 10 + index,
    isPlayerClub: false,
  }))

  return [...sampleRows, ...fillerRows]
    .sort((a, b) => b.points - a.points)
    .slice(0, 8)
    .map((row, index) => ({
      ...row,
      position: index + 1,
    }))
}

export function getPlayerLeaguePosition(playerClubId: string | null): number | null {
  if (!playerClubId) return null
  const row = getSampleLeagueTable(playerClubId).find((entry) => entry.isPlayerClub)
  return row?.position ?? null
}

export function getLeagueDisplayName(): string {
  return SAMPLE_LEAGUE.name.toUpperCase()
}

function eventToNews(event: CareerEvent): OfficeNewsItem | null {
  const base = {
    id: event.id,
    target: 'inbox' as const,
  }

  if (event.type === 'offer') {
    return {
      ...base,
      badge: 'CARREIRA',
      title: 'Nova proposta de emprego',
      description: event.description,
      target: 'inbox',
    }
  }

  if (event.type === 'match') {
    return {
      ...base,
      badge: 'PARTIDA',
      title: 'Resultado recente',
      description: event.description,
      target: 'inbox',
    }
  }

  if (event.type === 'fired') {
    return {
      ...base,
      badge: 'ALERTA',
      title: 'Mudança na carreira',
      description: event.description,
      target: 'career',
    }
  }

  if (event.type === 'course_completed') {
    return {
      ...base,
      badge: 'DESENVOLVIMENTO',
      title: 'Curso concluído',
      description: event.description,
      target: 'development',
    }
  }

  return {
    ...base,
    badge: 'INBOX',
    title: 'Atualização recente',
    description: event.description,
  }
}

export function getOfficeNewsFeed(events: CareerEvent[], careerStatus: string): OfficeNewsItem[] {
  const fromEvents = events
    .slice(0, 4)
    .map(eventToNews)
    .filter((item): item is OfficeNewsItem => item !== null)
    .slice(0, 2)

  if (fromEvents.length >= 2) return fromEvents

  const fillers: OfficeNewsItem[] = []

  if (careerStatus === 'unemployed') {
    fillers.push({
      id: 'news-unemployed',
      badge: 'CARREIRA',
      title: 'Mercado de trabalho aberto',
      description: 'Avance o tempo para receber novas propostas ou aceite bicos na tela Carreira.',
      target: 'career',
    })
  } else {
    fillers.push({
      id: 'news-squad',
      badge: 'ELENCO',
      title: 'Revise a escalação',
      description: 'Confira titulares e formação antes do próximo compromisso.',
      target: 'squad',
    })
  }

  fillers.push({
    id: 'news-dev',
    badge: 'DESENVOLVIMENTO',
    title: 'Invista nos seus atributos',
    description: 'Cursos e licenças aumentam sua eficiência tática e credibilidade.',
    target: 'development',
  })

  return [...fromEvents, ...fillers].slice(0, 2)
}
