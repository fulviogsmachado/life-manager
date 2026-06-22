/**
 * Motor de simulação "Life Manager" — camada de regras (backend puro, sem UI).
 *
 * Ponto de entrada público. Veja README.md para a arquitetura.
 */
export * from './attributes'
export * from './types'
export * from './effectiveAttribute'
export * from './multipliers/energy'
export * from './multipliers/morale'
export * from './multipliers/mentality'
export * from './multipliers/context'
export * from './multipliers/tactics'
export * from './actions/pass'
export * from './actions/shot'
export * from './simulation/gameState'
export * from './simulation/possession'
export * from './simulation/eventEngine'
export * from './development/growth'
export * from './adapters/playerAdapter'
export * from './adapters/tacticsAdapter'
