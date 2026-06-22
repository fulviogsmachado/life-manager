/**
 * @life-manager/backend
 *
 * Backend puro do Life Manager — lógica de simulação e gestão sem UI.
 *
 * Camadas:
 * - entities/     Modelos de domínio (Player, Club, Staff, Finanças...)
 * - systems/      Regras de negócio por área (finanças, transferências...)
 * - game/         Orquestração (GameWorld, processamento diário)
 * - persistence/  Save/load
 *
 * O motor de partida vive em `src/engine/` e é consumido via MatchSimulationService.
 */

export * from './entities'

export * from './systems/finance/FinanceService'
export * from './systems/transfers/TransferService'
export * from './systems/scouting/ScoutingService'
export * from './systems/training/TrainingService'
export * from './systems/development/DevelopmentService'
export * from './systems/reputation/ReputationService'
export * from './systems/staff/StaffImpactService'
export * from './systems/stadium/StadiumService'
export * from './systems/match/MatchSimulationService'

export * from './game/WorldState'
export * from './game/DayProcessor'
export * from './game/GameWorld'

export * from './persistence/SaveRepository'

// Re-export do motor de simulação (atributo efetivo, multiplicadores, xG)
export {
  computeEffectiveAttribute,
  effectiveAttributeBreakdown,
  runDeepMatchSimulation,
} from '../../src/engine/index'
