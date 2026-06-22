import { Minus, Plus } from 'lucide-react'
import { ATTRIBUTE_KEYS, ATTRIBUTE_LABELS } from '../../data/attributeLabels'
import { useCreationStore } from '../../stores/creationStore'
import { Card } from '../ui/Card'

export function AttributeAllocator() {
  const attributes = useCreationStore((state) => state.attributes)
  const pointsRemaining = useCreationStore((state) => state.pointsRemaining())
  const incrementAttribute = useCreationStore((state) => state.incrementAttribute)
  const decrementAttribute = useCreationStore((state) => state.decrementAttribute)

  return (
    <Card>
      <p
        className={`mb-4 text-sm font-medium ${
          pointsRemaining !== 0 ? 'text-[var(--color-bad)]' : 'text-[var(--color-good)]'
        }`}
      >
        Pontos restantes: {pointsRemaining}
      </p>

      <ul className="space-y-3">
        {ATTRIBUTE_KEYS.map((key) => {
          const value = attributes[key]

          return (
            <li
              key={key}
              className="flex items-center justify-between gap-4 rounded-md border border-[var(--color-edge)] bg-[var(--color-panel-2)] px-4 py-3"
            >
              <span className="text-sm">{ATTRIBUTE_LABELS[key]}</span>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => decrementAttribute(key)}
                  className="flex size-8 items-center justify-center rounded border border-[var(--color-edge)] bg-[var(--color-panel)] transition hover:border-[var(--color-muted)] disabled:cursor-not-allowed disabled:opacity-40"
                  aria-label={`Diminuir ${ATTRIBUTE_LABELS[key]}`}
                >
                  <Minus className="size-4" />
                </button>

                <span className="w-8 text-center text-lg font-semibold tabular-nums text-[var(--color-brand)]">
                  {value}
                </span>

                <button
                  type="button"
                  onClick={() => incrementAttribute(key)}
                  className="flex size-8 items-center justify-center rounded border border-[var(--color-edge)] bg-[var(--color-panel)] transition hover:border-[var(--color-muted)] disabled:cursor-not-allowed disabled:opacity-40"
                  aria-label={`Aumentar ${ATTRIBUTE_LABELS[key]}`}
                >
                  <Plus className="size-4" />
                </button>
              </div>
            </li>
          )
        })}
      </ul>
    </Card>
  )
}
