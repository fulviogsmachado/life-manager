export interface PostMatchTeamSummary {
  clubId: string
  name: string
  recordLabel: string
  isCoachClub: boolean
}

export interface PostMatchPlayerRatingRow {
  id: string
  name: string
  positionLabel: string
  rating: number
  goals: number
  isManOfTheMatch: boolean
}

export interface PostMatchManOfTheMatch {
  playerId: string
  name: string
  rating: number
  statsLine: string
}

export interface PostMatchDisciplinaryStats {
  fouls: number
  corners: number
  yellowCards: number
  redCards: number
}

export interface PostMatchOverview {
  headerSubtitle: string
  dateLabel: string
  homeTeam: PostMatchTeamSummary
  awayTeam: PostMatchTeamSummary
  homeGoals: number
  awayGoals: number
  homeRatings: PostMatchPlayerRatingRow[]
  awayRatings: PostMatchPlayerRatingRow[]
  homeBenchCount: number
  awayBenchCount: number
  manOfTheMatch: PostMatchManOfTheMatch | null
  possessionHome: number
  possessionAway: number
  shotsHome: number
  shotsAway: number
  disciplinary: PostMatchDisciplinaryStats
  boardLine: string
  reputationLine: string
  nextCommitmentLabel: string
  outcomeLabel: string
}
