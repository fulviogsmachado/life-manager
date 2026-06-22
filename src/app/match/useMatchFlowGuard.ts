import { useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { validateMatchRoute } from './matchFlowGuard'
import { useMatchFlowStore } from './matchFlowStore'

/** Valida URL do fluxo de partida e redireciona para a etapa permitida. */
export function useMatchFlowGuard() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const phase = useMatchFlowStore((s) => s.phase)
  const resultAvailable = useMatchFlowStore((s) => s.resultAvailable)
  const prepareMatch = useMatchFlowStore((s) => s.prepareMatch)
  const setRedirectNotice = useMatchFlowStore((s) => s.setRedirectNotice)

  useEffect(() => {
    if (!pathname.startsWith('/match')) return

    const validation = validateMatchRoute(pathname, phase, resultAvailable)

    if (!validation.allowed && validation.redirectTo) {
      if (validation.message) setRedirectNotice(validation.message)
      navigate(validation.redirectTo, { replace: true })
      return
    }

    if (validation.allowed && pathname === '/match/pre' && phase === 'idle') {
      prepareMatch()
    }
  }, [pathname, phase, resultAvailable, navigate, prepareMatch, setRedirectNotice])
}
