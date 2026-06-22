import type { FormationId } from '../data/formations'
import type { DefensiveLine, MarkingStyle, Mentality, PlayStyle } from '../types/tactics.types'
import type { Player } from '../types'
import { getPositionAbbreviation, type PlayerMoraleDisplay } from './squadDisplay'

export type PitchViewMode = 'attack' | 'standard' | 'defense'

export type MarkingSelectionKind = 'marking' | 'defensiveLine'

export interface ClubMarkingSelectionOption {
  id: string
  label: string
  kind: MarkingSelectionKind
  value: MarkingStyle | DefensiveLine
  disabled?: boolean
}

export type StaffTipTone = 'primary' | 'secondary'

export interface StaffTacticTip {
  id: string
  icon: 'lightbulb' | 'info' | 'warning'
  tone: StaffTipTone
  text: string
}

export const PITCH_VIEW_OPTIONS: { id: PitchViewMode; label: string }[] = [
  { id: 'attack', label: 'Ataque' },
  { id: 'standard', label: 'Padrão' },
  { id: 'defense', label: 'Defesa' },
]

export const AVAILABLE_FORMATION_IDS: FormationId[] = ['4-3-3', '4-4-2']

export const FUTURE_FORMATION_LABELS = [
  '4-2-3-1',
  '3-4-3',
  '3-5-2',
  '4-5-1',
  '5-3-2',
  '4-1-4-1',
  '4-3-1-2',
  '4-3-2-1',
  '4-2-2-2',
  '3-2-4-1',
  '3-4-1-2',
  '3-4-2-1',
  '5-4-1',
  '4-1-3-2',
  '4-2-4',
  '3-6-1',
  '2-3-5',
  '4-4-2 ◇',
] as const

export const CLUB_PLAY_STYLE_OPTIONS: {
  value: PlayStyle | null
  label: string
  disabled?: boolean
}[] = [
  { value: 'possession', label: 'Tiki-taka' },
  { value: 'counter', label: 'Contra-ataque' },
  { value: 'direct', label: 'Gegenpress' },
  { value: 'balanced', label: 'Posicional' },
  { value: null, label: 'Retranca', disabled: true },
]

export const CLUB_MARKING_SELECTION_OPTIONS: ClubMarkingSelectionOption[] = [
  { id: 'man', label: 'Homem a homem', kind: 'marking', value: 'man' },
  { id: 'zonal', label: 'Por zona', kind: 'marking', value: 'zonal' },
  { id: 'mixed', label: 'Pressão total', kind: 'marking', value: 'mixed' },
  { id: 'medium', label: 'Bloco médio', kind: 'defensiveLine', value: 'medium' },
  { id: 'low', label: 'Bloco baixo', kind: 'defensiveLine', value: 'low' },
  { id: 'high', label: 'Linha alta', kind: 'defensiveLine', value: 'high' },
  { id: 'lock', label: 'Retranca', kind: 'marking', value: 'zonal', disabled: true },
]

export const STAFF_TACTIC_TIPS: StaffTacticTip[] = [
  {
    id: 'high-line',
    icon: 'lightbulb',
    tone: 'primary',
    text: 'Nosso adversário joga com linhas altas, considere passes em profundidade.',
  },
  {
    id: 'wings',
    icon: 'info',
    tone: 'primary',
    text: 'O meio-campo adversário está sobrecarregado, tente explorar as pontas.',
  },
  {
    id: 'fatigue',
    icon: 'warning',
    tone: 'secondary',
    text: 'Reduza a intensidade do meio-campo para evitar desgaste antes do intervalo.',
  },
]

export function isMarkingSelectionActive(
  tactics: { markingStyle: MarkingStyle; defensiveLine: DefensiveLine },
  option: ClubMarkingSelectionOption,
): boolean {
  if (option.disabled) return false
  return option.kind === 'marking'
    ? tactics.markingStyle === option.value
    : tactics.defensiveLine === option.value
}

const PITCH_LAYOUT: Record<FormationId, { x: number; y: number }[]> = {
  '4-3-3': [
    { x: 50, y: 88 },
    { x: 82, y: 68 },
    { x: 62, y: 72 },
    { x: 38, y: 72 },
    { x: 18, y: 68 },
    { x: 50, y: 52 },
    { x: 68, y: 48 },
    { x: 32, y: 48 },
    { x: 78, y: 28 },
    { x: 22, y: 28 },
    { x: 50, y: 18 },
  ],
  '4-4-2': [
    { x: 50, y: 88 },
    { x: 82, y: 68 },
    { x: 62, y: 72 },
    { x: 38, y: 72 },
    { x: 18, y: 68 },
    { x: 82, y: 42 },
    { x: 62, y: 48 },
    { x: 38, y: 48 },
    { x: 18, y: 42 },
    { x: 62, y: 20 },
    { x: 38, y: 20 },
  ],
}

const VIEW_Y_OFFSET: Record<PitchViewMode, number> = {
  attack: -6,
  standard: 0,
  defense: 6,
}

export function getPitchSlotPositions(
  formationId: FormationId,
  viewMode: PitchViewMode,
): { x: number; y: number }[] {
  const layout = PITCH_LAYOUT[formationId] ?? PITCH_LAYOUT['4-3-3']
  const offset = VIEW_Y_OFFSET[viewMode]
  return layout.map((point) => ({
    x: point.x,
    y: Math.min(92, Math.max(8, point.y + offset)),
  }))
}

export function getPlayerShirtNumber(playerId: string, slotIndex: number): number {
  let hash = 0
  for (let index = 0; index < playerId.length; index += 1) {
    hash = (hash * 31 + playerId.charCodeAt(index)) >>> 0
  }
  const derived = (hash % 98) + 1
  return slotIndex === 0 ? 1 : derived
}

export const MAX_BENCH_SLOTS = 7

export function getPlayerShortName(name: string): string {
  const parts = name.trim().split(/\s+/)
  return (parts[parts.length - 1] ?? name).toUpperCase()
}

export type TacticsDragPayload =
  | { source: 'slot'; slotIndex: number; playerId: string | null }
  | { source: 'bench'; playerId: string }

export const TACTICS_DRAG_MIME = 'application/x-life-manager-tactics'

export function encodeTacticsDragPayload(payload: TacticsDragPayload): string {
  return JSON.stringify(payload)
}

export function decodeTacticsDragPayload(raw: string): TacticsDragPayload | null {
  try {
    const parsed = JSON.parse(raw) as TacticsDragPayload
    if (parsed.source === 'slot' && typeof parsed.slotIndex === 'number') return parsed
    if (parsed.source === 'bench' && typeof parsed.playerId === 'string') return parsed
    return null
  } catch {
    return null
  }
}

export const FORMATION_SELECT_OPTIONS: { value: FormationId; label: string }[] = [
  { value: '4-3-3', label: '4-3-3 Ofensivo' },
  { value: '4-4-2', label: '4-4-2 Equilibrado' },
]

export const ATTACK_FOCUS_OPTIONS = [
  { value: 'balanced_width', label: 'Ambos os lados' },
  { value: 'narrow', label: 'Pelo meio' },
  { value: 'crosses', label: 'Cruzar mais' },
] as const

export const MENTALITY_STEPS: Mentality[] = [
  'very_defensive',
  'defensive',
  'balanced',
  'offensive',
  'very_offensive',
]

export const MENTALITY_STEP_LABELS = ['Baixa', 'Moderada', 'Normal', 'Alta', 'Muito alta']

function hashPlayerSeed(playerId: string, salt: string): number {
  let hash = 0
  const value = `${playerId}_${salt}`
  for (let index = 0; index < value.length; index += 1) {
    hash = (hash * 31 + value.charCodeAt(index)) >>> 0
  }
  return hash
}

export function derivePlayerEnergy(player: Player): number {
  const seed = hashPlayerSeed(player.id, 'energy') % 18
  return Math.min(100, Math.max(35, Math.round(player.attributes.stamina * 0.82 + seed)))
}

export function derivePlayerCondition(player: Player): number {
  const seed = hashPlayerSeed(player.id, 'condition') % 10
  return Math.min(100, Math.max(40, player.overall + seed - 4))
}

export function getMoraleTableLabel(morale: PlayerMoraleDisplay): string {
  if (morale.label === 'Excelente') return 'Ótima'
  if (morale.label === 'Boa') return 'Boa'
  if (morale.label === 'Regular') return 'Média'
  return 'Baixa'
}

export function getPitchPlayerCaption(player: Player): string {
  const abbrev = getPositionAbbreviation(player.position)
  const energy = derivePlayerEnergy(player)
  return `${player.name.split(' ').slice(-1)[0]} (${abbrev}) - ${energy}%`
}

export function getTeamAverageFatigue(starters: Player[]): number {
  if (starters.length === 0) return 0
  const total = starters.reduce((sum, player) => sum + (100 - derivePlayerEnergy(player)), 0)
  return Math.round((total / starters.length) * 10) / 10
}

export function getTeamMoraleHeadline(squad: Player[]): string {
  const scores = squad.map((player) => {
    const seed = hashPlayerSeed(player.id, 'morale') % 12
    return player.overall + seed - 4
  })
  const average = scores.reduce((sum, value) => sum + value, 0) / Math.max(scores.length, 1)
  if (average >= 78) return 'Muito alta'
  if (average >= 68) return 'Alta'
  if (average >= 58) return 'Estável'
  return 'Baixa'
}

export function getLineupSlotIndex(lineup: (string | null)[], playerId: string): number {
  return lineup.findIndex((id) => id === playerId)
}

export function deriveSetPieceRoles(lineup: (string | null)[], squad: Player[]) {
  const starters = lineup
    .map((id) => (id ? squad.find((player) => player.id === id) : undefined))
    .filter((player): player is Player => Boolean(player))

  const pickBest = (score: (player: Player) => number) =>
    [...starters].sort((a, b) => score(b) - score(a))[0]

  return {
    captain: pickBest((player) => player.attributes.leadership),
    shortFreeKicks: pickBest((player) => player.attributes.passing),
    penalties: pickBest((player) => player.attributes.finishing),
    corners: pickBest((player) => player.attributes.passing + player.attributes.dribbling * 0.2),
  }
}

export function getAttackFocusInstruction(
  sectorInstructions: { sector: string; instruction: string }[],
): string {
  return sectorInstructions.find((entry) => entry.sector === 'attack')?.instruction ?? 'balanced_width'
}
