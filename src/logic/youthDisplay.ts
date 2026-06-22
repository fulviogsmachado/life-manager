import { getPositionAbbreviation } from './squadDisplay'
import { formatGameDateHeader } from './time'
import type { YouthPlayer, YouthMorale, YouthSortField } from '../types/youth.types'

export function filterYouthBySearch(players: YouthPlayer[], query: string): YouthPlayer[] {
  const normalized = query.trim().toLowerCase()
  if (!normalized) return players
  return players.filter((player) => player.name.toLowerCase().includes(normalized))
}

export function sortYouthPlayers(
  players: YouthPlayer[],
  sortBy: YouthSortField,
): YouthPlayer[] {
  return [...players].sort((a, b) => {
    if (sortBy === 'name') return a.name.localeCompare(b.name)
    if (sortBy === 'age') return a.age - b.age || b.potentialStars - a.potentialStars
    if (sortBy === 'potential') {
      return b.potentialStars - a.potentialStars || b.quality - a.quality
    }
    return b.quality - a.quality || b.potentialStars - a.potentialStars
  })
}

export function formatAcademyLevel(level: number): string {
  return `${level.toFixed(1)} / 5.0`
}

export function formatTrialDate(absoluteDay: number): string {
  return formatGameDateHeader(absoluteDay)
}

export function getYouthMoraleLabel(morale: YouthMorale): string {
  if (morale === 'great') return 'Ótima'
  if (morale === 'good') return 'Boa'
  if (morale === 'neutral') return 'Neutra'
  return 'Baixa'
}

export function getYouthMoraleTone(morale: YouthMorale): string {
  if (morale === 'great') return 'text-[var(--color-good)]'
  if (morale === 'good') return 'text-[var(--color-brand)]'
  if (morale === 'neutral') return 'text-[var(--color-muted)]'
  return 'text-[var(--color-bad)]'
}

export function getStarFillStates(stars: number): Array<'full' | 'half' | 'empty'> {
  const states: Array<'full' | 'half' | 'empty'> = []
  for (let index = 1; index <= 5; index += 1) {
    if (stars >= index) states.push('full')
    else if (stars >= index - 0.5) states.push('half')
    else states.push('empty')
  }
  return states
}

export function getYouthPositionLabel(player: YouthPlayer): string {
  return getPositionAbbreviation(player.position)
}

export function getAcademyFacilityName(clubName: string): string {
  const shortName = clubName.replace(/^Clube Exemplo /, '').trim()
  return shortName ? `Centro de Excelência ${shortName}` : 'Centro de Excelência LM'
}

export function formatAnnualBudget(value: number): string {
  if (value >= 1_000_000) {
    const millions = value / 1_000_000
    return `R$ ${Number.isInteger(millions) ? millions : millions.toFixed(1)}M`
  }
  return `R$ ${Math.round(value / 1000)}k`
}
