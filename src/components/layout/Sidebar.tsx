import {
  Briefcase,
  CalendarDays,
  Inbox,
  LayoutDashboard,
  Shield,
  ShoppingCart,
  Star,
  TrendingUp,
  type LucideIcon,
} from 'lucide-react'
import { getHighestLicenseLabel } from '../../logic/coachProfile'
import { formatMoney } from '../../logic/progression'
import type { ActiveScreen } from '../../stores/gameStore'
import { useGameStore } from '../../stores/gameStore'

interface NavItem {
  id: ActiveScreen
  label: string
  icon: LucideIcon
  requiresEmployed?: boolean
}

const NAV_ITEMS: NavItem[] = [
  { id: 'office', label: 'Escritório', icon: LayoutDashboard },
  { id: 'inbox', label: 'Caixa de Entrada', icon: Inbox },
  { id: 'squad', label: 'Clube', icon: Shield, requiresEmployed: true },
  { id: 'calendar', label: 'Calendário', icon: CalendarDays, requiresEmployed: true },
  { id: 'market', label: 'Mercado', icon: ShoppingCart, requiresEmployed: true },
  { id: 'development', label: 'Desenvolvimento', icon: TrendingUp },
  { id: 'career', label: 'Carreira', icon: Briefcase },
]

function NavButton({ item, compact }: { item: NavItem; compact?: boolean }) {
  const activeScreen = useGameStore((state) => state.activeScreen)
  const careerStatus = useGameStore((state) => state.careerStatus)
  const events = useGameStore((state) => state.events)
  const readEventIds = useGameStore((state) => state.readEventIds)
  const setActiveScreen = useGameStore((state) => state.setActiveScreen)

  const disabled = item.requiresEmployed && careerStatus !== 'employed'
  const isActive = activeScreen === item.id
  const unreadCount =
    item.id === 'inbox' ? events.filter((event) => !readEventIds.includes(event.id)).length : 0

  const Icon = item.icon

  return (
    <button
      type="button"
      onClick={() => !disabled && setActiveScreen(item.id)}
      disabled={disabled}
      title={disabled ? 'Disponível apenas quando empregado' : item.label}
      className={`type-nav relative flex items-center gap-3 border-l-2 py-3 pl-3 pr-1 transition ${
        isActive
          ? 'border-[var(--color-brand)] bg-[var(--color-brand)]/10 font-semibold text-[var(--color-brand)]'
          : 'border-transparent font-medium text-[var(--color-muted)] hover:bg-[var(--color-panel-2)] hover:text-[var(--color-ink)]'
      } ${disabled ? 'cursor-not-allowed opacity-40' : ''} ${
        compact ? 'justify-center lg:justify-start lg:pl-4 lg:pr-2' : 'w-full'
      }`}
    >
      <Icon className="size-5 shrink-0" aria-hidden />
      <span className={compact ? 'hidden lg:inline' : ''}>{item.label}</span>
      {unreadCount > 0 && (
        <span
          className={`absolute rounded-full bg-[var(--color-brand)] ${
            compact ? 'right-1 top-1 size-2' : 'right-2 top-2 size-2'
          }`}
          aria-label={`${unreadCount} não lidos`}
        />
      )}
    </button>
  )
}

function SidebarBrand() {
  return (
    <div className="mb-6 px-2 lg:mb-8 lg:px-3">
      <div className="flex flex-col items-center gap-2 text-center lg:gap-3">
        <img
          src="/logo.png"
          alt="Life Manager"
          className="h-10 w-auto max-w-full object-contain lg:h-16"
        />
        <p className="hidden type-caption font-medium uppercase tracking-[0.25em] text-[var(--color-muted)] lg:block">
          Elite Performance
        </p>
      </div>
    </div>
  )
}

function SidebarProfile() {
  const coach = useGameStore((state) => state.coach)
  const setActiveScreen = useGameStore((state) => state.setActiveScreen)

  if (!coach) return null

  const licenseLabel = getHighestLicenseLabel(coach)
  const reputationStars = Math.min(5, Math.max(0, Math.round(coach.reputation / 4)))

  return (
    <button
      type="button"
      onClick={() => setActiveScreen('development')}
      className="w-full rounded-lg border border-[var(--color-edge)] bg-[var(--color-panel-2)] p-4 text-left font-sans transition hover:border-[var(--color-edge-subtle)]"
    >
      <div className="flex items-start gap-3">
        <div
          className="flex size-12 shrink-0 items-center justify-center rounded-full border border-[var(--color-brand)]/40 bg-[var(--color-brand)]/10 text-sm font-bold text-[var(--color-brand)] font-sans"
          aria-hidden
        >
          {coach.name
            .split(' ')
            .slice(0, 2)
            .map((part) => part[0])
            .join('')}
        </div>
        <div className="min-w-0 flex-1">
          <p className="type-body-medium truncate">{coach.name}</p>
          <p className="type-caption mt-1 text-[var(--color-muted)]">{coach.age} anos</p>
          <p className="type-caption mt-0.5 text-[var(--color-muted)]">{licenseLabel}</p>
          <div className="mt-2 flex items-center gap-0.5" aria-label={`Reputação ${coach.reputation}`}>
            {Array.from({ length: 5 }, (_, index) => (
              <Star
                key={index}
                className={`size-3 ${
                  index < reputationStars
                    ? 'fill-[var(--color-brand)] text-[var(--color-brand)]'
                    : 'text-[var(--color-edge)]'
                }`}
                aria-hidden
              />
            ))}
          </div>
          <p className="type-body-sm mt-2 font-semibold text-[var(--color-good)]">
            {formatMoney(coach.personalFinances.balance)}
          </p>
        </div>
      </div>
    </button>
  )
}

export function DesktopSidebar() {
  return (
    <aside className="hidden w-20 shrink-0 flex-col border-r border-[var(--color-edge)] bg-[var(--color-panel)] py-4 md:flex lg:w-56">
      <SidebarBrand />

      <nav className="flex flex-1 flex-col gap-0.5 px-1 lg:px-2">
        {NAV_ITEMS.map((item) => (
          <NavButton key={item.id} item={item} compact />
        ))}
      </nav>

      <div className="mt-auto border-t border-[var(--color-edge)] px-2 pt-3 lg:px-3 lg:pt-4">
        <SidebarProfile />
      </div>
    </aside>
  )
}

export function MobileNav() {
  return (
    <nav className="flex shrink-0 gap-1 overflow-x-auto border-b border-[var(--color-edge)] bg-[var(--color-panel)] px-2 py-2 md:hidden">
      {NAV_ITEMS.map((item) => (
        <NavButton key={item.id} item={item} compact />
      ))}
    </nav>
  )
}
