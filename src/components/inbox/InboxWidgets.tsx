import type { ReactNode } from 'react'

interface InboxPanelProps {
  title: string
  children: ReactNode
  className?: string
  action?: ReactNode
}

export function InboxPanel({ title, children, className = '', action }: InboxPanelProps) {
  return (
    <section
      className={`flex min-h-0 flex-col overflow-hidden rounded-lg border border-[var(--color-edge)] bg-[var(--color-panel-2)] ${className}`}
    >
      <header className="flex shrink-0 items-center justify-between border-b border-[var(--color-edge)] bg-[var(--color-panel-high)] px-4 py-3">
        <h2 className="type-panel-title text-[var(--color-brand)]">{title}</h2>
        {action}
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
    </section>
  )
}

export function InboxSenderAvatar({ label }: { label: string }) {
  const initials = label
    .split(' ')
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase()

  return (
    <div
      className="flex size-10 shrink-0 items-center justify-center rounded-full border border-[var(--color-brand)]/40 bg-[var(--color-brand)]/10 text-xs font-bold text-[var(--color-brand)] font-sans"
      aria-hidden
    >
      {initials.slice(0, 2)}
    </div>
  )
}

export function InboxMessageListItem({
  title,
  sender,
  preview,
  timestamp,
  isSelected,
  isUnread,
  onSelect,
}: {
  title: string
  sender: string
  preview: string
  timestamp: string
  isSelected: boolean
  isUnread: boolean
  onSelect: () => void
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={`w-full border-b border-[var(--color-edge)]/60 px-4 py-4 text-left transition ${
        isSelected
          ? 'border-l-2 border-l-[var(--color-brand)] bg-[var(--color-brand)]/10'
          : 'border-l-2 border-l-transparent hover:bg-white/[0.02]'
      }`}
    >
      <div className="flex items-start gap-2">
        {isUnread && (
          <span
            className="mt-1.5 size-2 shrink-0 rounded-full bg-[var(--color-brand)]"
            aria-label="Não lido"
          />
        )}
        <div className={`min-w-0 flex-1 ${isUnread ? '' : 'pl-4'}`}>
          <div className="flex items-start justify-between gap-2">
            <p className="type-micro-label truncate text-[var(--color-muted-variant)]">{sender}</p>
            <span className="type-caption shrink-0 text-[var(--color-muted)]">{timestamp}</span>
          </div>
          <p className="type-body-medium mt-1 truncate font-sans">{title}</p>
          <p className="type-caption mt-1 line-clamp-2 text-[var(--color-muted)]">{preview}</p>
        </div>
      </div>
    </button>
  )
}

export function InboxHighlightCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-[var(--color-edge)] bg-[var(--color-panel)] px-5 py-4">
      <p className="type-section-title text-[var(--color-muted)]">{label}</p>
      <p className="type-stat-lg mt-2 text-[var(--color-brand)]">{value}</p>
    </div>
  )
}
