import { Link } from 'react-router-dom'
import { AlertCircle, AlertTriangle, Check, CircleAlert } from 'lucide-react'
import type { DecisionItem, DecisionPriority } from './types'
import { Badge } from '../../../components/ui/shadcn/badge'
import { Button } from '../../../components/ui/shadcn/button'
import { cn } from '../../../lib/utils'

const priorityConfig: Record<
  DecisionPriority,
  {
    label: string
    badge: 'destructive' | 'warning' | 'secondary'
    border: string
    icon: typeof AlertCircle
    iconClass: string
  }
> = {
  critical: {
    label: 'Crítico',
    badge: 'destructive',
    border: 'border-l-[var(--color-bad)]',
    icon: AlertCircle,
    iconClass: 'text-[var(--color-bad)]',
  },
  high: {
    label: 'Alto',
    badge: 'warning',
    border: 'border-l-[var(--color-warn)]',
    icon: AlertTriangle,
    iconClass: 'text-[var(--color-warn)]',
  },
  medium: {
    label: 'Médio',
    badge: 'secondary',
    border: 'border-l-[var(--color-brand)]',
    icon: CircleAlert,
    iconClass: 'text-[var(--color-brand)]',
  },
}

export interface DecisionQueueItemProps {
  decision: DecisionItem
  onResolve?: (decisionId: string) => void
}

export function DecisionQueueItem({ decision, onResolve }: DecisionQueueItemProps) {
  const config = priorityConfig[decision.priority]
  const Icon = config.icon

  return (
    <li
      className={cn(
        'rounded-lg border border-[var(--color-edge)] border-l-4 bg-[var(--color-panel)] p-4',
        config.border,
      )}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <Icon className={cn('size-4 shrink-0', config.iconClass)} aria-hidden />
            <h3 className="font-semibold text-[var(--color-ink)]">{decision.title}</h3>
            <Badge variant={config.badge}>{config.label}</Badge>
          </div>
          <p className="type-body-sm mt-2 text-[var(--color-muted-variant)]">{decision.context}</p>
          <p className="type-caption mt-2 text-[var(--color-muted)]">{decision.deadline}</p>
        </div>

        <div className="flex shrink-0 flex-wrap gap-2">
          {decision.secondaryAction && (
            <Button asChild size="sm" variant="ghost">
              <Link to={decision.secondaryAction.path}>{decision.secondaryAction.label}</Link>
            </Button>
          )}
          <Button asChild size="sm" variant={decision.priority === 'critical' ? 'default' : 'secondary'}>
            <Link to={decision.primaryAction.path}>{decision.primaryAction.label}</Link>
          </Button>
          {onResolve && (
            <Button size="sm" variant="outline" onClick={() => onResolve(decision.id)}>
              <Check className="size-4" />
              Resolver
            </Button>
          )}
        </div>
      </div>
    </li>
  )
}
