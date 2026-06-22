import type { PlayerAttributes } from '../types'

export const PLAYER_ATTRIBUTE_LABELS: Record<keyof PlayerAttributes, string> = {
  finishing: 'Finalização',
  passing: 'Passe',
  dribbling: 'Drible',
  firstTouch: 'Primeiro Toque',
  heading: 'Cabeceio',
  marking: 'Marcação',
  tackling: 'Desarme',
  interception: 'Interceptação',
  positioning: 'Posicionamento',
  vision: 'Visão de Jogo',
  decisionMaking: 'Tomada de Decisão',
  concentration: 'Concentração',
  composure: 'Compostura',
  leadership: 'Liderança',
  pace: 'Velocidade',
  acceleration: 'Aceleração',
  agility: 'Agilidade',
  stamina: 'Resistência',
  strength: 'Força',
  jumping: 'Impulsão',
  reflexes: 'Reflexos',
  goalkeeperDefending: 'Defesa de Goleiro',
  rushingOut: 'Saída do Gol',
  footwork: 'Jogo com os Pés',
}

/** Abreviações para cabeçalho da tabela do elenco. */
export const PLAYER_ATTRIBUTE_ABBR: Record<keyof PlayerAttributes, string> = {
  finishing: 'FIN',
  passing: 'PAS',
  dribbling: 'DRI',
  firstTouch: 'PTQ',
  heading: 'CAB',
  marking: 'MAR',
  tackling: 'DES',
  interception: 'INT',
  positioning: 'POS',
  vision: 'VIS',
  decisionMaking: 'TD',
  concentration: 'CON',
  composure: 'COM',
  leadership: 'LID',
  pace: 'VEL',
  acceleration: 'ACE',
  agility: 'AGI',
  stamina: 'RES',
  strength: 'FOR',
  jumping: 'IMP',
  reflexes: 'REF',
  goalkeeperDefending: 'DEG',
  rushingOut: 'SAI',
  footwork: 'JCP',
}

export const PLAYER_ATTRIBUTE_KEYS = Object.keys(
  PLAYER_ATTRIBUTE_LABELS,
) as (keyof PlayerAttributes)[]

export const GOALKEEPER_ATTRIBUTE_KEYS: (keyof PlayerAttributes)[] = [
  'reflexes',
  'goalkeeperDefending',
  'rushingOut',
  'footwork',
]

export const OUTFIELD_ATTRIBUTE_KEYS: (keyof PlayerAttributes)[] =
  PLAYER_ATTRIBUTE_KEYS.filter((key) => !GOALKEEPER_ATTRIBUTE_KEYS.includes(key))
