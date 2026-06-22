import type { ReactNode } from 'react'
import { Lightbulb, Pause, Play, Shield } from 'lucide-react'
import type { MatchEvent } from '../../types'
import type { Player } from '../../types'
import { Button } from '../ui/Button'
import { Card } from '../ui/Card'

export function MatchScreenShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex h-svh flex-col overflow-hidden bg-[var(--color-app)] px-3 py-2 sm:px-4 sm:py-3">
      {children}
    </div>
  )
}

export function MatchScoreHeader({
  homeName,
  awayName,
  homeGoals,
  awayGoals,
  minute,
  isPlaying,
  speed,
  onPlayPause,
  onSpeedChange,
}: {
  homeName: string
  awayName: string
  homeGoals: number
  awayGoals: number
  minute: number
  isPlaying?: boolean
  speed?: 1 | 2 | 4
  onPlayPause?: () => void
  onSpeedChange?: (speed: 1 | 2 | 4) => void
}) {
  return (
    <Card className="mb-2 shrink-0 p-3">
      <div className="flex items-center justify-center gap-3 sm:gap-6">
        <div className="flex min-w-0 flex-1 items-center justify-end gap-2">
          <Shield className="size-5 shrink-0 text-[var(--color-muted)]" aria-hidden />
          <span className="type-body-medium truncate text-right sm:text-base">{homeName}</span>
        </div>

        <div className="shrink-0 text-center">
          <p className="type-stat-lg text-[var(--color-brand)]">
            {homeGoals} x {awayGoals}
          </p>
          <p className="type-caption text-[var(--color-muted)] sm:text-sm">{minute}&apos;</p>
        </div>

        <div className="flex min-w-0 flex-1 items-center gap-2">
          <span className="type-body-medium truncate sm:text-base">{awayName}</span>
          <Shield className="size-5 shrink-0 text-[var(--color-muted)]" aria-hidden />
        </div>
      </div>

      {onPlayPause && onSpeedChange && speed !== undefined && isPlaying !== undefined && (
        <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
          <Button variant="secondary" className="px-3 py-1.5 text-xs" onClick={onPlayPause}>
            {isPlaying ? <Pause className="size-3.5" /> : <Play className="size-3.5" />}
            {isPlaying ? 'Pausar' : 'Continuar'}
          </Button>
          {([1, 2, 4] as const).map((value) => (
            <Button
              key={value}
              variant={speed === value ? 'primary' : 'secondary'}
              className="min-w-10 px-2 py-1.5 text-xs"
              onClick={() => onSpeedChange(value)}
            >
              {value}x
            </Button>
          ))}
        </div>
      )}
    </Card>
  )
}

export function SquadPanel({
  starters,
  bench,
  substitutionsLeft,
  selectedOutId,
  onSelectStarter,
  onSelectBench,
}: {
  starters: Player[]
  bench: Player[]
  substitutionsLeft: number
  selectedOutId: string | null
  onSelectStarter: (id: string | null) => void
  onSelectBench: (inId: string) => void
}) {
  return (
    <Card className="flex min-h-0 flex-col overflow-hidden p-3">
      <h3 className="mb-1 shrink-0 text-[10px] font-semibold uppercase text-[var(--color-muted)]">
        Elenco
      </h3>
      <p className="mb-2 shrink-0 text-[10px] text-[var(--color-muted)]">
        Substituir ({substitutionsLeft}): titular → reserva
      </p>

      <div className="min-h-0 flex-1 overflow-y-auto">
        <p className="mb-1 text-[11px] font-medium">Titulares</p>
        <ul className="mb-3 space-y-0.5">
          {starters.map((player) => (
            <li key={player.id}>
              <button
                type="button"
                onClick={() =>
                  onSelectStarter(selectedOutId === player.id ? null : player.id)
                }
                className={`w-full rounded px-2 py-1 text-left text-xs ${
                  selectedOutId === player.id
                    ? 'bg-[var(--color-brand)]/20 text-[var(--color-brand)]'
                    : 'hover:bg-[var(--color-panel-2)]'
                }`}
              >
                {player.name}
              </button>
            </li>
          ))}
        </ul>

        <p className="mb-1 text-[11px] font-medium">Reservas</p>
        <ul className="space-y-0.5">
          {bench.length === 0 ? (
            <li className="text-xs text-[var(--color-muted)]">Sem reservas.</li>
          ) : (
            bench.map((player) => (
              <li key={player.id}>
                <button
                  type="button"
                  disabled={!selectedOutId}
                  onClick={() => onSelectBench(player.id)}
                  className="w-full rounded px-2 py-1 text-left text-xs hover:bg-[var(--color-panel-2)] disabled:opacity-40"
                >
                  {player.name}
                </button>
              </li>
            ))
          )}
        </ul>
      </div>
    </Card>
  )
}

export function MatchStatsPanel({
  homeLabel,
  awayLabel,
  homePossession,
  awayPossession,
  homeShots,
  awayShots,
}: {
  homeLabel: string
  awayLabel: string
  homePossession: number
  awayPossession: number
  homeShots: number
  awayShots: number
}) {
  return (
    <Card className="flex min-h-0 flex-1 flex-col p-3">
      <h3 className="mb-2 text-[10px] font-semibold uppercase text-[var(--color-muted)]">
        Estatística da partida
      </h3>
      <dl className="space-y-2 text-xs">
        <div>
          <dt className="text-[var(--color-muted)]">Posse de bola</dt>
          <dd className="font-medium">
            {homeLabel} {homePossession}% — {awayPossession}% {awayLabel}
          </dd>
        </div>
        <div>
          <dt className="text-[var(--color-muted)]">Finalizações</dt>
          <dd className="font-medium">
            {homeLabel} {homeShots} — {awayShots} {awayLabel}
          </dd>
        </div>
      </dl>
    </Card>
  )
}

export function AssistantTipsPanel({ tips }: { tips: string[] }) {
  return (
    <Card className="flex min-h-0 flex-col overflow-hidden p-3">
      <div className="mb-2 inline-flex shrink-0 items-center gap-1.5 text-[var(--color-brand)]">
        <Lightbulb className="size-4" aria-hidden />
        <h3 className="text-[10px] font-semibold uppercase">Dicas do auxiliar</h3>
      </div>
      <ul className="min-h-0 flex-1 space-y-2 overflow-y-auto text-xs leading-relaxed text-[var(--color-muted)]">
        {tips.map((tip) => (
          <li key={tip}>• {tip}</li>
        ))}
      </ul>
    </Card>
  )
}

export function MatchTimelinePanel({ events }: { events: MatchEvent[] }) {
  return (
    <Card className="mt-2 flex min-h-0 max-h-[min(28vh,220px)] shrink-0 flex-col border-[var(--color-brand)]/20 p-3">
      <h3 className="mb-2 shrink-0 text-xs font-semibold uppercase tracking-wide text-[var(--color-brand)]">
        Linha do tempo
      </h3>
      <div className="min-h-0 flex-1 overflow-y-auto">
        {events.length === 0 ? (
          <p className="text-sm text-[var(--color-muted)]">Aguardando lances...</p>
        ) : (
          <ul className="space-y-1.5">
            {[...events].reverse().map((event, index) => (
              <li
                key={`${event.minute}-${index}-${event.description}`}
                className="rounded border border-[var(--color-edge)] bg-[var(--color-panel-2)] px-3 py-2 text-sm"
              >
                {event.description}
              </li>
            ))}
          </ul>
        )}
      </div>
    </Card>
  )
}

/** Grade principal de 4 colunas usada no ao vivo e variantes. */
export function MatchFourColumnGrid({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-0 flex-1 grid-cols-1 gap-2 lg:grid-cols-[1.2fr_1.4fr_1.4fr_1fr] lg:items-stretch [&>*]:min-h-0">
      {children}
    </div>
  )
}

export function MatchStackedColumn({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-0 flex-col gap-2 [&>*]:min-h-0 [&>*]:flex-1">{children}</div>
  )
}
