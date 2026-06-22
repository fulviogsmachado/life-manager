import type { MatchTactics } from '../types/tactics.types'

export interface TacticsStrengthModifiers {
  /** Multiplicador na força ofensiva (lambda de gols marcados). */
  attackMultiplier: number
  /** Multiplicador na vulnerabilidade defensiva (lambda de gols sofridos). */
  defenseMultiplier: number
}

/**
 * Ajusta força efetiva conforme a tática escolhida.
 *
 * Trade-offs (moderados para não quebrar o balanceamento):
 * - Mentalidade ofensiva aumenta potencial de gol, mas expõe a defesa.
 * - Linha alta pressiona mais, porém sofre contra-ataques.
 * - Contra-ataque reduz posse estimada, mas melhora eficiência ofensiva pontual.
 * - Marcação homem a homem gasta energia e abre espaços se mal aplicada.
 */
export function getTacticsModifiers(tactics: MatchTactics): TacticsStrengthModifiers {
  let attackMultiplier = 1
  let defenseMultiplier = 1

  switch (tactics.mentality) {
    case 'very_defensive':
      attackMultiplier *= 0.82
      defenseMultiplier *= 0.88
      break
    case 'defensive':
      attackMultiplier *= 0.92
      defenseMultiplier *= 0.94
      break
    case 'offensive':
      attackMultiplier *= 1.1
      defenseMultiplier *= 1.08
      break
    case 'very_offensive':
      attackMultiplier *= 1.18
      defenseMultiplier *= 1.15
      break
    default:
      break
  }

  switch (tactics.defensiveLine) {
    case 'low':
      attackMultiplier *= 0.95
      defenseMultiplier *= 0.92
      break
    case 'high':
      attackMultiplier *= 1.06
      defenseMultiplier *= 1.1
      break
    default:
      break
  }

  switch (tactics.playStyle) {
    case 'possession':
      attackMultiplier *= 1.04
      defenseMultiplier *= 0.98
      break
    case 'counter':
      attackMultiplier *= 1.07
      defenseMultiplier *= 1.03
      break
    case 'direct':
      attackMultiplier *= 1.05
      defenseMultiplier *= 1.04
      break
    default:
      break
  }

  switch (tactics.markingStyle) {
    case 'man':
      attackMultiplier *= 1.02
      defenseMultiplier *= 1.05
      break
    case 'mixed':
      attackMultiplier *= 1.01
      defenseMultiplier *= 1.02
      break
    default:
      break
  }

  for (const entry of tactics.sectorInstructions) {
    if (entry.sector === 'attack' && entry.instruction === 'crosses') {
      attackMultiplier *= 1.03
    }
    if (entry.sector === 'defense' && entry.instruction === 'sit_deep') {
      defenseMultiplier *= 0.96
      attackMultiplier *= 0.97
    }
    if (entry.sector === 'midfield' && entry.instruction === 'press') {
      attackMultiplier *= 1.02
      defenseMultiplier *= 1.03
    }
  }

  return { attackMultiplier, defenseMultiplier }
}

/** Converte força base + tática em força efetiva para o motor (média geométrica dos eixos). */
export function applyTacticsToStrength(baseStrength: number, tactics: MatchTactics): number {
  const { attackMultiplier, defenseMultiplier } = getTacticsModifiers(tactics)
  const effective = baseStrength * Math.sqrt(attackMultiplier / defenseMultiplier)
  return Math.min(100, Math.max(1, Math.round(effective)))
}

/** Ajusta lambdas separadamente (útil no recálculo parcial). */
export function applyTacticsToLambdas(
  baseLambda: number,
  isHome: boolean,
  tactics: MatchTactics,
  forAttack: boolean,
): number {
  const { attackMultiplier, defenseMultiplier } = getTacticsModifiers(tactics)
  const homeBonus = isHome ? 1 : 1

  if (forAttack) {
    return baseLambda * attackMultiplier * homeBonus
  }

  return baseLambda * defenseMultiplier
}
