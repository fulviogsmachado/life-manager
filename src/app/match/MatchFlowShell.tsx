import { useEffect } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { getMatchFlowStageFromPath } from './matchFlowGuard'
import { MatchFlowExit } from './MatchFlowExit'
import { MatchFlowNotice } from './MatchFlowNotice'
import { MatchFlowStepper } from './MatchFlowStepper'
import { useMatchFlowStore } from './matchFlowStore'
import { useMatchFlowGuard } from './useMatchFlowGuard'

export function MatchFlowShell() {
  const { pathname } = useLocation()
  useMatchFlowGuard()

  const current = getMatchFlowStageFromPath(pathname)
  const currentIndex = current ? ['pre', 'live', 'post'].indexOf(current) : -1

  return (
    <div className="flex min-h-svh flex-col bg-[var(--color-app)] text-[var(--color-ink)]">
      <header className="shrink-0 border-b border-[var(--color-edge)] bg-[var(--color-panel)]">
        <div className="mx-auto flex max-w-5xl flex-col gap-4 px-5 py-4 md:px-8">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="type-eyebrow text-[var(--color-brand)]">Life Manager</p>
              <h1 className="type-section-title mt-0.5 normal-case tracking-normal text-lg text-[var(--color-ink)]">
                Dia de jogo
              </h1>
            </div>
            <div className="flex items-center gap-3">
              <p className="type-caption hidden text-[var(--color-muted)] sm:block">
                Etapa {current ? currentIndex + 1 : '—'} de 3
              </p>
              <MatchFlowExit />
            </div>
          </div>

          <MatchFlowStepper currentStage={current} />
        </div>
      </header>

      <MatchFlowNotice />

      <main className="mx-auto flex min-h-0 w-full max-w-5xl flex-1 flex-col">
        <Outlet />
      </main>
    </div>
  )
}

export function MatchFlowUnknownRedirect() {
  const setRedirectNotice = useMatchFlowStore((s) => s.setRedirectNotice)

  useEffect(() => {
    setRedirectNotice('Endereço de partida inválido. Você foi redirecionado para a preparação.')
  }, [setRedirectNotice])

  return <Navigate to="/match/pre" replace />
}
