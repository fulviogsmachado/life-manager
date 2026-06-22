import type { MatchFlowStage } from '../../mocks/matchFlow'

export type MatchSessionPhase = 'idle' | MatchFlowStage

export type ParsedMatchRoute = MatchFlowStage | 'root' | 'invalid' | 'none'

export interface MatchRouteValidation {
  allowed: boolean
  redirectTo?: string
  message?: string
}
