import type { MatchFlowStage } from '../../mocks/matchFlow'
import { matchFlowStages, STAGE_PATHS } from './matchFlowGuard'
import type { MatchSessionPhase } from './matchFlow.types'

export type MatchStepAccess = 'active' | 'completed' | 'locked' | 'blocked'

export interface MatchStepNavState {
  stage: MatchFlowStage
  label: string
  path: string
  access: MatchStepAccess
}





/** Define quais etapas do stepper podem ser acessadas no estado atual. */
export function getMatchStepNavStates(
  phase: MatchSessionPhase,
  resultAvailable: boolean,
  currentStage: MatchFlowStage | null,
): MatchStepNavState[] {
  return matchFlowStages.map(({ stage, label, path }) => {
    if (stage === currentStage) {
      return { stage, label, path, access: 'active' }
    }

    if (stage === 'pre') {
      return {
        stage,
        label,
        path,
        access: phase === 'idle' ? 'locked' : 'completed',
      }
    }

    if (stage === 'live') {
      if (phase === 'post') {
        return { stage, label, path, access: 'blocked' }
      }
      if (phase === 'live') {
        return { stage, label, path, access: 'completed' }
      }
      return { stage, label, path, access: 'locked' }
    }

    if (phase === 'post' && resultAvailable) {
      return { stage, label, path, access: 'completed' }
    }

    return { stage, label, path, access: 'locked' }
  })
}

export function canNavigateToMatchStep(
  stage: MatchFlowStage,
  phase: MatchSessionPhase,
  resultAvailable: boolean,
): boolean {
  const access = getMatchStepNavStates(phase, resultAvailable, null).find((s) => s.stage === stage)?.access
  return access === 'completed' || access === 'active'
}

export function getLockedStepMessage(
  stage: MatchFlowStage,
  phase: MatchSessionPhase,
): string | undefined {
  if (stage === 'live') {
    if (phase === 'post') {
      return 'A partida já foi encerrada. Revise o relatório no pós-jogo.'
    }
    if (phase === 'pre' || phase === 'idle') {
      return 'Inicie a partida na preparação para liberar o ao vivo.'
    }
  }

  if (stage === 'post') {
    if (phase === 'live') {
      return 'Encerre a partida ao vivo para acessar o pós-jogo.'
    }
    if (phase === 'pre' || phase === 'idle') {
      return 'Complete a partida ao vivo antes de acessar o pós-jogo.'
    }
  }

  if (stage === 'pre' && phase === 'idle') {
    return 'Entre no fluxo de partida para acessar a preparação.'
  }

  return undefined
}

export interface MatchFlowResumeAction {
  label: string
  path: string
  hint?: string
}

/** CTA do Escritório conforme progresso salvo da sessão. */
export function getMatchFlowResumeAction(
  phase: MatchSessionPhase,
  resultAvailable: boolean,
): MatchFlowResumeAction {
  if (phase === 'post' && resultAvailable) {
    return {
      label: 'Ver pós-jogo',
      path: STAGE_PATHS.post,
      hint: 'Relatório da partida disponível',
    }
  }

  if (phase === 'live') {
    return {
      label: 'Retomar partida ao vivo',
      path: STAGE_PATHS.live,
      hint: 'Partida em andamento — progresso salvo',
    }
  }

  if (phase === 'pre') {
    return {
      label: 'Continuar preparação',
      path: STAGE_PATHS.pre,
      hint: 'Preparação em andamento',
    }
  }

  return {
    label: 'Preparar partida',
    path: STAGE_PATHS.pre,
  }
}

export function getMatchFlowExitMessage(phase: MatchSessionPhase): string | undefined {
  if (phase === 'live') {
    return 'A partida continua em andamento. Seu progresso será salvo e você poderá retomar depois.'
  }
  if (phase === 'pre') {
    return 'A preparação será mantida. Você pode retomar quando quiser.'
  }
  if (phase === 'post') {
    return 'O relatório permanece disponível na Caixa de Entrada do dia de jogo.'
  }
  return undefined
}
