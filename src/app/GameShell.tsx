import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { FastForward, Loader2 } from 'lucide-react'
import { isPrimaryNavActive, primaryNavItems } from './navigation'
import { mockClub, mockCoach } from '../mocks/game'
import { formatDate } from '../lib/utils'
import { Button } from '../components/ui/shadcn/button'
import { Avatar, AvatarFallback } from '../components/ui/shadcn/avatar'
import { ScrollArea } from '../components/ui/shadcn/scroll-area'
import { Badge } from '../components/ui/shadcn/badge'
import { getPageTitle } from './navigation'
import { AreaTabBar } from './components/AreaTabBar'
import { ContinueDayToast, ContinueSimulationOverlay } from './components/ContinueSimulation'
import { resolveInboxNavBadgeValue, selectInboxBadgeCount, useGameDayStore } from './state/gameDayStore'

function SidebarNav() {
  const location = useLocation()
  const inboxBadgeCount = useGameDayStore((s) => selectInboxBadgeCount(s.world))

  return (
    <ScrollArea className="flex-1 px-2">
      <nav className="space-y-1 py-3">
        <ul className="space-y-0.5">
          {primaryNavItems.map((item) => {
            const Icon = item.icon
            const active = isPrimaryNavActive(item, location.pathname, location.search)
            const badge =
              item.id === 'inbox' ? resolveInboxNavBadgeValue(inboxBadgeCount) : item.badge
            return (
              <li key={item.id}>
                <NavLink
                  to={item.path}
                  end={item.path === '/'}
                  className={`flex items-center gap-3 rounded-md border-l-2 px-3 py-2.5 text-sm transition ${
                    active
                      ? 'border-[var(--color-brand)] bg-[var(--color-brand)]/10 font-semibold text-[var(--color-brand)]'
                      : 'border-transparent text-[var(--color-muted)] hover:bg-[var(--color-panel-2)] hover:text-[var(--color-ink)]'
                  }`}
                >
                  <Icon className="size-4 shrink-0" />
                  <span className="flex-1">{item.label}</span>
                  {badge ? (
                    <Badge variant="default" className="size-5 justify-center rounded-full p-0 text-[10px]">
                      {badge}
                    </Badge>
                  ) : null}
                </NavLink>
              </li>
            )
          })}
        </ul>
      </nav>
    </ScrollArea>
  )
}

function GameTopBar() {
  const location = useLocation()
  const title = getPageTitle(location.pathname, location.search)
  const date = useGameDayStore((s) => s.world.date)
  const isAdvancing = useGameDayStore((s) => s.isAdvancing)
  const continueDay = useGameDayStore((s) => s.continueDay)

  return (
    <header className="shrink-0 border-b border-[var(--color-edge)] bg-[var(--color-panel)]">
      <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-4 md:px-8">
        <div>
          <p className="type-caption text-[var(--color-muted)]">
            {mockClub.name} · {date.seasonLabel}
          </p>
          <h2 className="type-section-title mt-0.5 normal-case tracking-normal text-xl text-[var(--color-ink)]">
            {title}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="rounded-lg border border-[var(--color-edge)] bg-[var(--color-panel-2)] px-4 py-2 text-right">
            <p className="type-micro-label text-[var(--color-muted)]">Data in-game</p>
            <p className="type-body-medium tabular-nums">
              {formatDate(date.day, date.month, date.year)}
            </p>
          </div>
          <Button disabled={isAdvancing} onClick={() => void continueDay()}>
            {isAdvancing ? <Loader2 className="size-4 animate-spin" /> : <FastForward className="size-4" />}
            Continuar
          </Button>
        </div>
      </div>
    </header>
  )
}

function MobileBottomNav() {
  const location = useLocation()

  return (
    <nav className="flex shrink-0 border-t border-[var(--color-edge)] bg-[var(--color-panel)] md:hidden">
      {primaryNavItems.map((item) => {
        const Icon = item.icon
        const active = isPrimaryNavActive(item, location.pathname, location.search)
        return (
          <NavLink
            key={item.id}
            to={item.path}
            end={item.path === '/'}
            className={`flex flex-1 flex-col items-center gap-1 py-2 text-[10px] ${
              active ? 'text-[var(--color-brand)]' : 'text-[var(--color-muted)]'
            }`}
          >
            <Icon className="size-5" />
            <span className="truncate px-0.5">{item.label.split(' ')[0]}</span>
          </NavLink>
        )
      })}
    </nav>
  )
}

export function GameShell() {
  const initials = mockCoach.name
    .split(' ')
    .slice(0, 2)
    .map((p) => p[0])
    .join('')

  return (
    <div className="flex min-h-svh flex-col bg-[var(--color-app)] text-[var(--color-ink)]">
      <ContinueSimulationOverlay />
      <ContinueDayToast />
      <div className="flex min-h-0 flex-1">
        <aside className="hidden w-60 shrink-0 flex-col border-r border-[var(--color-edge)] bg-[var(--color-panel)] md:flex">
          <div className="border-b border-[var(--color-edge)] px-5 py-5">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-lg bg-[var(--color-brand)]/15 text-lg font-bold text-[var(--color-brand)]">
                LM
              </div>
              <div>
                <p className="type-club-name">{mockClub.shortName}</p>
                <p className="type-caption text-[var(--color-muted)]">Life Manager</p>
              </div>
            </div>
          </div>

          <SidebarNav />

          <div className="mt-auto border-t border-[var(--color-edge)] p-4">
            <div className="flex items-center gap-3 rounded-lg border border-[var(--color-edge)] bg-[var(--color-panel-2)] p-3">
              <Avatar>
                <AvatarFallback>{initials}</AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{mockCoach.name}</p>
                <p className="type-caption text-[var(--color-muted)]">{mockCoach.license}</p>
              </div>
            </div>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <GameTopBar />
          <AreaTabBar />
          <main className="min-h-0 flex-1 overflow-y-auto">
            <Outlet />
          </main>
          <MobileBottomNav />
        </div>
      </div>
    </div>
  )
}
