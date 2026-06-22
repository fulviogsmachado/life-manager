import { cn } from '../../../lib/utils'
import type { DecisionQueueProps } from './types'
import { sortDecisionsByPriority } from './types'
import { DecisionQueueItem } from './DecisionQueueItem'

export function DecisionQueue({
  decisions,
  maxItems = 5,
  className,
  emptyMessage = 'Nenhuma decisão pendente no momento.',
  onResolve,
}: DecisionQueueProps) {
  const visible = sortDecisionsByPriority(decisions).slice(0, maxItems)

  if (visible.length === 0) {
    return (
      <p
        className={cn(
          'type-body-sm rounded-lg border border-dashed border-[var(--color-edge)] p-6 text-center text-[var(--color-muted)]',
          className,
        )}
      >
        {emptyMessage}
      </p>
    )
  }

  return (
    <ul className={cn('grid grid-cols-1 md:grid-cols-2 gap-4', className)} role="list" aria-label="Fila de decisões">
      {visible.map((decision) => (
        <DecisionQueueItem key={decision.id} decision={decision} onResolve={onResolve} />
      ))}
    </ul>
  )
}
