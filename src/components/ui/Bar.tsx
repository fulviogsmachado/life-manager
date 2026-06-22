export type BarTone = 'brand' | 'good' | 'warn' | 'bad' | 'neutral'

interface BarProps {
  value: number
  max: number
  tone?: BarTone
  label?: string
  showValue?: boolean
}

const TONE_CLASSES: Record<BarTone, string> = {
  brand: 'bg-[var(--color-brand)]',
  good: 'bg-[var(--color-good)]',
  warn: 'bg-[var(--color-warn)]',
  bad: 'bg-[var(--color-bad)]',
  neutral: 'bg-[var(--color-muted)]',
}

export function Bar({ value, max, tone = 'brand', label, showValue = false }: BarProps) {
  const percent = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0

  return (
    <div>
      {(label || showValue) && (
        <div className="mb-1.5 flex justify-between gap-2">
          {label && <span className="type-caption text-[var(--color-muted-variant)]">{label}</span>}
          {showValue && (
            <span className="type-caption font-medium tabular-nums text-[var(--color-ink)]">{value}</span>
          )}
        </div>
      )}
      <div className="h-2 overflow-hidden rounded-full bg-[var(--color-panel-2)]">
        <div
          className={`h-full transition-all ${TONE_CLASSES[tone]}`}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  )
}


