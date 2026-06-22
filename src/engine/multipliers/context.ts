import type { AttributeKey } from '../attributes'
import type { ActionContext, MatchContext } from '../types'

/**
 * Multiplicador_Contexto (seção 4.5).
 *
 * 5 grupos de fatores externos/dinâmicos. Regra de ouro: contexto NUNCA substitui
 * a qualidade do jogador (limites de intensidade leve/médio/alto).
 *
 * Itens que são "taxa de erro/risco" (ex.: "erros defensivos +10%") NÃO entram no
 * multiplicador de atributo — saem em `contextOutcomeEffects` e são usados na
 * resolução da ação.
 */

type Delta = Partial<Record<AttributeKey, number>>

/** Soma deltas de atributo de cada grupo de contexto. */
function collectDeltas(context: MatchContext, action: ActionContext): Delta {
  const deltas: Delta[] = []

  // 1) Pressão da partida
  switch (context.pressure) {
    case 'important':
      deltas.push({ composure: -0.05, decisions: -0.05, concentration: -0.05 })
      break
    case 'decisive':
      deltas.push({
        composure: -0.1,
        decisions: -0.08,
        concentration: -0.08,
        finishing: action.underPressure ? 0.05 : 0,
      })
      break
    case 'survival':
      deltas.push({ composure: -0.15, decisions: -0.1, concentration: -0.1 })
      break
    case 'normal':
      break
  }

  // 2) Estado do jogo (placar e minuto)
  if (context.score === 'winning') {
    deltas.push({ composure: 0.05, aggression: -0.05 })
  } else if (context.score === 'losing') {
    deltas.push({ aggression: 0.1, composure: -0.08, decisions: -0.05 })
    if (context.minute >= 75) deltas.push({ finishing: 0.15 }) // últimos 15 min perdendo
  }
  if (context.recentGoal === 'scored') {
    deltas.push({ passing: 0.05, decisions: 0.05 })
  } else if (context.recentGoal === 'conceded') {
    deltas.push({ composure: -0.08, decisions: -0.05 })
  }

  // 3) Qualidade do adversário
  switch (context.opponentQuality) {
    case 'weak':
      deltas.push({ composure: 0.05, decisions: 0.05 })
      break
    case 'strong':
      deltas.push({ decisions: -0.08, composure: -0.08 })
      break
    case 'elite':
      deltas.push({ composure: -0.12, decisions: -0.1, technique: -0.1 })
      break
    case 'equivalent':
      break
  }

  // 4) Ambiente
  if (context.venue === 'home') deltas.push({ decisions: 0.05, composure: 0.05 })
  else deltas.push({ decisions: -0.05 })

  if (context.weather === 'rain') deltas.push({ passing: -0.08, firstTouch: -0.1 })
  else if (context.weather === 'heat') deltas.push({ stamina: -0.1, pace: -0.05 })

  if (context.poorPitch) deltas.push({ passing: -0.1, dribbling: -0.12, firstTouch: -0.08 })

  // 5) Eventos dinâmicos
  if (context.yellowCard) deltas.push({ marking: -0.1, aggression: -0.15, tackling: -0.08 })

  return deltas.reduce<Delta>((acc, d) => {
    for (const key of Object.keys(d) as AttributeKey[]) {
      acc[key] = (acc[key] ?? 0) + (d[key] ?? 0)
    }
    return acc
  }, {})
}

export function contextMultiplier(
  attribute: AttributeKey,
  context: MatchContext,
  action: ActionContext = {},
): number {
  const deltas = collectDeltas(context, action)
  return 1 + (deltas[attribute] ?? 0)
}

/** Efeitos de erro/risco do contexto, usados na resolução da ação (não no atributo). */
export interface ContextOutcomeEffects {
  /** Multiplicador da taxa de erro técnico (1 = normal). */
  technicalErrorRate: number
  /** Multiplicador do risco de erro defensivo. */
  defensiveErrorRate: number
  /** Multiplicador de consumo de energia (calor etc.). */
  fatigueRate: number
}

export function contextOutcomeEffects(context: MatchContext): ContextOutcomeEffects {
  let technicalErrorRate = 1.0
  let defensiveErrorRate = 1.0
  let fatigueRate = 1.0

  if (context.pressure === 'survival') defensiveErrorRate += 0.1
  if (context.score === 'winning') technicalErrorRate -= 0.08
  if (context.score === 'losing') {
    technicalErrorRate += 0.08
    if (context.minute >= 75) {
      technicalErrorRate += 0.2
      defensiveErrorRate += 0.1
    }
  }
  if (context.recentGoal === 'conceded') technicalErrorRate += 0.1
  if (context.opponentQuality === 'strong') technicalErrorRate += 0.1
  if (context.opponentQuality === 'elite') defensiveErrorRate += 0.12
  if (context.venue === 'away') technicalErrorRate += 0.05
  if (context.weather === 'rain') technicalErrorRate += 0.12
  if (context.weather === 'heat') fatigueRate += 0.15
  if (context.poorPitch) technicalErrorRate += 0.08

  return { technicalErrorRate, defensiveErrorRate, fatigueRate }
}
