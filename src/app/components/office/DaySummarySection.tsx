import { CalendarDays } from 'lucide-react'
import { OfficePanel } from '../../../components/office/OfficeWidgets'
import { useGameDayStore } from '../../state/gameDayStore'

export function DaySummarySection() {
  const daySummary = useGameDayStore((s) => s.world.daySummary)
  const tickCount = useGameDayStore((s) => s.tickCount)

  return (
    <OfficePanel
      title="Resumo do dia"
      action={<CalendarDays className="size-5 text-[var(--color-muted)]" aria-hidden />}
      className={tickCount > 0 ? 'animate-in fade-in duration-500' : undefined}
    >
      <p className="type-caption mb-4 text-[var(--color-muted)]">{daySummary.dateLabel}</p>
      <div className="space-y-3">
        {daySummary.narrative.map((paragraph, index) => (
          <p key={index} className="type-body-sm leading-relaxed text-[var(--color-muted-variant)]">
            {paragraph}
          </p>
        ))}
      </div>
    </OfficePanel>
  )
}
