import type { PlayerAttributes, Position } from '../types'

function hashSeed(value: string): number {
  let hash = 0
  for (let index = 0; index < value.length; index += 1) {
    hash = (hash * 31 + value.charCodeAt(index)) >>> 0
  }
  return hash
}

function clampStat(value: number): number {
  return Math.max(1, Math.min(20, Math.round(value)))
}

function noise(seed: number, offset: number): number {
  return ((seed >> offset) & 7) - 3
}

type AttributeBias = Partial<Record<keyof PlayerAttributes, number>>

const BASE_BIASES: Record<
  'goalkeeper' | 'defender' | 'midfielder' | 'attacker',
  AttributeBias
> = {
  goalkeeper: {
    reflexes: 5,
    goalkeeperDefending: 5,
    rushingOut: 3,
    footwork: 3,
    positioning: 2,
    composure: 2,
    concentration: 2,
    decisionMaking: 1,
    passing: 0,
    firstTouch: 0,
    agility: 1,
    jumping: 1,
    strength: 1,
    stamina: 0,
    finishing: -4,
    dribbling: -4,
    heading: -2,
    marking: -3,
    tackling: -3,
    interception: -2,
    vision: -1,
    leadership: 0,
    pace: -2,
    acceleration: -2,
  },
  defender: {
    marking: 4,
    tackling: 4,
    interception: 3,
    positioning: 3,
    heading: 3,
    strength: 2,
    jumping: 2,
    concentration: 1,
    composure: 1,
    passing: 0,
    decisionMaking: 1,
    leadership: 1,
    stamina: 1,
    pace: 0,
    acceleration: 0,
    agility: 0,
    finishing: -2,
    dribbling: -1,
    vision: -1,
    firstTouch: 0,
    reflexes: -6,
    goalkeeperDefending: -6,
    rushingOut: -6,
    footwork: -4,
  },
  midfielder: {
    passing: 3,
    vision: 3,
    firstTouch: 2,
    decisionMaking: 2,
    dribbling: 1,
    stamina: 2,
    positioning: 1,
    concentration: 1,
    composure: 1,
    tackling: 1,
    interception: 1,
    leadership: 1,
    pace: 0,
    acceleration: 0,
    agility: 1,
    finishing: 0,
    marking: 0,
    heading: -1,
    strength: 0,
    jumping: 0,
    reflexes: -6,
    goalkeeperDefending: -6,
    rushingOut: -6,
    footwork: -4,
  },
  attacker: {
    finishing: 4,
    dribbling: 3,
    firstTouch: 2,
    pace: 2,
    acceleration: 2,
    agility: 2,
    composure: 1,
    decisionMaking: 1,
    heading: 1,
    jumping: 1,
    passing: 0,
    vision: 1,
    stamina: 0,
    marking: -3,
    tackling: -3,
    interception: -2,
    positioning: -1,
    concentration: 0,
    leadership: 0,
    strength: 0,
    reflexes: -6,
    goalkeeperDefending: -6,
    rushingOut: -6,
    footwork: -4,
  },
}

function getPositionGroup(position: Position): keyof typeof BASE_BIASES {
  if (position === 'goalkeeper') return 'goalkeeper'
  if (
    position === 'center_back' ||
    position === 'right_back' ||
    position === 'left_back' ||
    position === 'defensive_midfielder'
  ) {
    return 'defender'
  }
  if (position === 'striker' || position === 'right_winger' || position === 'left_winger') {
    return 'attacker'
  }
  return 'midfielder'
}

export function generatePlayerAttributes(
  playerId: string,
  position: Position,
  overall: number,
): PlayerAttributes {
  const seed = hashSeed(playerId)
  const base = overall / 5
  const group = getPositionGroup(position)
  const bias = BASE_BIASES[group]

  const build = (key: keyof PlayerAttributes, offset: number): number => {
    return clampStat(base + (bias[key] ?? 0) + noise(seed, offset))
  }

  return {
    finishing: build('finishing', 0),
    passing: build('passing', 2),
    dribbling: build('dribbling', 4),
    firstTouch: build('firstTouch', 6),
    heading: build('heading', 8),
    marking: build('marking', 10),
    tackling: build('tackling', 12),
    interception: build('interception', 14),
    positioning: build('positioning', 16),
    vision: build('vision', 18),
    decisionMaking: build('decisionMaking', 20),
    concentration: build('concentration', 22),
    composure: build('composure', 24),
    leadership: build('leadership', 26),
    pace: build('pace', 28),
    acceleration: build('acceleration', 1),
    agility: build('agility', 3),
    stamina: build('stamina', 5),
    strength: build('strength', 7),
    jumping: build('jumping', 9),
    reflexes: build('reflexes', 11),
    goalkeeperDefending: build('goalkeeperDefending', 13),
    rushingOut: build('rushingOut', 15),
    footwork: build('footwork', 17),
  }
}

export function computeOverallFromAttributes(
  position: Position,
  attributes: PlayerAttributes,
): number {
  const group = getPositionGroup(position)
  const weights: Record<keyof PlayerAttributes, number> = {
    finishing: group === 'attacker' ? 2 : 0.5,
    passing: group === 'midfielder' ? 2 : 1,
    dribbling: group === 'attacker' ? 1.5 : 0.8,
    firstTouch: 1,
    heading: group === 'defender' ? 1.5 : 0.6,
    marking: group === 'defender' ? 2 : 0.5,
    tackling: group === 'defender' ? 2 : 0.5,
    interception: group === 'defender' ? 1.5 : 0.5,
    positioning: 1.2,
    vision: group === 'midfielder' ? 1.5 : 0.8,
    decisionMaking: 1,
    concentration: 1,
    composure: 1,
    leadership: 0.8,
    pace: group === 'attacker' ? 1.5 : 1,
    acceleration: 1,
    agility: 1,
    stamina: 1,
    strength: group === 'defender' ? 1.2 : 0.8,
    jumping: 0.8,
    reflexes: group === 'goalkeeper' ? 2.5 : 0.2,
    goalkeeperDefending: group === 'goalkeeper' ? 2.5 : 0.2,
    rushingOut: group === 'goalkeeper' ? 1.5 : 0.2,
    footwork: group === 'goalkeeper' ? 1.5 : 0.2,
  }

  let total = 0
  let weightSum = 0
  for (const [key, weight] of Object.entries(weights) as [keyof PlayerAttributes, number][]) {
    total += attributes[key] * weight
    weightSum += weight
  }

  return Math.min(99, Math.max(1, Math.round((total / weightSum) * 5)))
}
