import { NavLink } from 'react-router-dom'
import { cn } from '../../../lib/utils'
import type { HorizontalTabNavProps } from './types'

/**
 * Navegação horizontal por tabs — reutilizável em Clube, Mercado, Calendário, etc.
 * Scroll horizontal em telas estreitas; snap suave nos itens.
 */
export function HorizontalTabNav({ tabs, ariaLabel, className }: HorizontalTabNavProps) {
  return (
    <div
      className={cn(
        'shrink-0 border-b border-[var(--color-edge)] bg-[var(--color-panel-2)]',
        className,
      )}
    >
      <div className="relative">
        <div
          className="pointer-events-none absolute inset-y-0 left-0 z-10 w-6 bg-gradient-to-r from-[var(--color-panel-2)] to-transparent md:hidden"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute inset-y-0 right-0 z-10 w-6 bg-gradient-to-l from-[var(--color-panel-2)] to-transparent md:hidden"
          aria-hidden
        />

        <nav
          className="flex gap-1 overflow-x-auto px-4 py-2 md:px-8 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          aria-label={ariaLabel}
        >
          {tabs.map((tab) => (
            <NavLink
              key={tab.id}
              to={tab.path}
              end={tab.end ?? false}
              className={({ isActive }) =>
                cn(
                  'shrink-0 snap-start whitespace-nowrap rounded-md px-3 py-2 text-sm font-medium transition',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-brand)]',
                  isActive
                    ? 'bg-[var(--color-panel-high)] text-[var(--color-brand)] shadow-sm'
                    : 'text-[var(--color-muted)] hover:bg-[var(--color-panel)] hover:text-[var(--color-ink)]',
                )
              }
            >
              {tab.label}
            </NavLink>
          ))}
        </nav>
      </div>
    </div>
  )
}

export type { HorizontalTabNavProps, TabNavItem } from './types'
