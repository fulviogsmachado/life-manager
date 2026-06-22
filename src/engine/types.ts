/** Mentalidade do jogador/equipe — 7 níveis (seção 4.1). */
export type Mentality =
  | 'very_defensive' // Muito Defensiva
  | 'defensive' // Defensiva
  | 'cautious' // Cautelosa
  | 'balanced' // Equilibrada
  | 'positive' // Positiva
  | 'attacking' // Atacante
  | 'very_attacking' // Muito Atacante

/** Estilo de jogo coletivo — 5 estilos (seção 4.2). */
export type PlayStyle =
  | 'tiki_taka' // Jogo de Posição / Tiki-Taka
  | 'gegenpressing' // Gegenpressing
  | 'counter_attack' // Contra-Ataque Rápido
  | 'vertical_possession' // Posse Direta / Vertical
  | 'low_block' // Bloco Baixo / Defensivo Organizado

/** Papel posicional simplificado para sinergia tática e consumo de energia. */
export type PositionRole =
  | 'goalkeeper'
  | 'defender'
  | 'fullback'
  | 'defensive_midfielder'
  | 'midfielder'
  | 'winger'
  | 'forward'

/** Tipo de passe — relevante para multiplicadores condicionais (vertical vs curto). */
export type PassType = 'short' | 'vertical' | 'long' | 'cross'

/**
 * Contexto da AÇÃO sendo resolvida. Vários multiplicadores são condicionais
 * (ex.: "Passe vertical +10%" só vale num passe vertical; bônus ofensivos só em
 * ações ofensivas). Este objeto carrega essas condições para os multiplicadores.
 */
export interface ActionContext {
  passType?: PassType
  /** A ação é ofensiva (finalizar, criar, progredir)? */
  offensive?: boolean
  /** A ação é defensiva (marcar, desarmar, interceptar)? */
  defensive?: boolean
  /** O jogador está sob pressão imediata de um marcador? */
  underPressure?: boolean
}

/** Tática do time (entrada para o multiplicador tático). */
export interface TeamTactics {
  playStyle: PlayStyle
  mentality: Mentality
}

/** Estado físico/psicológico do jogador na partida (seções 4.3 e 4.4). */
export interface PlayerMatchState {
  /** 0–100. */
  energy: number
  /** Moral individual 0–100. */
  morale: number
}

/** Histórico de lesões — fator do risco de lesão (seção 4.3). */
export type InjuryHistory = 'none' | 'one_recent' | 'recurrent' | 'chronic'

// —— Contexto externo/dinâmico (seção 4.5), agrupado em 5 fatores —— //

export type MatchPressure = 'normal' | 'important' | 'decisive' | 'survival'

export type ScoreState = 'winning' | 'draw' | 'losing'

export type OpponentQuality = 'weak' | 'equivalent' | 'strong' | 'elite'

export type Venue = 'home' | 'away'

export type Weather = 'clear' | 'rain' | 'heat'

export interface MatchContext {
  pressure: MatchPressure
  score: ScoreState
  minute: number
  /** Time marcou/sofreu gol há pouco (efeito momentâneo). */
  recentGoal?: 'scored' | 'conceded'
  opponentQuality: OpponentQuality
  venue: Venue
  weather: Weather
  poorPitch: boolean
  /** Eventos dinâmicos ativos sobre ESTE jogador / time. */
  yellowCard?: boolean
  sentOff?: boolean // expulsão (impacto de time)
}

/** Moral coletiva da equipe (seção 4.4). */
export interface CollectiveState {
  /** 0–100. */
  morale: number
}
