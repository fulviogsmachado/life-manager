import { Clock, FastForward } from 'lucide-react'
import { getActivityLabel } from '../../logic/activity'
import { formatGameDate, formatGameDateLong } from '../../logic/time'
import { useGameStore } from '../../stores/gameStore'
import { Button } from '../ui/Button'

export function TopBar() {
  const coach = useGameStore((state) => state.coach)
  const currentDay = useGameStore((state) => state.currentDay)
  const pendingActivity = useGameStore((state) => state.pendingActivity)
  const busyUntilDay = useGameStore((state) => state.busyUntilDay)
  const showOfferModal = useGameStore((state) => state.showOfferModal)
  const showFiredModal = useGameStore((state) => state.showFiredModal)
  const matchFlowActive = useGameStore((state) => state.matchFlowActive)
  const advanceToNextEvent = useGameStore((state) => state.advanceToNextEvent)

  if (!coach) return null

  const advanceBlocked = showOfferModal || showFiredModal || matchFlowActive

  return (
    <header className="shrink-0 border-b border-[var(--color-edge)] bg-[var(--color-panel)]">
      <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-5 md:px-10">
        <div>
          <h1 className="type-page-title">Bem-vindo, {coach.name.split(' ')[0]}</h1>
          <p className="type-page-subtitle mt-1 text-[var(--color-muted)]">
            Painel de gestão da sua carreira
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <time
            dateTime={String(currentDay)}
            className="type-meta text-[var(--color-muted-variant)] md:text-base"
          >
            {formatGameDateLong(currentDay)}
          </time>

          <Button
            variant="primary"
            onClick={() => advanceToNextEvent()}
            disabled={advanceBlocked}
            title={
              advanceBlocked
                ? 'Resolva a proposta ou aviso de demissão antes de avançar o tempo'
                : undefined
            }
            className="rounded-md px-6 py-3"
          >
            <FastForward className="size-4" aria-hidden />
            Avançar
          </Button>
        </div>
      </div>

      {pendingActivity && busyUntilDay !== null && (
        <div className="border-t border-[var(--color-edge)] bg-[var(--color-panel-2)] px-5 py-2 md:px-10">
          <p className="type-body-sm flex items-center gap-2 text-[var(--color-warn)]">
            <Clock className="size-4 shrink-0" aria-hidden />
            Ocupado: {getActivityLabel(pendingActivity)} — termina em {formatGameDate(busyUntilDay)}
          </p>
        </div>
      )}
    </header>
  )
}
