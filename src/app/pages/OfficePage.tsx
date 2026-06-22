import { PageHeader } from '../components/PagePrimitives'
import {
  CollapsibleKpisSection,
  DaySummarySection,
  NextMatchSection,
  PendingDecisionsSection,
} from '../components/office'
import { mockClub } from '../../mocks/game'
import { selectPendingDecisionCount, useGameDayStore } from '../state/gameDayStore'

export function OfficePage() {
  const seasonLabel = useGameDayStore((s) => s.world.date.seasonLabel)
  const decisionCount = useGameDayStore((s) => selectPendingDecisionCount(s.world))
  const tickCount = useGameDayStore((s) => s.tickCount)

  return (
    <div>
      <PageHeader
        title="Escritório"
        subtitle={`${mockClub.name} · ${seasonLabel} · ${decisionCount} decisões pendentes`}
      />

      <div key={tickCount} className="space-y-6 px-5 py-6 md:px-8 md:py-8 lg:px-10 lg:py-10">
        <DaySummarySection />
        <PendingDecisionsSection />
        <NextMatchSection />
        <CollapsibleKpisSection />
      </div>
    </div>
  )
}
