export type Position =
  | 'goalkeeper'
  | 'center_back'
  | 'right_back'
  | 'left_back'
  | 'defensive_midfielder'
  | 'central_midfielder'
  | 'attacking_midfielder'
  | 'right_winger'
  | 'left_winger'
  | 'striker'

export interface PlayerAttributes {
  finishing: number
  passing: number
  dribbling: number
  firstTouch: number
  heading: number
  marking: number
  tackling: number
  interception: number
  positioning: number
  vision: number
  decisionMaking: number
  concentration: number
  composure: number
  leadership: number
  pace: number
  acceleration: number
  agility: number
  stamina: number
  strength: number
  jumping: number
  reflexes: number
  goalkeeperDefending: number
  rushingOut: number
  footwork: number
}

export interface Player {
  id: string
  name: string
  position: Position
  /** 1–100 */
  overall: number
  attributes: PlayerAttributes
  clubId: string
  age: number
}
