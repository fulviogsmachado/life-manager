import { useMemo, useState, type ReactNode } from 'react'
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  CirclePlus,
  Inbox,
  XCircle,
  Trophy,
} from 'lucide-react'
import {
  deriveCalendarOverview,
  getCalendarEventToneClass,
  getCalendarLegendItems,
  getCalendarMonthFromDay,
  shiftCalendarMonth,
} from '../../logic/calendarDisplay'
import { formatGameDateHeader } from '../../logic/time'
import { useGameStore } from '../../stores/gameStore'
import type { CalendarDayCell, CalendarDayEvent } from '../../types/calendar.types'
import { Button } from '../ui/Button'
import { Card } from '../ui/Card'

function GlassPanel({
  children,
  className = '',
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <div
      className={`rounded-lg border border-[var(--color-edge)]/50 bg-[var(--color-panel)]/70 ${className}`}
    >
      {children}
    </div>
  )
}

function CalendarMatchCellContent({ event }: { event: CalendarDayEvent }) {
  const opponentInitial = event.opponentName?.trim().charAt(0).toUpperCase() ?? '?'

  return (
    <div className="flex flex-1 flex-col items-center justify-center">
      <div className="mb-1 flex size-6 items-center justify-center rounded border border-[var(--color-edge)] bg-[var(--color-panel-high)] text-[10px] font-bold text-[var(--color-brand)]">
        {opponentInitial}
      </div>
      <p
        className={`text-center text-[8px] font-bold uppercase leading-none ${
          event.kind === 'match_cup' ? 'text-[var(--color-brand)]' : 'text-[var(--color-warn,#ea580c)]'
        }`}
      >
        {event.shortLabel}
      </p>
      <p className="text-center text-[7px] uppercase leading-none text-[var(--color-muted)]">
        {event.label}
      </p>
    </div>
  )
}

function CalendarDayCellView({
  cell,
  onSelect,
}: {
  cell: CalendarDayCell
  onSelect: (cell: CalendarDayCell) => void
}) {
  if (!cell.isCurrentMonth || cell.dayNumber === null) {
    return (
      <div className="aspect-square border border-[var(--color-edge)]/20 bg-[var(--color-panel)]/30 opacity-50" />
    )
  }

  const matchEvent = cell.events.find(
    (event) =>
      event.kind === 'match_league' ||
      event.kind === 'match_cup' ||
      event.kind === 'match_friendly',
  )
  const trainingEvent = cell.events.find((event) => event.kind === 'training')
  const boardEvent = cell.events.find((event) => event.kind === 'board')
  const hasDot = cell.events.some((event) => event.kind === 'scout_mission')

  return (
    <button
      type="button"
      onClick={() => onSelect(cell)}
      className={`group relative flex aspect-square flex-col border p-1 text-left transition hover:border-[var(--color-brand)]/40 hover:bg-[var(--color-panel-high)]/50 hover:shadow-[0_0_10px_rgba(245,158,11,0.1)] ${
        cell.isToday
          ? 'border-[var(--color-brand)] bg-[var(--color-panel-high)] shadow-[inset_0_0_10px_rgba(245,158,11,0.2)]'
          : matchEvent?.isHighlighted
            ? 'border-2 border-[var(--color-brand)] shadow-[0_0_15px_rgba(245,158,11,0.2)]'
            : matchEvent?.kind === 'match_league'
              ? 'border border-[var(--color-edge)] border-b-2 border-b-[var(--color-warn,#ea580c)]'
              : 'border border-[var(--color-edge)]'
      }`}
    >
      <div className="flex items-start justify-between">
        <span
          className={`text-[10px] font-semibold ${
            cell.isToday ? 'font-extrabold text-[var(--color-brand)]' : 'text-[var(--color-muted)]'
          }`}
        >
          {cell.dayNumber}
        </span>
        {matchEvent && <Trophy className="size-3 text-[var(--color-brand)]" aria-hidden />}
      </div>

      {cell.isToday && (
        <p className="mt-1 text-[8px] font-bold uppercase text-[var(--color-brand)]">Hoje</p>
      )}

      {matchEvent ? (
        <CalendarMatchCellContent event={matchEvent} />
      ) : (
        <>
          {trainingEvent && (
            <div className="mt-auto border-l-2 border-[var(--color-warn,#fbbf24)] bg-[var(--color-warn,#fbbf24)]/10 px-1 py-0.5">
              <p className="text-[8px] font-bold uppercase text-[var(--color-warn,#fbbf24)]">
                {trainingEvent.label}
              </p>
            </div>
          )}
          {boardEvent && (
            <div className="mt-auto border-l-2 border-[var(--color-bad,#f87171)] bg-[var(--color-bad,#f87171)]/10 px-1 py-0.5">
              <p className="text-[8px] font-bold uppercase text-[var(--color-bad,#f87171)]">
                {boardEvent.label}
              </p>
            </div>
          )}
        </>
      )}

      {hasDot && (
        <span className="absolute bottom-1 right-1 size-1.5 rounded-full bg-[var(--color-warn,#ea580c)]" />
      )}
    </button>
  )
}

function WorkloadBar({
  label,
  current,
  total,
  percent,
  tone,
}: {
  label: string
  current: number
  total: number
  percent: number
  tone: 'brand' | 'warn' | 'secondary'
}) {
  const fillClass =
    tone === 'warn'
      ? 'bg-[var(--color-warn,#fbbf24)]'
      : tone === 'secondary'
        ? 'bg-[var(--color-secondary,#ffb599)]'
        : 'bg-[var(--color-brand)]'

  return (
    <div>
      <div className="mb-1 flex justify-between">
        <span className="text-[10px] uppercase text-[var(--color-muted)]">{label}</span>
        <span className="text-[10px] uppercase text-[var(--color-brand)]">
          {String(current).padStart(2, '0')} / {String(total).padStart(2, '0')}
        </span>
      </div>
      <div className="h-1 overflow-hidden rounded-full bg-[var(--color-bg,#060e20)]">
        <div className={`h-full rounded-full ${fillClass}`} style={{ width: `${percent}%` }} />
      </div>
    </div>
  )
}

function CalendarDayModal({
  cell,
  monthLabel,
  onClose,
}: {
  cell: CalendarDayCell
  monthLabel: string
  onClose: () => void
}) {
  if (!cell.dayNumber) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--color-app)]/80 p-4 backdrop-blur-sm">
      <div className="w-full max-w-sm rounded-lg border border-[var(--color-brand)]/40 bg-[var(--color-panel-high)] p-6 shadow-2xl">
        <h4 className="text-lg font-semibold uppercase text-[var(--color-brand)]">
          Gerenciar: {cell.dayNumber} de {monthLabel.split(' ')[0]}
        </h4>

        {cell.events.length > 0 ? (
          <ul className="mt-4 space-y-2">
            {cell.events.map((event) => (
              <li
                key={event.id}
                className={`rounded border px-3 py-2 text-[10px] font-bold uppercase ${getCalendarEventToneClass(event.kind)}`}
              >
                {event.label}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-4 text-sm text-[var(--color-muted)]">Nenhum evento agendado neste dia.</p>
        )}

        <div className="mt-5 space-y-2">
          <button
            type="button"
            title="Disponível em versão futura"
            className="flex w-full items-center rounded border border-[var(--color-edge)] bg-[var(--color-panel)] px-4 py-3 text-left text-[10px] font-bold uppercase tracking-wide text-[var(--color-ink)] transition hover:border-[var(--color-brand)]"
          >
            <CirclePlus className="mr-3 size-4 text-[var(--color-brand)]" aria-hidden />
            Marcar amistoso
          </button>
          <button
            type="button"
            title="Disponível em versão futura"
            className="flex w-full items-center rounded border border-[var(--color-edge)] bg-[var(--color-panel)] px-4 py-3 text-left text-[10px] font-bold uppercase tracking-wide text-[var(--color-ink)] transition hover:border-[var(--color-bad,#f87171)]"
          >
            <XCircle className="mr-3 size-4 text-[var(--color-bad,#f87171)]" aria-hidden />
            Cancelar evento
          </button>
          <button
            type="button"
            onClick={onClose}
            className="mt-2 w-full border-t border-[var(--color-edge)]/30 pt-4 text-[10px] font-bold uppercase tracking-wide text-[var(--color-muted)]"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  )
}

export function CalendarScreen() {
  const coach = useGameStore((state) => state.coach)
  const careerStatus = useGameStore((state) => state.careerStatus)
  const currentClub = useGameStore((state) => state.currentClub)
  const currentDay = useGameStore((state) => state.currentDay)
  const nextMatch = useGameStore((state) => state.nextMatch)
  const clubTraining = useGameStore((state) => state.clubTraining)
  const scheduledEvents = useGameStore((state) => state.scheduledEvents)
  const scoutSearchMission = useGameStore((state) => state.scoutSearchMission)
  const events = useGameStore((state) => state.events)
  const readEventIds = useGameStore((state) => state.readEventIds)
  const setActiveScreen = useGameStore((state) => state.setActiveScreen)

  const [viewedMonth, setViewedMonth] = useState(() => getCalendarMonthFromDay(currentDay))
  const [selectedCell, setSelectedCell] = useState<CalendarDayCell | null>(null)

  const unreadMessages = events.filter((event) => !readEventIds.includes(event.id)).length

  const overview = useMemo(() => {
    if (!currentClub || careerStatus !== 'employed') return null

    return deriveCalendarOverview({
      currentDay,
      playerClubId: currentClub.id,
      playerClubName: currentClub.name,
      nextMatch,
      clubTraining,
      scheduledEvents,
      scoutSearchMission,
      unreadMessages,
      viewedMonth,
    })
  }, [
    currentClub,
    careerStatus,
    currentDay,
    nextMatch,
    clubTraining,
    scheduledEvents,
    scoutSearchMission,
    unreadMessages,
    viewedMonth,
  ])

  if (!coach) return null

  if (!currentClub || careerStatus !== 'employed') {
    return (
      <div className="px-4 py-6 md:px-6 md:py-8">
        <div className="mx-auto max-w-lg">
          <Card className="text-center">
            <CalendarDays className="mx-auto mb-3 size-10 text-[var(--color-muted)]" aria-hidden />
            <h1 className="type-empty-title">Calendário indisponível</h1>
            <p className="type-body-sm mt-2 font-sans text-[var(--color-muted)]">
              Aceite uma proposta de emprego para acompanhar jogos, treinos e compromissos.
            </p>
            <Button variant="secondary" className="mt-4" onClick={() => setActiveScreen('career')}>
              Ir para carreira
            </Button>
          </Card>
        </div>
      </div>
    )
  }

  if (!overview) return null

  const { grid, nextCommitment, workload } = overview
  const legendItems = getCalendarLegendItems()

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--color-edge)] bg-[var(--color-panel-high)] px-4 py-4 md:px-8">
        <div className="inline-flex items-center gap-3 text-[var(--color-brand)]">
          <CalendarDays className="size-5" aria-hidden />
          <h1 className="type-page-title uppercase">Calendário de jogos</h1>
        </div>

        <span className="text-[10px] font-bold uppercase tracking-widest text-[var(--color-muted)]">
          {formatGameDateHeader(currentDay)}
        </span>
      </header>

      <div className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8">
        <div className="grid gap-6 xl:grid-cols-12">
            <section className="space-y-4 xl:col-span-9">
              <GlassPanel className="flex items-center justify-between p-2">
                <button
                  type="button"
                  onClick={() => setViewedMonth((month) => shiftCalendarMonth(month, -1))}
                  className="rounded p-2 text-[var(--color-brand)] transition hover:bg-[var(--color-panel-high)]"
                  aria-label="Mês anterior"
                >
                  <ChevronLeft className="size-5" aria-hidden />
                </button>
                <h2 className="text-xl font-semibold uppercase tracking-tight text-[var(--color-ink)]">
                  {grid.monthLabel}
                </h2>
                <button
                  type="button"
                  onClick={() => setViewedMonth((month) => shiftCalendarMonth(month, 1))}
                  className="rounded p-2 text-[var(--color-brand)] transition hover:bg-[var(--color-panel-high)]"
                  aria-label="Próximo mês"
                >
                  <ChevronRight className="size-5" aria-hidden />
                </button>
              </GlassPanel>

              <div className="grid grid-cols-7 gap-1">
                {grid.weekdayLabels.map((label) => (
                  <div
                    key={label}
                    className="py-2 text-center text-[10px] font-bold uppercase text-[var(--color-brand)]"
                  >
                    {label}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-1">
                {grid.cells.map((cell, index) => (
                  <CalendarDayCellView
                    key={cell.absoluteDay ?? `blank-${index}`}
                    cell={cell}
                    onSelect={setSelectedCell}
                  />
                ))}
              </div>

              <GlassPanel className="flex flex-wrap items-center gap-4 p-4">
                <span className="text-[10px] font-bold uppercase text-[var(--color-brand)]">
                  Legenda:
                </span>
                {legendItems.map((item) => (
                  <div key={item.kind} className="flex items-center gap-2">
                    <span className={`size-3 ${item.className}`} />
                    <span className="text-[10px] uppercase text-[var(--color-muted)]">
                      {item.label}
                    </span>
                  </div>
                ))}
              </GlassPanel>
            </section>

            <aside className="space-y-4 xl:col-span-3">
              {nextCommitment && (
                <GlassPanel className="relative overflow-hidden p-5">
                  <div className="pointer-events-none absolute -right-8 -top-8 size-32 rounded-full bg-[var(--color-brand)]/10 blur-3xl" />
                  <div className="relative">
                    <h3 className="mb-4 text-[10px] font-bold uppercase tracking-widest text-[var(--color-brand)]">
                      Próximo compromisso
                    </h3>
                    <div className="mb-4 flex items-center gap-3">
                      <div className="rounded border border-[var(--color-edge)] bg-[var(--color-panel-high)] p-2">
                        <Trophy className="size-6 text-[var(--color-brand)]" aria-hidden />
                      </div>
                      <div>
                        <p className="text-lg font-semibold uppercase leading-tight text-[var(--color-ink)]">
                          VS {nextCommitment.opponentName}
                        </p>
                        <p className="text-[10px] uppercase text-[var(--color-brand)]">
                          {nextCommitment.competitionLabel} • {nextCommitment.stageLabel}
                        </p>
                      </div>
                    </div>
                    <div className="mb-4 grid grid-cols-2 gap-3">
                      <div className="rounded border border-[var(--color-edge)] bg-[var(--color-panel)]/50 p-2">
                        <p className="text-[10px] uppercase text-[var(--color-muted)]">Data</p>
                        <p className="text-[10px] font-bold uppercase text-[var(--color-ink)]">
                          {nextCommitment.dateLabel}, {nextCommitment.timeLabel}
                        </p>
                      </div>
                      <div className="rounded border border-[var(--color-edge)] bg-[var(--color-panel)]/50 p-2">
                        <p className="text-[10px] uppercase text-[var(--color-muted)]">Local</p>
                        <p className="text-[10px] font-bold uppercase text-[var(--color-ink)]">
                          {nextCommitment.venueLabel}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveScreen('squad')}
                      className="w-full rounded border border-[var(--color-brand)] py-3 text-[10px] font-bold uppercase tracking-widest text-[var(--color-brand)] transition hover:bg-[var(--color-brand)]/10"
                    >
                      Ver detalhes da partida
                    </button>
                  </div>
                </GlassPanel>
              )}

              <div className="overflow-hidden rounded-lg border border-[var(--color-edge)] bg-[var(--color-panel-high)]">
                <div className="border-b border-[var(--color-edge)] bg-[var(--color-panel)] px-4 py-3">
                  <h3 className="text-[10px] font-bold uppercase text-[var(--color-ink)]">
                    Ações rápidas
                  </h3>
                </div>
                <button
                  type="button"
                  title="Disponível em versão futura"
                  className="group flex w-full items-center px-4 py-3 text-left transition hover:bg-[var(--color-panel)]"
                >
                  <CirclePlus className="mr-3 size-4 text-[var(--color-brand)] transition group-hover:scale-110" aria-hidden />
                  <span className="text-[10px] font-bold uppercase tracking-wide text-[var(--color-muted)] group-hover:text-[var(--color-brand)]">
                    Marcar amistoso
                  </span>
                </button>
                <button
                  type="button"
                  title="Disponível em versão futura"
                  className="group flex w-full items-center px-4 py-3 text-left transition hover:bg-[var(--color-panel)]"
                >
                  <XCircle className="mr-3 size-4 text-[var(--color-brand)] transition group-hover:scale-110" aria-hidden />
                  <span className="text-[10px] font-bold uppercase tracking-wide text-[var(--color-muted)] group-hover:text-[var(--color-brand)]">
                    Cancelar match
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveScreen('inbox')}
                  className="group flex w-full items-center px-4 py-3 text-left transition hover:bg-[var(--color-panel)]"
                >
                  <Inbox className="mr-3 size-4 text-[var(--color-brand)] transition group-hover:scale-110" aria-hidden />
                  <span className="text-[10px] font-bold uppercase tracking-wide text-[var(--color-muted)] group-hover:text-[var(--color-brand)]">
                    Mensagens ({unreadMessages})
                  </span>
                </button>
              </div>

              <GlassPanel className="p-4">
                <h3 className="mb-4 text-[10px] font-bold uppercase text-[var(--color-muted)]">
                  Carga de trabalho — {grid.monthLabel.split(' ')[0]}
                </h3>
                <div className="space-y-3">
                  {workload.map((stat) => (
                    <WorkloadBar
                      key={stat.id}
                      label={stat.label}
                      current={stat.current}
                      total={stat.total}
                      percent={stat.percent}
                      tone={stat.tone}
                    />
                  ))}
                </div>
              </GlassPanel>
            </aside>
        </div>
      </div>

      {selectedCell && (
        <CalendarDayModal
          cell={selectedCell}
          monthLabel={grid.monthLabel}
          onClose={() => setSelectedCell(null)}
        />
      )}
    </div>
  )
}
