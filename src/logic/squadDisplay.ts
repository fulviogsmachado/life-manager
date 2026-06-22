import { GOALKEEPER_ATTRIBUTE_KEYS, PLAYER_ATTRIBUTE_KEYS } from '../data/playerAttributeLabels'
import { gameYearToCalendarYear, dayToDate } from './time'
import { formatMoney } from './progression'
import type { Player, PlayerAttributes, Position } from '../types'

export type SquadClubTab =
  | 'elenco'
  | 'tatica'
  | 'treino'
  | 'comissao'
  | 'medico'
  | 'base'
  | 'estrutura'
  | 'diretoria'

export const SQUAD_CLUB_TABS: { id: SquadClubTab; label: string }[] = [
  { id: 'elenco', label: 'Elenco' },
  { id: 'tatica', label: 'Tática' },
  { id: 'treino', label: 'Treino' },
  { id: 'comissao', label: 'Comissão técnica' },
  { id: 'medico', label: 'Departamento médico' },
  { id: 'base', label: 'Categoria de base' },
  { id: 'estrutura', label: 'Estrutura do clube' },
  { id: 'diretoria', label: 'Diretoria' },
]

export interface PlayerContractDisplay {
  endYear: number
  yearsLeft: number
  weeklyWage: number
}

export interface PlayerMoraleDisplay {
  label: string
  tone: 'good' | 'warn' | 'bad' | 'neutral'
}

export interface SquadSummary {
  totalPlayers: number
  averageAge: number
  averageOverall: number
  totalWeeklyWages: number
  wageBudgetMonthly: number
  wageBudgetUsedPercent: number
  moraleLabel: string
  moraleTone: 'good' | 'warn' | 'bad' | 'neutral'
}

export interface MedicalCaseDisplay {
  playerId: string
  playerName: string
  weeksOut: number
}

const POSITION_ABBR: Record<Position, string> = {
  goalkeeper: 'GOL',
  center_back: 'ZAG',
  right_back: 'LD',
  left_back: 'LE',
  defensive_midfielder: 'VOL',
  central_midfielder: 'MC',
  attacking_midfielder: 'MEI',
  right_winger: 'PD',
  left_winger: 'PE',
  striker: 'ATA',
}

const POSITION_GROUP: Record<Position, 'goalkeeper' | 'defender' | 'midfielder' | 'attacker'> = {
  goalkeeper: 'goalkeeper',
  center_back: 'defender',
  right_back: 'defender',
  left_back: 'defender',
  defensive_midfielder: 'midfielder',
  central_midfielder: 'midfielder',
  attacking_midfielder: 'midfielder',
  right_winger: 'attacker',
  left_winger: 'attacker',
  striker: 'attacker',
}

const NATIONALITY_CODES = ['BRA', 'ARG', 'POR', 'ESP', 'FRA', 'ITA', 'URU', 'COL'] as const

function hashSeed(value: string): number {
  let hash = 0
  for (let index = 0; index < value.length; index += 1) {
    hash = (hash * 31 + value.charCodeAt(index)) >>> 0
  }
  return hash
}

export function getPositionAbbreviation(position: Position): string {
  return POSITION_ABBR[position]
}

export function getPositionGroup(position: Position): 'goalkeeper' | 'defender' | 'midfielder' | 'attacker' {
  return POSITION_GROUP[position]
}

/** Ordem de exibição na tabela tática: GOL → defesa → meio → ataque. */
const POSITION_SORT_ORDER: Record<Position, number> = {
  goalkeeper: 0,
  left_back: 10,
  center_back: 11,
  right_back: 12,
  defensive_midfielder: 20,
  central_midfielder: 21,
  attacking_midfielder: 22,
  left_winger: 30,
  right_winger: 31,
  striker: 32,
}

export function comparePlayersByPosition(a: Player, b: Player): number {
  const posDiff = POSITION_SORT_ORDER[a.position] - POSITION_SORT_ORDER[b.position]
  if (posDiff !== 0) return posDiff
  return b.overall - a.overall
}

export function getPlayerNationalityCode(player: Player): string {
  return NATIONALITY_CODES[hashSeed(player.id) % NATIONALITY_CODES.length]
}

export function isAttributeMutedForPlayer(
  position: Position,
  key: keyof PlayerAttributes,
): boolean {
  if (position === 'goalkeeper') {
    return ['finishing', 'dribbling', 'marking', 'tackling', 'interception'].includes(key)
  }
  return GOALKEEPER_ATTRIBUTE_KEYS.includes(key)
}

export function derivePlayerContract(player: Player, currentDay: number): PlayerContractDisplay {
  const seed = hashSeed(`${player.id}_contract`)
  const yearsLeft = 1 + (seed % 4)
  const { year } = dayToDate(currentDay)
  const calendarYear = gameYearToCalendarYear(year)
  const weeklyWage = 1_500 + player.overall * 120 + (seed % 900)

  return {
    endYear: calendarYear + yearsLeft,
    yearsLeft,
    weeklyWage,
  }
}

export function formatWeeklyWage(value: number): string {
  return `${formatMoney(value)}/sem`
}

export function derivePlayerMorale(player: Player, isStarter: boolean): PlayerMoraleDisplay {
  const seed = hashSeed(`${player.id}_morale`) % 100
  const score = player.overall + (isStarter ? 8 : 0) + (seed % 12) - 6

  if (score >= 78) return { label: 'Excelente', tone: 'good' }
  if (score >= 68) return { label: 'Boa', tone: 'good' }
  if (score >= 58) return { label: 'Regular', tone: 'warn' }
  if (score >= 48) return { label: 'Baixa', tone: 'bad' }
  return { label: 'Crítica', tone: 'bad' }
}

export function getSquadSummary(
  squad: Player[],
  currentDay: number,
  clubSize: 'small' | 'medium' | 'big' | null,
): SquadSummary {
  const totalPlayers = squad.length
  const averageAge =
    totalPlayers > 0 ? squad.reduce((sum, player) => sum + player.age, 0) / totalPlayers : 0
  const averageOverall =
    totalPlayers > 0 ? squad.reduce((sum, player) => sum + player.overall, 0) / totalPlayers : 0
  const totalWeeklyWages = squad.reduce(
    (sum, player) => sum + derivePlayerContract(player, currentDay).weeklyWage,
    0,
  )

  const budgetMultiplier = clubSize === 'big' ? 1.8 : clubSize === 'medium' ? 1.2 : 0.85
  const wageBudgetMonthly = Math.max(totalWeeklyWages * 4, 40_000) * budgetMultiplier
  const wageBudgetUsedPercent = Math.min(
    100,
    Math.round(((totalWeeklyWages * 4) / wageBudgetMonthly) * 100),
  )

  const moraleScores = squad.map((player) => {
    const morale = derivePlayerMorale(player, false)
    return morale.tone === 'good' ? 2 : morale.tone === 'warn' ? 1 : 0
  })
  const moraleAverage =
    moraleScores.length > 0
      ? moraleScores.reduce<number>((sum, value) => sum + value, 0) / moraleScores.length
      : 0

  if (moraleAverage >= 1.6) return buildSummary(totalPlayers, averageAge, averageOverall, totalWeeklyWages, wageBudgetMonthly, wageBudgetUsedPercent, 'Excelente', 'good')
  if (moraleAverage >= 1) return buildSummary(totalPlayers, averageAge, averageOverall, totalWeeklyWages, wageBudgetMonthly, wageBudgetUsedPercent, 'Boa', 'good')
  if (moraleAverage >= 0.5) return buildSummary(totalPlayers, averageAge, averageOverall, totalWeeklyWages, wageBudgetMonthly, wageBudgetUsedPercent, 'Regular', 'warn')
  return buildSummary(totalPlayers, averageAge, averageOverall, totalWeeklyWages, wageBudgetMonthly, wageBudgetUsedPercent, 'Instável', 'bad')
}

function buildSummary(
  totalPlayers: number,
  averageAge: number,
  averageOverall: number,
  totalWeeklyWages: number,
  wageBudgetMonthly: number,
  wageBudgetUsedPercent: number,
  moraleLabel: string,
  moraleTone: SquadSummary['moraleTone'],
): SquadSummary {
  return {
    totalPlayers,
    averageAge,
    averageOverall,
    totalWeeklyWages,
    wageBudgetMonthly,
    wageBudgetUsedPercent,
    moraleLabel,
    moraleTone,
  }
}

export function deriveMedicalCases(squad: Player[]): MedicalCaseDisplay[] {
  return squad
    .filter((player) => hashSeed(`${player.id}_injury`) % 7 === 0)
    .map((player) => ({
      playerId: player.id,
      playerName: player.name,
      weeksOut: 1 + (hashSeed(`${player.id}_return`) % 6),
    }))
}

export function filterPlayersBySearch(squad: Player[], query: string): Player[] {
  const normalized = query.trim().toLowerCase()
  if (!normalized) return squad
  return squad.filter((player) => player.name.toLowerCase().includes(normalized))
}

export function sortPlayersForTable(squad: Player[]): Player[] {
  return [...squad].sort((a, b) => b.overall - a.overall || a.name.localeCompare(b.name))
}

export function getHighlightedAttributeKeys(
  attributes: PlayerAttributes,
  position: Position,
): (keyof PlayerAttributes)[] {
  const isGoalkeeper = position === 'goalkeeper'
  const entries = PLAYER_ATTRIBUTE_KEYS.filter((key) =>
    isGoalkeeper ? true : !GOALKEEPER_ATTRIBUTE_KEYS.includes(key),
  ).map((key) => [key, attributes[key]] as const)

  const max = Math.max(...entries.map(([, value]) => value))
  return entries.filter(([, value]) => value === max).map(([key]) => key)
}
