import { getMatchFlowStage, matchFlowStages, type MatchFlowStage } from '../../mocks/matchFlow'
import type { MatchRouteValidation, MatchSessionPhase, ParsedMatchRoute } from './matchFlow.types'

const STAGE_PATHS: Record<MatchFlowStage, string> = {
  pre: '/match/pre',
  live: '/match/live',
  post: '/match/post',
}

/** Valida pathname exato — rejeita segmentos extras (/match/live/foo). */
export function parseMatchRoute(pathname: string): ParsedMatchRoute {
  if (pathname === '/match' || pathname === '/match/') return 'root'
  if (pathname === STAGE_PATHS.pre) return 'pre'
  if (pathname === STAGE_PATHS.live) return 'live'
  if (pathname === STAGE_PATHS.post) return 'post'
  if (pathname.startsWith('/match')) return 'invalid'
  return 'none'
}

export function getAllowedPhaseForStage(stage: MatchFlowStage): MatchSessionPhase {
  return stage
}

export function validateMatchRoute(
  pathname: string,
  phase: MatchSessionPhase,
  resultAvailable: boolean,
): MatchRouteValidation {
  const parsed = parseMatchRoute(pathname)

  if (parsed === 'none') {
    return { allowed: true }
  }

  if (parsed === 'root' || parsed === 'invalid') {
    return {
      allowed: false,
      redirectTo: STAGE_PATHS.pre,
      message:
        parsed === 'invalid'
          ? 'Endereço de partida inválido. Você foi redirecionado para a preparação.'
          : undefined,
    }
  }

  if (parsed === 'pre') {
    return { allowed: true }
  }

  if (parsed === 'live') {
    if (phase === 'live') return { allowed: true }

    if (phase === 'post') {
      return {
        allowed: false,
        redirectTo: STAGE_PATHS.post,
        message: 'A partida já foi encerrada. Confira o relatório no pós-jogo.',
      }
    }

    if (phase === 'pre') {
      return {
        allowed: false,
        redirectTo: STAGE_PATHS.pre,
        message: 'Inicie a partida na preparação antes de entrar ao vivo.',
      }
    }

    return {
      allowed: false,
      redirectTo: STAGE_PATHS.pre,
      message: 'Não há partida ao vivo no momento. Comece pela etapa de preparação.',
    }
  }

  if (parsed === 'post') {
    if (phase === 'post' && resultAvailable) return { allowed: true }

    if (phase === 'live') {
      return {
        allowed: false,
        redirectTo: STAGE_PATHS.live,
        message: 'Encerre a partida ao vivo para liberar o pós-jogo.',
      }
    }

    if (phase === 'post' && !resultAvailable) {
      return {
        allowed: false,
        redirectTo: STAGE_PATHS.live,
        message: 'Resultado indisponível. Finalize a partida ao vivo primeiro.',
      }
    }

    return {
      allowed: false,
      redirectTo: STAGE_PATHS.pre,
      message: 'O pós-jogo só fica disponível após encerrar a partida.',
    }
  }

  return { allowed: true }
}

/** Etapa canônica sugerida quando a URL não corresponde ao estado atual. */
export function getCanonicalMatchPath(phase: MatchSessionPhase, resultAvailable: boolean): string {
  if (phase === 'post' && resultAvailable) return STAGE_PATHS.post
  if (phase === 'live') return STAGE_PATHS.live
  if (phase === 'pre') return STAGE_PATHS.pre
  return STAGE_PATHS.pre
}

/** Compatibilidade com stepper — null para rotas inválidas sob /match. */
export function getMatchFlowStageFromPath(pathname: string) {
  const parsed = parseMatchRoute(pathname)
  if (parsed === 'pre' || parsed === 'live' || parsed === 'post') return parsed
  if (parsed === 'invalid' || parsed === 'root') return null
  return getMatchFlowStage(pathname)
}

export { matchFlowStages, STAGE_PATHS }
