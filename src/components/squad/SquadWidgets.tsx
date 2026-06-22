import type { ReactNode } from 'react'
import type { Position } from '../../types'
import { getPositionAbbreviation, getPositionGroup } from '../../logic/squadDisplay'

interface SquadPanelProps {
  title: string
  children: ReactNode
  className?: string
  action?: ReactNode
  fill?: boolean
  bodyClassName?: string
}

export function SquadPanel({
  title,
  children,
  className = '',
  action,
  fill = false,
  bodyClassName = '',
}: SquadPanelProps) {
  return (
    <section
      className={`overflow-hidden rounded-lg border border-[var(--color-edge)] bg-[var(--color-panel-2)] ${
        fill ? 'flex h-full min-h-0 flex-col' : ''
      } ${className}`}
    >
      <header className="flex shrink-0 items-center justify-between border-b border-[var(--color-edge)] bg-[var(--color-panel-high)] px-3 py-2.5">
        <h2 className="type-panel-title text-[var(--color-brand)]">{title}</h2>
        {action}
      </header>
      <div className={`${fill ? 'min-h-0 flex-1' : ''} ${bodyClassName}`}>{children}</div>
    </section>
  )
}

const POSITION_BADGE_CLASSES: Record<
  ReturnType<typeof getPositionGroup>,
  string
> = {
  goalkeeper: 'border-[#fbbf24]/40 bg-[#fbbf24]/15 text-[#fbbf24]',
  defender: 'border-[var(--color-brand)]/40 bg-[var(--color-brand)]/15 text-[var(--color-brand)]',
  midfielder: 'border-[#60a5fa]/40 bg-[#60a5fa]/15 text-[#93c5fd]',
  attacker: 'border-[var(--color-secondary)]/40 bg-[var(--color-secondary)]/15 text-[#fdba74]',
}

export function PositionBadge({ position }: { position: Position }) {
  const group = getPositionGroup(position)
  return (
    <span
      className={`inline-flex min-w-10 items-center justify-center rounded px-2 py-0.5 text-[10px] font-bold tracking-wide font-sans ${POSITION_BADGE_CLASSES[group]}`}
    >
      {getPositionAbbreviation(position)}
    </span>
  )
}

export function SquadStatPill({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-full border border-[var(--color-edge)] bg-[var(--color-panel)] px-4 py-2 font-sans">
      <span className="type-caption text-[var(--color-muted)]">{label}: </span>
      <span className="type-body-medium text-[var(--color-ink)]">{value}</span>
    </div>
  )
}

export function SquadSummaryCard({
  title,
  value,
  description,
  progress,
}: {
  title: string
  value: string
  description?: string
  progress?: { percent: number; label: string }
}) {
  return (
    <div className="rounded-lg border border-[var(--color-edge)] bg-[var(--color-panel-2)] p-4">
      <p className="type-section-title text-[var(--color-muted)]">{title}</p>
      <p className="type-stat-lg mt-2 text-[var(--color-brand)]">{value}</p>
      {progress && (
        <div className="mt-3">
          <div className="mb-1 flex justify-between gap-2 font-sans">
            <span className="type-caption text-[var(--color-muted)]">{progress.label}</span>
            <span className="type-caption font-medium text-[var(--color-brand)]">
              {progress.percent}%
            </span>
          </div>
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${progress.percent}%` }} />
          </div>
        </div>
      )}
      {description && (
        <p className="type-body-sm mt-3 font-sans text-[var(--color-muted-variant)]">{description}</p>
      )}
    </div>
  )
}

const MORALE_TONE_CLASSES = {
  good: 'text-[var(--color-good)]',
  warn: 'text-[var(--color-warn)]',
  bad: 'text-[var(--color-bad)]',
  neutral: 'text-[var(--color-muted)]',
} as const

export function MoraleBadge({
  label,
  tone,
}: {
  label: string
  tone: keyof typeof MORALE_TONE_CLASSES
}) {
  return (
    <span className={`type-caption font-medium font-sans ${MORALE_TONE_CLASSES[tone]}`}>{label}</span>
  )
}

export function SquadGhostAction({ label }: { label: string }) {
  return (
    <button
      type="button"
      disabled
      title="Disponível em versão futura"
      className="type-badge rounded border border-[var(--color-edge)] px-2 py-1 text-[var(--color-muted)] opacity-60 font-sans"
    >
      {label}
    </button>
  )
}
