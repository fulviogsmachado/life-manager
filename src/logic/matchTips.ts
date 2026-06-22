import { estimateClubTeamStrength, getClubDisplayName } from './opponentTeam'
import { applyTacticsToStrength } from './tacticsEffect'
import type { Coach, MatchResult } from '../types'
import type { MatchTactics } from '../types/tactics.types'

export function generatePreMatchTips(input: {
  opponentClubId: string
  coach: Coach
  isCoachHome: boolean
  coachTactics: MatchTactics
}): string[] {
  const tips: string[] = []
  const opponentStrength = estimateClubTeamStrength(input.opponentClubId)

  if (opponentStrength >= 70) {
    tips.push('O adversário tem elenco forte — considere linha de defesa mais baixa.')
  } else if (opponentStrength <= 55) {
    tips.push('Adversário mais fraco — pode pressionar com mentalidade ofensiva.')
  }

  if (input.coach.attributes.tactics >= 12) {
    tips.push('Sua leitura tática é boa — ajuste instruções por setor conforme o jogo.')
  } else {
    tips.push('Invista em cursos de tática para desbloquear leituras mais precisas.')
  }

  if (input.coachTactics.defensiveLine === 'high' && opponentStrength >= 65) {
    tips.push('Linha alta contra time forte pelos lados — risco de contra-ataques.')
  }

  if (input.isCoachHome) {
    tips.push('Mando de campo favorece levemente — aproveite para impor ritmo.')
  }

  return tips.slice(0, 3)
}

export function generateLiveMatchTips(input: {
  displayMinute: number
  liveScore: { home: number; away: number }
  isCoachHome: boolean
  coachTactics: MatchTactics
}): string[] {
  const coachGoals = input.isCoachHome ? input.liveScore.home : input.liveScore.away
  const opponentGoals = input.isCoachHome ? input.liveScore.away : input.liveScore.home
  const diff = coachGoals - opponentGoals
  const tips: string[] = []

  if (diff < 0 && input.displayMinute >= 60) {
    tips.push('Perdendo no fim de jogo — considere mentalidade mais ofensiva.')
  }

  if (diff > 0 && input.displayMinute >= 70) {
    tips.push('Na frente — pode fechar o jogo com linha mais baixa.')
  }

  if (diff === 0 && input.displayMinute >= 75) {
    tips.push('Empate apertado — vale arriscar nos últimos minutos.')
  }

  if (input.coachTactics.mentality === 'very_offensive' && diff < 0) {
    tips.push('Muito exposto no ataque — avalie recuar a linha defensiva.')
  }

  if (tips.length === 0) {
    tips.push('Mantenha o foco — ajustes táticos podem mudar o restante da partida.')
  }

  return tips.slice(0, 3)
}

export interface MatchStatsSummary {
  homePossession: number
  awayPossession: number
  homeShots: number
  awayShots: number
  homeShotsOnTarget: number
  awayShotsOnTarget: number
  homePassAccuracy: number
  awayPassAccuracy: number
}

export function estimateMatchStats(input: {
  homeStrength: number
  awayStrength: number
  events: MatchResult['events']
  homeClubId: string
  awayClubId: string
}): MatchStatsSummary {
  const totalStrength = input.homeStrength + input.awayStrength
  const homeShareFallback = totalStrength > 0 ? input.homeStrength / totalStrength : 0.5

  const homeGoals = input.events.filter(
    (event) => event.type === 'goal' && event.scorerClubId === input.homeClubId,
  ).length
  const awayGoals = input.events.filter(
    (event) => event.type === 'goal' && event.scorerClubId === input.awayClubId,
  ).length

  const homeName = getClubDisplayName(input.homeClubId)
  const homeChances = input.events.filter(
    (e) => e.type === 'chance' && e.description.includes(homeName),
  ).length
  const awayChances = input.events.filter(
    (e) => e.type === 'chance' && !e.description.includes(homeName),
  ).length

  const homeShots = Math.max(homeGoals + homeChances, Math.round(homeShareFallback * 10))
  const awayShots = Math.max(awayGoals + awayChances, Math.round((1 - homeShareFallback) * 10))

  const possessionTotal = homeShots + awayShots || 1
  const homePossession = Math.round((homeShots / possessionTotal) * 100)

  return {
    homePossession,
    awayPossession: 100 - homePossession,
    homeShots,
    awayShots,
    homeShotsOnTarget: Math.max(homeGoals, Math.round(homeShots * 0.5)),
    awayShotsOnTarget: Math.max(awayGoals, Math.round(awayShots * 0.5)),
    homePassAccuracy: Math.min(92, Math.max(68, Math.round(72 + homeShareFallback * 18))),
    awayPassAccuracy: Math.min(92, Math.max(68, Math.round(72 + (1 - homeShareFallback) * 18))),
  }
}

export function computeCoachRecordFromHistory(
  coach: Coach,
  clubId: string,
): { wins: number; draws: number; losses: number; winRate: number } {
  let wins = 0
  let draws = 0
  let losses = 0

  for (const event of coach.careerHistory) {
    if (event.type !== 'match') continue
    const match = event.description.match(/Partida: .+ (\d+) x (\d+)/)
    if (!match) continue

    const homeGoals = Number.parseInt(match[1], 10)
    const awayGoals = Number.parseInt(match[2], 10)
    if (Number.isNaN(homeGoals) || Number.isNaN(awayGoals)) continue

    const isHome = event.description.includes(coach.currentClubId ?? clubId)
    void isHome

    if (homeGoals === awayGoals) {
      draws += 1
    } else if (homeGoals > awayGoals) {
      wins += 1
    } else {
      losses += 1
    }
  }

  const total = wins + draws + losses
  return {
    wins,
    draws,
    losses,
    winRate: total > 0 ? Math.round((wins / total) * 100) : 0,
  }
}

export function estimateEffectiveStrength(
  baseStrength: number,
  tactics: MatchTactics,
): number {
  return applyTacticsToStrength(baseStrength, tactics)
}
