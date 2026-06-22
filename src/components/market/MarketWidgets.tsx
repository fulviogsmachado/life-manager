import type { ReactNode } from 'react'
import { ChevronDown, Star } from 'lucide-react'
import type { ScoutTipTone } from '../../types/market.types'
import { getScoutTipTitleClasses, getScoutTipToneClasses } from '../../logic/marketDisplay'

interface MarketPanelProps {
  title: string
  children: ReactNode
  action?: ReactNode
  className?: string
  bodyClassName?: string
}

export function MarketPanel({
  title,
  children,
  action,
  className = '',
  bodyClassName = '',
}: MarketPanelProps) {
  return (
    <section
      className={`overflow-hidden rounded-lg border border-[var(--color-edge)] bg-[var(--color-panel-2)] ${className}`}
    >
      <header className="flex items-center justify-between border-b border-[var(--color-edge)] bg-[var(--color-panel-high)] px-3 py-2.5">
        <h2 className="type-panel-title text-[var(--color-brand)]">{title}</h2>
        {action}
      </header>
      <div className={bodyClassName}>{children}</div>
    </section>
  )
}

export function ScoutTipCard({
  tone,
  title,
  message,
}: {
  tone: ScoutTipTone
  title: string
  message: string
}) {
  return (
    <article
      className={`rounded-lg border p-3 font-sans ${getScoutTipToneClasses(tone)}`}
    >
      <p className={`text-[10px] font-bold uppercase tracking-wide ${getScoutTipTitleClasses(tone)}`}>
        {title}
      </p>
      <p className="mt-1 text-xs leading-relaxed text-[var(--color-muted)]">{message}</p>
    </article>
  )
}

export function MarketPagination({
  currentPage,
  totalPages,
  onPageChange,
}: {
  currentPage: number
  totalPages: number
  onPageChange: (page: number) => void
}) {
  const pages = Array.from({ length: Math.min(totalPages, 7) }, (_, index) => {
    if (totalPages <= 7) return index + 1
    if (index === 0) return 1
    if (index === 6) return totalPages
    if (currentPage <= 4) return index + 1
    if (currentPage >= totalPages - 3) return totalPages - 6 + index
    return currentPage - 3 + index
  })

  return (
    <nav
      className="flex items-center justify-center gap-1 py-3"
      aria-label="Paginação do mercado"
    >
      <button
        type="button"
        onClick={() => onPageChange(Math.max(1, currentPage - 1))}
        disabled={currentPage <= 1}
        className="rounded px-2 py-1 text-xs text-[var(--color-muted)] transition hover:text-[var(--color-brand)] disabled:opacity-40"
      >
        ‹
      </button>

      {pages.map((page, index) => (
        <button
          key={`${page}-${index}`}
          type="button"
          onClick={() => onPageChange(page)}
          className={`min-w-7 rounded px-2 py-1 text-xs font-bold transition ${
            page === currentPage
              ? 'bg-[var(--color-brand)] text-[var(--color-on-brand,#1a1200)]'
              : 'text-[var(--color-muted)] hover:bg-[var(--color-panel-high)] hover:text-[var(--color-ink)]'
          }`}
        >
          {page}
        </button>
      ))}

      <button
        type="button"
        onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
        disabled={currentPage >= totalPages}
        className="rounded px-2 py-1 text-xs text-[var(--color-muted)] transition hover:text-[var(--color-brand)] disabled:opacity-40"
      >
        ›
      </button>
    </nav>
  )
}

export function PlayerAvatar({ name }: { name: string }) {
  const initial = name.trim().charAt(0).toUpperCase()

  return (
    <div className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[var(--color-edge)] bg-[var(--color-panel-high)] text-sm font-bold text-[var(--color-brand)]">
      {initial}
    </div>
  )
}

export function MarketFilterSelect<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: T
  options: { id: T; label: string }[]
  onChange: (value: T) => void
}) {
  return (
    <label className="relative min-w-[120px]">
      <span className="sr-only">{label}</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value as T)}
        className="w-full appearance-none rounded-md border border-[var(--color-edge)] bg-[var(--color-panel)] py-2 pl-3 pr-8 text-[10px] font-bold uppercase tracking-wide text-[var(--color-muted)] outline-none transition focus:border-[var(--color-brand)]/50 font-sans"
      >
        {options.map((option) => (
          <option key={option.id} value={option.id}>
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDown
        className="pointer-events-none absolute right-2 top-1/2 size-4 -translate-y-1/2 text-[var(--color-muted)]"
        aria-hidden
      />
    </label>
  )
}

export function StaffStarRating({ stars }: { stars: number }) {
  return (
    <div className="flex justify-center gap-0.5 text-[var(--color-brand)]">
      {Array.from({ length: 5 }, (_, index) => (
        <Star
          key={index}
          className={`size-3.5 ${
            index < stars ? 'fill-current' : 'fill-transparent text-[var(--color-edge)]'
          }`}
          aria-hidden
        />
      ))}
    </div>
  )
}
