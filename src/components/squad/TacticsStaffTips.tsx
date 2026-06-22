import { Info, Lightbulb, TriangleAlert } from 'lucide-react'
import type { StaffTacticTip } from '../../logic/squadTacticsDisplay'

const TIP_ICON = {
  lightbulb: Lightbulb,
  info: Info,
  warning: TriangleAlert,
} as const

const TIP_TONE_CLASSES = {
  primary: {
    box: 'border-[var(--color-brand)]/20 bg-[var(--color-brand)]/10',
    icon: 'text-[var(--color-brand)]',
  },
  secondary: {
    box: 'border-[var(--color-secondary)]/20 bg-[var(--color-secondary)]/10',
    icon: 'text-[var(--color-secondary)]',
  },
} as const

export function TacticsStaffTips({ tips }: { tips: StaffTacticTip[] }) {
  return (
    <div className="flex h-full min-h-0 flex-col justify-between gap-1.5">
      {tips.map((tip) => {
        const Icon = TIP_ICON[tip.icon]
        const tone = TIP_TONE_CLASSES[tip.tone]

        return (
          <div
            key={tip.id}
            className={`flex min-h-0 flex-1 items-start gap-2 rounded border px-2 py-1.5 ${tone.box}`}
          >
            <Icon className={`mt-px size-3 shrink-0 ${tone.icon}`} aria-hidden />
            <p className="min-w-0 flex-1 text-[10px] leading-[1.3] text-[var(--color-ink)] font-sans">
              {tip.text}
            </p>
          </div>
        )
      })}
    </div>
  )
}
