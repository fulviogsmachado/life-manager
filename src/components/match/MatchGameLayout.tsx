import { useState, type ReactNode } from 'react'
import {
  LayoutGrid,
  Megaphone,
  Pause,
  Play,
  RefreshCw,
  Shield,
  User,
} from 'lucide-react'
import { formatCoachRecordWdl } from '../../logic/matchDisplay'
import {
  getGoalScorerIds,
  getTimelineEventKind,
  type TimelineEventKind,
} from '../../logic/matchDayDisplay'
import { getPositionAbbreviation } from '../../logic/squadDisplay'
import type { CoachRecord } from '../../logic/matchDisplay'
import type { MatchStatsSummary } from '../../logic/matchTips'
import type { MatchEvent, Player } from '../../types'
import { Button } from '../ui/Button'

export function MatchScreenShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex h-svh flex-col overflow-hidden bg-[var(--color-panel-2)] text-[var(--color-ink)]">
      {children}
    </div>
  )
}

export interface MatchHeaderMeta {
  screenTitle?: string
  subtitle: string
  dateLabel: string
}

export interface MatchGameLayoutProps {
  headerMeta?: MatchHeaderMeta
  screenTitle?: string
  phaseLabel: string
  homeName: string
  awayName: string
  homeGoals: number
  awayGoals: number
  homeCoach: { name: string; record: CoachRecord }
  awayCoach: { name: string; record: CoachRecord }
  homeStarters: Player[]
  awayStarters: Player[]
  homeBench: Player[]
  awayBench: Player[]
  homeFormation?: string
  awayFormation?: string
  events: MatchEvent[]
  stats: MatchStatsSummary
  statsExtra?: ReactNode
  contextualPanel?: ReactNode
  footer?: ReactNode
  coachSide: 'home' | 'away'
  playerRatings?: Map<string, number>
  substitutionsLeft?: number
  selectedOutId?: string | null
  onSelectStarter?: (playerId: string | null) => void
  onSelectBench?: (playerId: string) => void
  isLive?: boolean
  liveControls?: {
    isPlaying: boolean
    speed: 1 | 2 | 4
    onPlayPause: () => void
    onSpeedChange: (speed: 1 | 2 | 4) => void
  }
}

function MatchPanel({
  children,
  className = '',
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <div
      className={`overflow-hidden rounded-xl border border-[var(--color-edge)]/50 bg-[var(--color-panel)]/90 ${className}`}
    >
      {children}
    </div>
  )
}

function PanelHeader({
  title,
  trailing,
  align = 'left',
}: {
  title: string
  trailing?: ReactNode
  align?: 'left' | 'right'
}) {
  return (
    <div className="flex items-center justify-between border-b border-[var(--color-edge)]/40 bg-[var(--color-panel-high)] px-4 py-2">
      <h3
        className={`text-xs font-bold uppercase tracking-wide text-[var(--color-ink)] ${
          align === 'right' ? 'ml-auto text-right' : ''
        }`}
      >
        {title}
      </h3>
      {trailing}
    </div>
  )
}

function shirtNumber(player: Player, index: number): string {
  const derived = (player.overall + index + 1) % 99
  return String(Math.max(1, derived)).padStart(2, '0')
}

function RatingBadge({ rating, highlight = false }: { rating: number; highlight?: boolean }) {
  return (
    <span
      className={`rounded px-2 py-0.5 text-[10px] font-bold ${
        highlight
          ? 'bg-[var(--color-brand)] text-[var(--color-on-brand,#472a00)]'
          : 'bg-[var(--color-panel-high)] text-[var(--color-muted)]'
      }`}
    >
      {rating.toFixed(1)}
    </span>
  )
}

function TimelineDot({ kind }: { kind: TimelineEventKind }) {
  if (kind === 'goal') return <span className="size-2 rounded-full bg-[var(--color-brand)]" />
  if (kind === 'card') return <span className="size-2 rounded-full bg-yellow-500" />
  if (kind === 'sub') return <span className="size-2 rounded-full bg-[var(--color-warn,#ea580c)]" />
  return <span className="size-2 rounded-full bg-[var(--color-muted)]" />
}

function HomeStarterRow({
  player,
  index,
  rating,
  scored,
  selected,
  interactive,
  onClick,
}: {
  player: Player
  index: number
  rating: number
  scored: boolean
  selected?: boolean
  interactive?: boolean
  onClick?: () => void
}) {
  const row = (
    <div
      className={`flex items-center justify-between rounded p-2 transition-colors ${
        selected
          ? 'border-l-2 border-[var(--color-brand)] bg-[var(--color-panel-high)]'
          : 'hover:bg-[var(--color-panel-high)]/70'
      } ${interactive ? 'cursor-pointer' : ''}`}
    >
      <div className="flex min-w-0 items-center gap-2">
        <span className="flex size-6 shrink-0 items-center justify-center rounded bg-[var(--color-panel-2)] text-[10px] font-bold text-[var(--color-brand)]">
          {shirtNumber(player, index)}
        </span>
        <div className="min-w-0">
          <p className="truncate text-xs font-semibold leading-tight text-[var(--color-ink)]">
            {player.name}
          </p>
          <p className="text-[10px] uppercase text-[var(--color-muted)]">
            {getPositionAbbreviation(player.position)}
          </p>
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-1">
        {scored && <span className="text-[10px] text-[var(--color-brand)]" aria-hidden>⚽</span>}
        <RatingBadge rating={rating} highlight />
      </div>
    </div>
  )

  if (!interactive || !onClick) return row
  return (
    <button type="button" onClick={onClick} className="block w-full text-left">
      {row}
    </button>
  )
}

function AwayStarterRow({
  player,
  index,
  rating,
  scored,
  selected,
  interactive,
  onClick,
}: {
  player: Player
  index: number
  rating: number
  scored: boolean
  selected?: boolean
  interactive?: boolean
  onClick?: () => void
}) {
  const row = (
    <div
      className={`flex items-center justify-between rounded p-2 transition-colors ${
        selected
          ? 'border-r-2 border-[var(--color-brand)] bg-[var(--color-panel-high)]'
          : 'hover:bg-[var(--color-panel-high)]/70'
      } ${interactive ? 'cursor-pointer' : ''}`}
    >
      <div className="flex shrink-0 items-center gap-1">
        {scored && <span className="text-[10px] text-[var(--color-brand)]" aria-hidden>⚽</span>}
        <RatingBadge rating={rating} highlight={scored} />
      </div>
      <div className="flex min-w-0 items-center gap-2 text-right">
        <div className="min-w-0">
          <p className="truncate text-xs font-semibold leading-tight text-[var(--color-ink)]">
            {player.name}
          </p>
          <p className="text-[10px] uppercase text-[var(--color-muted)]">
            {getPositionAbbreviation(player.position)}
          </p>
        </div>
        <span className="flex size-6 shrink-0 items-center justify-center rounded bg-[var(--color-panel-2)] text-[10px] font-bold text-[var(--color-muted)]">
          {shirtNumber(player, index)}
        </span>
      </div>
    </div>
  )

  if (!interactive || !onClick) return row
  return (
    <button type="button" onClick={onClick} className="block w-full text-left">
      {row}
    </button>
  )
}

function BenchRow({
  player,
  side,
  minuteLabel,
  interactive,
  disabled,
  onClick,
}: {
  player: Player
  side: 'home' | 'away'
  minuteLabel?: string
  interactive?: boolean
  disabled?: boolean
  onClick?: () => void
}) {
  const label = `${player.name} (${getPositionAbbreviation(player.position)})`
  const content = (
    <div className="flex justify-between px-2 py-1 text-[11px] text-[var(--color-muted)]">
      {side === 'home' ? (
        <>
          <span>{label}</span>
          <span className={minuteLabel ? 'font-bold text-[var(--color-brand)]' : ''}>
            {minuteLabel ?? '--'}
          </span>
        </>
      ) : (
        <>
          <span className={minuteLabel ? 'font-bold text-[var(--color-brand)]' : ''}>
            {minuteLabel ?? '--'}
          </span>
          <span>{label}</span>
        </>
      )}
    </div>
  )

  if (!interactive || !onClick) return content
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="block w-full text-left disabled:opacity-40"
    >
      {content}
    </button>
  )
}

function StatComparisonBar({
  homeValue,
  awayValue,
  label,
  homeDisplay,
  awayDisplay,
}: {
  homeValue: number
  awayValue: number
  label: string
  homeDisplay: string
  awayDisplay: string
}) {
  const total = Math.max(1, homeValue + awayValue)
  const homeWidth = Math.round((homeValue / total) * 100)
  const awayWidth = 100 - homeWidth

  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs font-bold">
        <span>{homeDisplay}</span>
        <span className="text-[10px] font-semibold uppercase text-[var(--color-muted)]">{label}</span>
        <span>{awayDisplay}</span>
      </div>
      <div className="flex h-1.5 overflow-hidden rounded-full bg-[var(--color-panel-high)]">
        <div className="bg-[var(--color-brand)]" style={{ width: `${homeWidth}%` }} />
        <div className="bg-[var(--color-edge)]" style={{ width: `${awayWidth}%` }} />
      </div>
    </div>
  )
}

function TeamCrest({ accent = 'brand' }: { accent?: 'brand' | 'muted' }) {
  return (
    <div
      className={`flex size-14 items-center justify-center rounded-lg border p-1 ${
        accent === 'brand'
          ? 'border-[var(--color-edge)]/40 bg-[var(--color-panel-high)]'
          : 'border-[var(--color-edge)]/40 bg-[var(--color-panel-high)]'
      }`}
    >
      <Shield
        className={`size-8 ${accent === 'brand' ? 'text-[var(--color-brand)]' : 'text-[var(--color-muted)]'}`}
        aria-hidden
      />
    </div>
  )
}

function CoachCorner({
  name,
  record,
  align,
}: {
  name: string
  record: CoachRecord
  align: 'left' | 'right'
}) {
  return (
    <div
      className={`flex min-w-0 items-center gap-3 ${align === 'right' ? 'flex-row-reverse text-right' : ''}`}
    >
      <div
        className={`flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 bg-[var(--color-panel-2)] ${
          align === 'left' ? 'border-[var(--color-brand)]' : 'border-[var(--color-edge)]'
        }`}
      >
        <User className="size-5 text-[var(--color-muted)]" aria-hidden />
      </div>
      <div className="min-w-0">
        <p className="truncate text-xs font-bold uppercase tracking-wide">{name}</p>
        <p className="text-[10px] font-semibold text-[var(--color-brand)]">
          {formatCoachRecordWdl(record)}
        </p>
      </div>
    </div>
  )
}

function CoachActionButton({
  icon,
  label,
  onClick,
  active,
}: {
  icon: ReactNode
  label: string
  onClick?: () => void
  active?: boolean
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-[10px] font-bold uppercase tracking-wide transition ${
        active
          ? 'border-[var(--color-brand)] bg-[var(--color-brand)]/10 text-[var(--color-brand)]'
          : 'border-[var(--color-edge)] bg-[var(--color-panel-high)] text-[var(--color-ink)] hover:border-[var(--color-brand)]/50'
      }`}
    >
      {icon}
      {label}
    </button>
  )
}

export function MatchGameLayout({
  headerMeta,
  phaseLabel,
  homeName,
  awayName,
  homeGoals,
  awayGoals,
  homeCoach,
  awayCoach,
  homeStarters,
  awayStarters,
  homeBench,
  awayBench,
  homeFormation = '4-3-3',
  awayFormation = '4-4-2',
  events,
  stats,
  statsExtra,
  contextualPanel,
  footer,
  coachSide,
  playerRatings,
  substitutionsLeft,
  selectedOutId,
  onSelectStarter,
  onSelectBench,
  isLive = false,
  liveControls,
}: MatchGameLayoutProps) {
  const [coachPanel, setCoachPanel] = useState<'none' | 'tactics'>('none')
  const interactive = Boolean(onSelectStarter && onSelectBench)
  const goalScorers = getGoalScorerIds(events)
  const timelineEvents = [...events].reverse()

  const getRating = (playerId: string, fallbackOverall: number) =>
    playerRatings?.get(playerId) ?? fallbackOverall / 10 + 5.5

  return (
    <MatchScreenShell>
      {headerMeta && (
        <header className="sticky top-0 z-40 flex h-16 shrink-0 items-center justify-between border-b border-[var(--color-edge)]/40 bg-[var(--color-panel)] px-4 shadow-md sm:px-6">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-tight text-[var(--color-brand)]">
              {headerMeta.screenTitle ?? 'Match Day'}
            </p>
            <p className="text-lg font-semibold uppercase tracking-tight">{headerMeta.subtitle}</p>
          </div>
          <div className="flex items-center gap-4 sm:gap-6">
            <div className="text-right">
              <p className="text-[10px] font-bold uppercase text-[var(--color-muted)]">
                Data da partida
              </p>
              <p className="text-sm font-medium">{headerMeta.dateLabel}</p>
            </div>
            <button
              type="button"
              disabled
              title="Indisponível durante a partida"
              className="rounded-xl bg-[var(--color-brand)] px-4 py-1.5 text-[10px] font-bold uppercase text-[var(--color-on-brand,#472a00)] opacity-60"
            >
              Avançar
            </button>
          </div>
        </header>
      )}

      <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-hidden p-3 sm:p-4">
        <MatchPanel className="shrink-0 border-[var(--color-brand)]/20 p-4 shadow-[0_0_15px_-3px_rgba(245,158,11,0.3)]">
          <div className="grid grid-cols-12 items-center gap-3">
            <div className="col-span-3 hidden lg:block">
              <CoachCorner name={homeCoach.name} record={homeCoach.record} align="left" />
            </div>

            <div className="col-span-12 lg:col-span-6">
              <div className="flex items-center justify-center gap-4 sm:gap-8">
                <div className="flex items-center gap-2">
                  <span className="hidden text-base font-semibold sm:inline">{homeName}</span>
                  <TeamCrest accent="brand" />
                </div>

                <div className="flex flex-col items-center">
                  <div className="rounded-full border border-[var(--color-brand)]/30 bg-[var(--color-panel-high)] px-6 py-1 sm:px-8">
                    <span className="text-3xl font-bold leading-none text-[var(--color-brand)] sm:text-5xl">
                      {homeGoals} x {awayGoals}
                    </span>
                  </div>
                  <div className="mt-1 flex items-center gap-2">
                    {isLive && liveControls?.isPlaying && (
                      <span className="size-2 animate-pulse rounded-full bg-[var(--color-bad,#ef4444)]" />
                    )}
                    <span className="text-[10px] font-bold uppercase tracking-widest">
                      {phaseLabel}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <TeamCrest accent="muted" />
                  <span className="hidden text-base font-semibold sm:inline">{awayName}</span>
                </div>
              </div>
            </div>

            <div className="col-span-3 hidden lg:block">
              <CoachCorner name={awayCoach.name} record={awayCoach.record} align="right" />
            </div>
          </div>
        </MatchPanel>

        <div className="grid min-h-0 flex-1 grid-cols-1 gap-3 overflow-hidden lg:grid-cols-12">
          <div className="flex min-h-0 flex-col gap-3 overflow-hidden lg:col-span-3">
            <MatchPanel className="flex min-h-0 flex-[2] flex-col">
              <PanelHeader
                title={`Titulares (${homeFormation})`}
                trailing={<LayoutGrid className="size-3.5 text-[var(--color-brand)]" aria-hidden />}
              />
              <div className="min-h-0 flex-1 space-y-1 overflow-y-auto p-2">
                {homeStarters.map((player, index) => (
                  <HomeStarterRow
                    key={player.id}
                    player={player}
                    index={index}
                    rating={getRating(player.id, player.overall)}
                    scored={goalScorers.has(player.id)}
                    selected={selectedOutId === player.id}
                    interactive={interactive && coachSide === 'home'}
                    onClick={
                      interactive && onSelectStarter && coachSide === 'home'
                        ? () =>
                            onSelectStarter(selectedOutId === player.id ? null : player.id)
                        : undefined
                    }
                  />
                ))}
              </div>
            </MatchPanel>

            <MatchPanel className="flex h-1/3 min-h-[120px] flex-col">
              <PanelHeader title="Reservas" />
              <div className="min-h-0 flex-1 overflow-y-auto py-1">
                {homeBench.length === 0 ? (
                  <p className="px-2 text-[11px] text-[var(--color-muted)]">Sem reservas.</p>
                ) : (
                  homeBench.map((player) => (
                    <BenchRow
                      key={player.id}
                      player={player}
                      side="home"
                      interactive={interactive && coachSide === 'home' && Boolean(selectedOutId)}
                      disabled={!selectedOutId}
                      onClick={
                        interactive && onSelectBench && coachSide === 'home'
                          ? () => onSelectBench(player.id)
                          : undefined
                      }
                    />
                  ))
                )}
              </div>
            </MatchPanel>
          </div>

          <div className="flex min-h-0 flex-col gap-3 overflow-hidden lg:col-span-6">
            <MatchPanel className="flex min-h-0 flex-[3] flex-col">
              <PanelHeader
                title="Linha do tempo"
                trailing={
                  <div className="flex gap-3 text-[10px] font-semibold normal-case text-[var(--color-muted)]">
                    <span className="inline-flex items-center gap-1">
                      <span className="size-2 rounded-full bg-[var(--color-brand)]" /> Gol
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="size-2 rounded-full bg-yellow-500" /> Cartão
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="size-2 rounded-full bg-[var(--color-warn,#ea580c)]" /> Sub
                    </span>
                  </div>
                }
              />
              <div className="min-h-0 flex-1 space-y-2 overflow-y-auto p-4">
                {timelineEvents.length === 0 ? (
                  <p className="text-sm text-[var(--color-muted)]">Aguardando lances...</p>
                ) : (
                  timelineEvents.map((event, index) => {
                    const kind = getTimelineEventKind(event)
                    return (
                      <div
                        key={`${event.minute}-${index}-${event.description}`}
                        className="flex items-center gap-3"
                      >
                        <span className="w-8 shrink-0 text-xs font-bold text-[var(--color-brand)]">
                          {event.minute}&apos;
                        </span>
                        <div className="relative flex h-8 w-px shrink-0 items-center justify-center bg-[var(--color-edge)]">
                          <TimelineDot kind={kind} />
                        </div>
                        <div className="flex-1 rounded border border-[var(--color-edge)]/40 bg-[var(--color-panel-high)] p-2">
                          <p className="text-xs font-semibold">
                            {event.description.replace(/^\d+'\s—\s/, '')}
                          </p>
                        </div>
                      </div>
                    )
                  })
                )}
              </div>
            </MatchPanel>

            <MatchPanel className="flex min-h-0 flex-[2] flex-col">
              <PanelHeader title="Estatísticas da partida" />
              <div className="space-y-4 overflow-y-auto p-4">
                <StatComparisonBar
                  homeValue={stats.homePossession}
                  awayValue={stats.awayPossession}
                  label="Posse de bola"
                  homeDisplay={`${stats.homePossession}%`}
                  awayDisplay={`${stats.awayPossession}%`}
                />
                <StatComparisonBar
                  homeValue={stats.homeShots}
                  awayValue={stats.awayShots}
                  label="Finalizações (no alvo)"
                  homeDisplay={`${stats.homeShots} (${stats.homeShotsOnTarget})`}
                  awayDisplay={`${stats.awayShots} (${stats.awayShotsOnTarget})`}
                />
                <StatComparisonBar
                  homeValue={stats.homePassAccuracy}
                  awayValue={stats.awayPassAccuracy}
                  label="Precisão de passe"
                  homeDisplay={`${stats.homePassAccuracy}%`}
                  awayDisplay={`${stats.awayPassAccuracy}%`}
                />
                {statsExtra && (
                  <div className="border-t border-[var(--color-edge)]/30 pt-2 text-xs text-[var(--color-muted)]">
                    {statsExtra}
                  </div>
                )}
              </div>
            </MatchPanel>

            {contextualPanel && !liveControls && (
              <div className="min-h-0 shrink-0">{contextualPanel}</div>
            )}
          </div>

          <div className="flex min-h-0 flex-col gap-3 overflow-hidden lg:col-span-3">
            <MatchPanel className="flex min-h-0 flex-[2] flex-col">
              <PanelHeader title={`Titulares (${awayFormation})`} align="right" />
              <div className="min-h-0 flex-1 space-y-1 overflow-y-auto p-2">
                {awayStarters.map((player, index) => (
                  <AwayStarterRow
                    key={player.id}
                    player={player}
                    index={index}
                    rating={getRating(player.id, player.overall)}
                    scored={goalScorers.has(player.id)}
                    selected={selectedOutId === player.id}
                    interactive={interactive && coachSide === 'away'}
                    onClick={
                      interactive && onSelectStarter && coachSide === 'away'
                        ? () =>
                            onSelectStarter(selectedOutId === player.id ? null : player.id)
                        : undefined
                    }
                  />
                ))}
              </div>
            </MatchPanel>

            <MatchPanel className="flex h-1/3 min-h-[120px] flex-col">
              <PanelHeader title="Reservas" align="right" />
              <div className="min-h-0 flex-1 overflow-y-auto py-1">
                {awayBench.length === 0 ? (
                  <p className="px-2 text-right text-[11px] text-[var(--color-muted)]">Sem reservas.</p>
                ) : (
                  awayBench.map((player) => (
                    <BenchRow
                      key={player.id}
                      player={player}
                      side="away"
                      interactive={interactive && coachSide === 'away' && Boolean(selectedOutId)}
                      disabled={!selectedOutId}
                      onClick={
                        interactive && onSelectBench && coachSide === 'away'
                          ? () => onSelectBench(player.id)
                          : undefined
                      }
                    />
                  ))
                )}
              </div>
            </MatchPanel>
          </div>
        </div>

        {coachPanel === 'tactics' && contextualPanel && liveControls && (
          <MatchPanel className="shrink-0 p-3">
            <div className="mb-2 flex items-center justify-between">
              <p className="text-xs font-bold uppercase text-[var(--color-brand)]">Ajustes táticos</p>
              <button
                type="button"
                onClick={() => setCoachPanel('none')}
                className="text-[10px] uppercase text-[var(--color-muted)] hover:text-[var(--color-ink)]"
              >
                Fechar
              </button>
            </div>
            {contextualPanel}
          </MatchPanel>
        )}

        {liveControls ? (
          <MatchPanel className="flex shrink-0 flex-col gap-3 p-3 shadow-lg sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[10px] font-bold uppercase text-[var(--color-brand)]">
                Ações do treinador:
              </span>
              <CoachActionButton
                icon={<RefreshCw className="size-3.5" aria-hidden />}
                label={
                  substitutionsLeft !== undefined
                    ? `Substituição (${substitutionsLeft})`
                    : 'Substituição'
                }
                onClick={() => setCoachPanel('none')}
              />
              <CoachActionButton
                icon={<LayoutGrid className="size-3.5" aria-hidden />}
                label="Táticas"
                active={coachPanel === 'tactics'}
                onClick={() => setCoachPanel(coachPanel === 'tactics' ? 'none' : 'tactics')}
              />
              <CoachActionButton
                icon={<Megaphone className="size-3.5" aria-hidden />}
                label="Instruções"
                active={coachPanel === 'tactics'}
                onClick={() => setCoachPanel(coachPanel === 'tactics' ? 'none' : 'tactics')}
              />
            </div>

            <div className="flex items-center gap-3">
              <div className="hidden h-8 w-px bg-[var(--color-edge)] sm:block" />
              <button
                type="button"
                onClick={liveControls.onPlayPause}
                className="flex size-10 items-center justify-center rounded-full bg-[var(--color-bad,#ef4444)] text-white transition hover:opacity-90"
                aria-label={liveControls.isPlaying ? 'Pausar' : 'Continuar'}
              >
                {liveControls.isPlaying ? (
                  <Pause className="size-4" aria-hidden />
                ) : (
                  <Play className="size-4" aria-hidden />
                )}
              </button>
              <button
                type="button"
                onClick={liveControls.onPlayPause}
                className="inline-flex items-center gap-2 rounded-lg bg-[var(--color-brand)] px-5 py-2 text-[10px] font-bold uppercase text-[var(--color-on-brand,#472a00)] transition hover:opacity-90"
              >
                <Play className="size-4" aria-hidden />
                {liveControls.isPlaying ? 'Pausar jogo' : 'Continuar jogo'}
              </button>
              <div className="hidden items-center gap-1 sm:flex">
                {([1, 2, 4] as const).map((value) => (
                  <Button
                    key={value}
                    variant={liveControls.speed === value ? 'primary' : 'secondary'}
                    className="min-w-10 px-2 py-1 text-[10px]"
                    onClick={() => liveControls.onSpeedChange(value)}
                  >
                    {value}x
                  </Button>
                ))}
              </div>
            </div>
          </MatchPanel>
        ) : (
          footer && <div className="shrink-0">{footer}</div>
        )}

        {interactive && substitutionsLeft !== undefined && selectedOutId && (
          <p className="shrink-0 text-center text-[10px] text-[var(--color-muted)]">
            Substituições restantes: {substitutionsLeft} — selecione um reserva para concluir
          </p>
        )}
      </div>
    </MatchScreenShell>
  )
}
