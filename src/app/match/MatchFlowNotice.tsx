import { Info, X } from 'lucide-react'
import { useMatchFlowStore } from './matchFlowStore'

export function MatchFlowNotice() {
  const notice = useMatchFlowStore((s) => s.redirectNotice)
  const clearRedirectNotice = useMatchFlowStore((s) => s.clearRedirectNotice)

  if (!notice) return null

  return (
    <div
      className="border-b border-[var(--color-warn)]/30 bg-[var(--color-warn)]/10 px-5 py-3 md:px-8"
      role="status"
    >
      <div className="mx-auto flex max-w-5xl items-start gap-3">
        <Info className="mt-0.5 size-4 shrink-0 text-[var(--color-warn)]" aria-hidden />
        <p className="type-body-sm flex-1 text-[var(--color-ink)]">{notice}</p>
        <button
          type="button"
          onClick={clearRedirectNotice}
          className="rounded p-1 text-[var(--color-muted)] transition hover:text-[var(--color-ink)]"
          aria-label="Fechar aviso"
        >
          <X className="size-4" />
        </button>
      </div>
    </div>
  )
}
