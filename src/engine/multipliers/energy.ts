import { ATTRIBUTE_LAYER, type AttributeKey, type AttributeLayer } from '../attributes'
import type { InjuryHistory, PositionRole } from '../types'

/**
 * Multiplicador_Energia (seção 4.3).
 *
 * A energia (0–100) aplica eficiência em 3 camadas com curva NÃO-LINEAR.
 * Regra de ouro: físico cai primeiro, mental depois (mas é mais decisivo).
 */

interface EnergyBand {
  /** Limite inferior (inclusive) da faixa de energia. */
  min: number
  physical: number
  technical: number
  mental: number
}

// Faixas da seção 4.3 (da maior energia para a menor).
const ENERGY_BANDS: EnergyBand[] = [
  { min: 90, physical: 1.0, technical: 1.0, mental: 1.0 },
  { min: 75, physical: 0.97, technical: 0.98, mental: 1.0 },
  { min: 60, physical: 0.92, technical: 0.94, mental: 0.96 },
  { min: 45, physical: 0.85, technical: 0.88, mental: 0.9 },
  { min: 30, physical: 0.75, technical: 0.8, mental: 0.82 },
  { min: 15, physical: 0.6, technical: 0.7, mental: 0.75 },
  { min: 0, physical: 0.4, technical: 0.55, mental: 0.6 },
]

function bandForEnergy(energy: number): EnergyBand {
  const clamped = Math.max(0, Math.min(100, energy))
  return ENERGY_BANDS.find((band) => clamped >= band.min) ?? ENERGY_BANDS[ENERGY_BANDS.length - 1]
}

export function energyMultiplierForLayer(layer: AttributeLayer, energy: number): number {
  return bandForEnergy(energy)[layer]
}

export function energyMultiplier(attribute: AttributeKey, energy: number): number {
  return energyMultiplierForLayer(ATTRIBUTE_LAYER[attribute], energy)
}

// —— Consumo de energia por minuto (seção 4.3) —— //

const BASE_CONSUMPTION_BY_ROLE: Record<PositionRole, number> = {
  goalkeeper: 0.5,
  defender: 0.8,
  defensive_midfielder: 1.2, // Volante
  fullback: 1.3, // Lateral
  midfielder: 1.1, // Meia
  winger: 1.4, // Ponta
  forward: 1.0, // Centroavante
}

/** Índice de Trabalho: jogador incansável paga com energia. */
export function workRateConsumptionMultiplier(workRate: number): number {
  // 50 -> 0.8x, 70 -> 1.0x, 85 -> 1.15x, 95 -> 1.3x (interpolado).
  return interpolate(workRate, [
    [50, 0.8],
    [70, 1.0],
    [85, 1.15],
    [95, 1.3],
  ])
}

/** Resistência: jogador resistente economiza energia. */
export function staminaConsumptionMultiplier(stamina: number): number {
  // 50 -> 1.25x, 70 -> 1.10x, 85 -> 0.90x, 95 -> 0.80x (interpolado).
  return interpolate(stamina, [
    [50, 1.25],
    [70, 1.1],
    [85, 0.9],
    [95, 0.8],
  ])
}

/**
 * Consumo por minuto = Base_Posição × Intensidade_Tática × Mult_ÍndiceTrabalho ÷ Mult_Resistência.
 */
export function energyConsumptionPerMinute(input: {
  role: PositionRole
  tacticalIntensity: number // derivado de estilo + mentalidade (~0.8 a ~1.6)
  workRate: number
  stamina: number
}): number {
  const base = BASE_CONSUMPTION_BY_ROLE[input.role]
  return (
    (base * input.tacticalIntensity * workRateConsumptionMultiplier(input.workRate)) /
    staminaConsumptionMultiplier(input.stamina)
  )
}

/** Consumo de energia por tick de simulação. */
export function consumeEnergyForTick(
  role: PositionRole,
  stamina: number,
  workRate: number,
  tacticalIntensity: number,
  ticksPerMinute = 3,
): number {
  return energyConsumptionPerMinute({ role, tacticalIntensity, workRate, stamina }) / ticksPerMinute
}

// —— Risco de lesão (seção 4.3) —— //

export type ActionIntensity = 'light_run' | 'sprint' | 'tackle' | 'aerial' | 'high_press'

const ACTION_INTENSITY_RISK: Record<ActionIntensity, number> = {
  light_run: 0.5,
  sprint: 1.2,
  tackle: 1.5,
  aerial: 1.3,
  high_press: 1.4,
}

const INJURY_HISTORY_RISK: Record<InjuryHistory, number> = {
  none: 1.0,
  one_recent: 1.3,
  recurrent: 1.6,
  chronic: 2.2,
}

/** Energia é o maior fator de risco. */
export function fatigueRiskMultiplier(energy: number): number {
  // 100 -> 1.0x, 75 -> 1.1x, 50 -> 1.5x, 30 -> 2.2x, 15 -> 3.5x (interpolado).
  return interpolate(energy, [
    [100, 1.0],
    [75, 1.1],
    [50, 1.5],
    [30, 2.2],
    [15, 3.5],
  ])
}

const BASE_INJURY_RISK = 0.0002 // 0.02% por evento físico intenso

export function injuryRisk(input: {
  action: ActionIntensity
  energy: number
  history: InjuryHistory
}): number {
  return (
    BASE_INJURY_RISK *
    ACTION_INTENSITY_RISK[input.action] *
    fatigueRiskMultiplier(input.energy) *
    INJURY_HISTORY_RISK[input.history]
  )
}

/** Interpolação linear por pontos de ancoragem (ordenados por x). */
function interpolate(x: number, points: [number, number][]): number {
  const sorted = [...points].sort((a, b) => a[0] - b[0])
  if (x <= sorted[0][0]) return sorted[0][1]
  if (x >= sorted[sorted.length - 1][0]) return sorted[sorted.length - 1][1]

  for (let i = 0; i < sorted.length - 1; i += 1) {
    const [x0, y0] = sorted[i]
    const [x1, y1] = sorted[i + 1]
    if (x >= x0 && x <= x1) {
      const t = (x - x0) / (x1 - x0)
      return y0 + t * (y1 - y0)
    }
  }
  return sorted[sorted.length - 1][1]
}
