import { useNavigate } from 'react-router-dom'
import { getMatchStepNavStates, getLockedStepMessage } from './matchFlowNavigation'
import { useMatchFlowStore } from './matchFlowStore'
import { cn } from '../../lib/utils'
import type { MatchFlowStage } from '../../mocks/matchFlow'

interface MatchFlowStepperProps {
  currentStage: MatchFlowStage | null
}

export function MatchFlowStepper({ currentStage }: MatchFlowStepperProps) {
  const navigate = useNavigate()
  const phase = useMatchFlowStore((s) => s.phase)
  const resultAvailable = useMatchFlowStore((s) => s.resultAvailable)
  const setRedirectNotice = useMatchFlowStore((s) => s.setRedirectNotice)
  const clearRedirectNotice = useMatchFlowStore((s) => s.clearRedirectNotice)

  const steps = getMatchStepNavStates(phase, resultAvailable, currentStage)
  const currentIndex = currentStage ? steps.findIndex((step) => step.stage === currentStage) : -1

  const handleStepClick = (step: (typeof steps)[number]) => {
    if (step.access === 'active') return

    if (step.access === 'completed') {
      clearRedirectNotice()
      navigate(step.path)
      return
    }

    const message = getLockedStepMessage(step.stage, phase)
    if (message) setRedirectNotice(message)
  }

  return (
    <nav className="flex gap-2" aria-label="Etapas da partida">
      {steps.map((step, index) => {
        const isClickable = step.access === 'completed'
        const isActive = step.access === 'active'
        const isPast = currentIndex > index

        return (
          <button
            key={step.stage}
            type="button"
            disabled={!isClickable && !isActive}
            aria-current={isActive ? 'step' : undefined}
            aria-disabled={step.access === 'locked' || step.access === 'blocked'}
            title={
              step.access === 'locked' || step.access === 'blocked'
                ? getLockedStepMessage(step.stage, phase)
                : undefined
            }
            onClick={() => handleStepClick(step)}
            className={cn(
              'flex flex-1 flex-col gap-1 rounded-md border px-3 py-2 text-center transition',
              isActive && 'border-[var(--color-brand)] bg-[var(--color-brand)]/10',
              isClickable &&
                'cursor-pointer border-[var(--color-edge)] bg-[var(--color-panel-2)] opacity-90 hover:border-[var(--color-brand)]/50 hover:bg-[var(--color-brand)]/5',
              !isActive && isPast && !isClickable && 'border-[var(--color-edge)] bg-[var(--color-panel-2)] opacity-80',
              (step.access === 'locked' || step.access === 'blocked') &&
                'cursor-not-allowed border-[var(--color-edge)]/60 opacity-50',
            )}
          >
            <span
              className={cn(
                'type-micro-label',
                isActive ? 'text-[var(--color-brand)]' : 'text-[var(--color-muted)]',
              )}
            >
              {step.label}
            </span>
            <div
              className={cn(
                'mx-auto h-1 w-full max-w-[4rem] rounded-full',
                isActive || isPast || isClickable ? 'bg-[var(--color-brand)]' : 'bg-[var(--color-edge)]',
              )}
            />
          </button>
        )
      })}
    </nav>
  )
}
