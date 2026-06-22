import type { ReactNode } from 'react'
import { Button } from '../../components/ui/shadcn/button'

export interface MatchFlowFooterProps {
  label: string
  onClick: () => void
  children?: ReactNode
}

/** Barra fixa com um único CTA primário por etapa. */
export function MatchFlowFooter({ label, onClick, children }: MatchFlowFooterProps) {
  return (
    <footer className="sticky bottom-0 shrink-0 border-t border-[var(--color-edge)] bg-[var(--color-panel)]/95 px-5 py-4 backdrop-blur md:px-8">
      <div className="mx-auto flex max-w-5xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        {children && <div className="type-body-sm text-[var(--color-muted)]">{children}</div>}
        <Button size="lg" className="w-full sm:ml-auto sm:w-auto sm:min-w-[220px]" onClick={onClick}>
          {label}
        </Button>
      </div>
    </footer>
  )
}
