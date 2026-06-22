import { OfficePanel } from '../../../components/office/OfficeWidgets'
import { DecisionQueue } from '../DecisionQueue'
import { Badge } from '../../../components/ui/shadcn/badge'
import { selectPendingDecisionCount, useGameDayStore } from '../../state/gameDayStore'

export function PendingDecisionsSection() {
  const decisions = useGameDayStore((s) => s.world.decisions)
  const count = useGameDayStore((s) => selectPendingDecisionCount(s.world))
  const resolveDecision = useGameDayStore((s) => s.resolveDecision)

  return (
    <OfficePanel
      title="Decisões pendentes"
      action={
        <Badge variant="destructive" className="tabular-nums">
          {count}
        </Badge>
      }
    >
      <DecisionQueue decisions={decisions} onResolve={resolveDecision} />
    </OfficePanel>
  )
}
