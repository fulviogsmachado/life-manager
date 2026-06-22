import type { ReactNode } from 'react'

interface OfficePanelProps {
  title: string
  action?: ReactNode
  children: ReactNode
  className?: string
  onClick?: () => void
  contentClassName?: string
}

export function OfficePanel({
  title,
  action,
  children,
  className = '',
  contentClassName = '',
  onClick,
}: OfficePanelProps) {
  return (
    <section
      className={`overflow-hidden rounded-xl border border-[var(--color-edge)]/50 bg-[var(--color-panel-2)]/80 backdrop-blur-md shadow-lg ${onClick ? 'cursor-pointer transition hover:border-[var(--color-brand)]/50 hover:bg-[var(--color-panel-2)]/90' : ''} ${className}`}
      onClick={onClick}
      onKeyDown={
        onClick
          ? (event) => {
              if (event.key === 'Enter' || event.key === ' ') onClick()
            }
          : undefined
      }
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
    >
      <header className="flex items-center justify-between border-b border-[var(--color-edge)]/50 bg-[var(--color-panel-high)]/50 px-6 py-4 backdrop-blur-sm">
        <h2 className="type-panel-title text-[var(--color-brand-bright)] font-bold">
          {title}
        </h2>
        {action}
      </header>
      <div className={`p-6 ${contentClassName}`}>{children}</div>
    </section>
  )
}

export function ClubCrest({
  label,
  size = 'md',
}: {
  label: string
  size?: 'sm' | 'md' | 'lg' | 'xl'
}) {
  const sizeClass =
    size === 'xl'
      ? 'size-24 text-2xl'
      : size === 'lg'
        ? 'size-20 text-xl'
        : size === 'sm'
          ? 'size-12 text-xs'
          : 'size-16 text-base'

  return (
    <div className="flex flex-col items-center gap-2 text-center">
      <div
        className={`flex ${sizeClass} items-center justify-center rounded-full border-2 border-[var(--color-brand)]/50 bg-[var(--color-brand)]/10 font-bold text-[var(--color-brand)] shadow-[0_0_28px_rgb(245_158_11_/_0.18)]`}
        aria-hidden
      >
        {label.slice(0, 2).toUpperCase()}
      </div>
    </div>
  )
}

export function DashboardProgressBar({ label, percent }: { label: string; percent: number }) {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="type-body-sm text-[var(--color-muted-variant)]">{label}</span>
        <span className="type-stat type-body-sm text-[var(--color-ink)]">{percent}%</span>
      </div>
      <div className="progress-track progress-track-lg">
        <div className="progress-fill" style={{ width: `${percent}%` }} />
      </div>
    </div>
  )
}

export function NewsCard({
  badge,
  title,
  description,
  gradientClass,
  onClick,
}: {
  badge: string
  title: string
  description: string
  gradientClass: string
  onClick?: () => void
}) {
  return (
    <article
      className={`overflow-hidden rounded-xl border border-[var(--color-edge)]/50 bg-[var(--color-panel-2)]/80 backdrop-blur-md shadow-md transition ${onClick ? 'cursor-pointer hover:border-[var(--color-brand)]/50 hover:shadow-lg' : ''}`}
      onClick={onClick}
      onKeyDown={
        onClick
          ? (event) => {
              if (event.key === 'Enter' || event.key === ' ') onClick()
            }
          : undefined
      }
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
    >
      <div className={`h-36 md:h-40 ${gradientClass}`} />
      <div className="p-5">
        <span className="type-badge inline-block rounded bg-[var(--color-brand)]/15 px-2.5 py-1 text-[var(--color-brand)]">
          {badge}
        </span>
        <h3 className="mt-3 text-lg font-semibold leading-snug">{title}</h3>
        <p className="type-body-sm mt-2 line-clamp-2 text-[var(--color-muted)]">{description}</p>
      </div>
    </article>
  )
}
