import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, ChevronRight } from 'lucide-react'
import type { PlayerNavigationContext } from './playerNavigation.types'
import { Button } from '../../components/ui/shadcn/button'
import { cn } from '../../lib/utils'

interface PlayerProfileNavProps {
  navigation: PlayerNavigationContext
  className?: string
}

export function PlayerProfileNav({ navigation, className }: PlayerProfileNavProps) {
  const navigate = useNavigate()

  return (
    <div className={cn('space-y-3 border-b border-[var(--color-edge)] px-6 py-4 md:px-8', className)}>
      <nav aria-label="Breadcrumb">
        <ol className="flex flex-wrap items-center gap-1 type-caption text-[var(--color-muted)]">
          {navigation.breadcrumbs.map((crumb, index) => {
            const isLast = index === navigation.breadcrumbs.length - 1
            return (
              <li key={`${crumb.label}-${index}`} className="flex items-center gap-1">
                {index > 0 && <ChevronRight className="size-3.5 shrink-0 opacity-60" aria-hidden />}
                {crumb.path && !isLast ? (
                  <Link
                    to={crumb.path}
                    className="transition hover:text-[var(--color-brand)]"
                  >
                    {crumb.label}
                  </Link>
                ) : (
                  <span className={isLast ? 'font-medium text-[var(--color-ink)]' : undefined}>
                    {crumb.label}
                  </span>
                )}
              </li>
            )
          })}
        </ol>
      </nav>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button variant="secondary" size="sm" onClick={() => navigate(navigation.returnPath)}>
          <ArrowLeft className="size-4" />
          {navigation.returnLabel}
        </Button>
        <p className="type-caption text-[var(--color-muted)]">
          Origem: <span className="text-[var(--color-ink)]">{navigation.originLabel}</span>
        </p>
      </div>
    </div>
  )
}
