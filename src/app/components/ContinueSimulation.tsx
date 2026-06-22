import { Loader2 } from 'lucide-react'
import { useGameDayStore } from '../state/gameDayStore'

export function ContinueSimulationOverlay() {
  const isAdvancing = useGameDayStore((s) => s.isAdvancing)

  if (!isAdvancing) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--color-app)]/80 backdrop-blur-sm"
      role="status"
      aria-live="polite"
      aria-label="Simulando próximo dia"
    >
      <div className="mx-4 w-full max-w-sm rounded-xl border border-[var(--color-edge)] bg-[var(--color-panel)] p-8 text-center shadow-lg">
        <Loader2 className="mx-auto size-10 animate-spin text-[var(--color-brand)]" aria-hidden />
        <p className="type-body-medium mt-4 text-[var(--color-ink)]">Simulando o dia...</p>
        <p className="type-caption mt-2 text-[var(--color-muted)]">
          Treinos, mensagens e prazos estão sendo atualizados.
        </p>
        <div className="mt-6 h-1.5 overflow-hidden rounded-full bg-[var(--color-panel-2)]">
          <div className="h-full w-full origin-left animate-pulse rounded-full bg-[var(--color-brand)]" />
        </div>
      </div>
    </div>
  )
}

export function ContinueDayToast() {
  const lastToast = useGameDayStore((s) => s.lastToast)
  const clearToast = useGameDayStore((s) => s.clearToast)

  if (!lastToast) return null

  return (
    <div
      className="fixed bottom-20 left-1/2 z-50 w-[min(92vw,28rem)] -translate-x-1/2 animate-in fade-in slide-in-from-bottom-4 rounded-lg border border-[var(--color-good)]/30 bg-[var(--color-panel)] px-4 py-3 shadow-lg md:bottom-8"
      role="status"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="type-caption font-medium text-[var(--color-good)]">Mundo atualizado</p>
          <p className="type-body-sm mt-1 text-[var(--color-ink)]">{lastToast}</p>
        </div>
        <button
          type="button"
          onClick={clearToast}
          className="type-caption shrink-0 text-[var(--color-muted)] hover:text-[var(--color-ink)]"
        >
          Fechar
        </button>
      </div>
    </div>
  )
}
