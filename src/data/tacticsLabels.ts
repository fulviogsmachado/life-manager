import type {
  DefensiveLine,
  MarkingStyle,
  Mentality,
  PlayStyle,
  TacticsSector,
} from '../types/tactics.types'

export const PLAY_STYLE_LABELS: Record<PlayStyle, string> = {
  possession: 'Posse de bola',
  counter: 'Contra-ataque',
  direct: 'Jogo direto',
  balanced: 'Equilibrado',
}

export const MARKING_STYLE_LABELS: Record<MarkingStyle, string> = {
  zonal: 'Marcação zonal',
  man: 'Marcação homem a homem',
  mixed: 'Marcação mista',
}

export const DEFENSIVE_LINE_LABELS: Record<DefensiveLine, string> = {
  low: 'Linha baixa',
  medium: 'Linha média',
  high: 'Linha alta',
}

export const MENTALITY_LABELS: Record<Mentality, string> = {
  very_defensive: 'Muito defensiva',
  defensive: 'Defensiva',
  balanced: 'Equilibrada',
  offensive: 'Ofensiva',
  very_offensive: 'Muito ofensiva',
}

export const SECTOR_LABELS: Record<TacticsSector, string> = {
  attack: 'Ataque',
  midfield: 'Meio-campo',
  defense: 'Defesa',
}

/** Instruções pré-definidas por setor (valor = chave em inglês). */
export const SECTOR_INSTRUCTION_OPTIONS: Record<TacticsSector, { value: string; label: string }[]> =
  {
    attack: [
      { value: 'balanced_width', label: 'Largura equilibrada' },
      { value: 'narrow', label: 'Jogar pelo meio' },
      { value: 'crosses', label: 'Cruzar mais' },
    ],
    midfield: [
      { value: 'hold_shape', label: 'Manter posição' },
      { value: 'press', label: 'Pressionar mais' },
      { value: 'support_attack', label: 'Apoiar o ataque' },
    ],
    defense: [
      { value: 'stay_compact', label: 'Manter compacto' },
      { value: 'step_up', label: 'Subir a linha' },
      { value: 'sit_deep', label: 'Recuar a defesa' },
    ],
  }

export const PLAY_STYLE_OPTIONS = Object.entries(PLAY_STYLE_LABELS) as [PlayStyle, string][]
export const MARKING_STYLE_OPTIONS = Object.entries(MARKING_STYLE_LABELS) as [
  MarkingStyle,
  string,
][]
export const DEFENSIVE_LINE_OPTIONS = Object.entries(DEFENSIVE_LINE_LABELS) as [
  DefensiveLine,
  string,
][]
export const MENTALITY_OPTIONS = Object.entries(MENTALITY_LABELS) as [Mentality, string][]

export function getSectorInstructionLabel(sector: TacticsSector, instruction: string): string {
  return (
    SECTOR_INSTRUCTION_OPTIONS[sector].find((option) => option.value === instruction)?.label ??
    instruction
  )
}
