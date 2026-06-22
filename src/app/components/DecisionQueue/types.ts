export type DecisionPriority = 'critical' | 'high' | 'medium'

export interface DecisionAction {
  label: string
  path: string
}

export interface DecisionItem {
  id: string
  priority: DecisionPriority
  title: string
  context: string
  deadline: string
  primaryAction: DecisionAction
  secondaryAction?: DecisionAction
}

export interface DecisionQueueProps {
  decisions: DecisionItem[]
  /** Máximo de itens exibidos (padrão: 5). */
  maxItems?: number
  className?: string
  emptyMessage?: string
  /** Remove a decisão da fila (Escritório e Inbox). */
  onResolve?: (decisionId: string) => void
}

const PRIORITY_ORDER: Record<DecisionPriority, number> = {
  critical: 0,
  high: 1,
  medium: 2,
}

export function sortDecisionsByPriority(decisions: DecisionItem[]): DecisionItem[] {
  return [...decisions].sort((a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority])
}
