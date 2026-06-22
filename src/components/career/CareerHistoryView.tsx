import { getEventTypeLabel } from '../../logic/eventLabels'
import { formatGameDate } from '../../logic/time'
import { useGameStore } from '../../stores/gameStore'
import { Card } from '../ui/Card'

export function CareerHistoryView({ embedded = false }: { embedded?: boolean }) {
  const coach = useGameStore((state) => state.coach)

  if (!coach) return null

  const history = coach.careerHistory

  const content =
    history.length === 0 ? (
      <p className="text-sm text-[var(--color-muted)]">Nenhum evento registrado na carreira ainda.</p>
    ) : (
      <ul className="divide-y divide-[var(--color-edge)]">
        {history.map((event) => (
          <li key={event.id} className="flex flex-wrap items-start justify-between gap-3 py-4">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wide text-[var(--color-brand)]">
                {getEventTypeLabel(event.type)}
              </p>
              <p className="mt-1 text-sm text-[var(--color-ink)]">{event.description}</p>
            </div>
            <time className="text-[10px] font-semibold uppercase text-[var(--color-muted)]">
              {formatGameDate(event.day)}
            </time>
          </li>
        ))}
      </ul>
    )

  if (embedded) return content

  if (history.length === 0) {
    return (
      <Card className="py-12 text-center">
        <p className="text-sm text-[var(--color-muted)]">Nenhum evento registrado na carreira ainda.</p>
      </Card>
    )
  }

  return <Card>{content}</Card>
}
