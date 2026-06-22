export interface MatchEvent {
  minute: number
  type: string
  /** Descrição do lance em PT-BR */
  description: string
  scorerPlayerId?: string
  scorerClubId?: string
}

export interface MatchResult {
  homeClubId: string
  awayClubId: string
  homeGoals: number
  awayGoals: number
  events: MatchEvent[]
}
