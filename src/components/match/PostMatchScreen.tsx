import { useMemo } from 'react'
import {
  BarChart3,
  ChevronRight,
  MessageCircle,
  Mic,
  Shield,
} from 'lucide-react'
import { updateBoardConfidenceAfterMatch } from '../../logic/board'
import {
  derivePostMatchOverview,
  formatPostMatchRating,
} from '../../logic/postMatchDisplay'
import { computePlayerRatings } from '../../logic/playerRatings'
import { updateReputationAfterMatch } from '../../logic/reputation'
import { useGameStore } from '../../stores/gameStore'
import { useMatchStore } from '../../stores/matchStore'
import type { PostMatchPlayerRatingRow } from '../../types/postMatch.types'
import { MatchScreenShell } from './MatchGameLayout'
import { useMatchLayoutData } from './useMatchLayoutData'

function BentoCard({
  children,
  className = '',
}: {
  children: React.ReactNode
  className?: string
}) {
  return (
    <div
      className={`overflow-hidden rounded-xl border border-[var(--color-edge)]/40 bg-[var(--color-panel)]/90 ${className}`}
    >
      {children}
    </div>
  )
}

function RatingRow({
  row,
  accent = 'brand',
}: {
  row: PostMatchPlayerRatingRow
  accent?: 'brand' | 'muted'
}) {
  const isHighlighted = row.isManOfTheMatch
  const useGoldBadge = row.goals > 0 || isHighlighted

  return (
    <div
      className={`flex items-center justify-between rounded border-b border-white/5 p-2 transition-colors hover:bg-[var(--color-panel-high)]/70 ${
        isHighlighted ? 'border-l-2 border-[var(--color-brand)] bg-[var(--color-brand)]/5' : ''
      }`}
    >
      <div className="flex min-w-0 items-center gap-2">
        <span
          className={`w-4 shrink-0 text-[10px] font-bold ${
            accent === 'brand' || isHighlighted
              ? 'text-[var(--color-brand)]'
              : 'text-[var(--color-muted)]'
          }`}
        >
          {row.positionLabel}
        </span>
        <span className={`truncate text-sm ${isHighlighted ? 'font-bold' : ''}`}>{row.name}</span>
      </div>
      <div className="flex shrink-0 items-center gap-1">
        {row.goals > 0 &&
          Array.from({ length: row.goals }, (_, index) => (
            <span
              key={index}
              className="size-2.5 rounded-full bg-[var(--color-brand)]"
              aria-hidden
            />
          ))}
        <span
          className={`rounded px-2 py-0.5 text-[10px] font-bold ${
            useGoldBadge
              ? isHighlighted
                ? 'bg-[var(--color-brand)] text-[var(--color-on-brand,#472a00)]'
                : 'bg-[var(--color-brand)]/20 text-[var(--color-brand)]'
              : 'bg-[var(--color-panel-2)] text-[var(--color-muted)]'
          }`}
        >
          {formatPostMatchRating(row.rating)}
        </span>
      </div>
    </div>
  )
}

function SquadRatingsPanel({
  title,
  rows,
  benchCount,
  accent,
}: {
  title: string
  rows: PostMatchPlayerRatingRow[]
  benchCount: number
  accent: 'brand' | 'muted'
}) {
  return (
    <BentoCard className="flex flex-col">
      <div
        className={`flex items-center justify-between border-b border-[var(--color-edge)]/40 bg-[var(--color-panel-high)] p-3 ${
          accent === 'brand' ? 'border-l-[3px] border-l-[var(--color-brand)]' : 'border-l-[3px] border-l-[var(--color-edge)]'
        }`}
      >
        <h3
          className={`text-xs font-bold uppercase tracking-wide ${
            accent === 'brand' ? 'text-[var(--color-brand)]' : 'text-[var(--color-muted)]'
          }`}
        >
          {title}
        </h3>
        <BarChart3
          className={`size-4 ${accent === 'brand' ? 'text-[var(--color-brand)]' : 'text-[var(--color-muted)]'}`}
          aria-hidden
        />
      </div>
      <div className="min-h-0 flex-1 space-y-0.5 overflow-y-auto p-1">
        {rows.map((row) => (
          <RatingRow key={row.id} row={row} accent={accent} />
        ))}
      </div>
      {benchCount > 0 && (
        <div className="border-t border-[var(--color-edge)]/30 bg-[var(--color-panel-2)]/80 p-2 text-center">
          <span className="text-[10px] font-semibold uppercase text-[var(--color-muted)]">
            Substitutos disponíveis: {benchCount}
          </span>
        </div>
      )}
    </BentoCard>
  )
}

export function PostMatchScreen() {
  const layout = useMatchLayoutData()
  const fullResult = useMatchStore((state) => state.fullResult)
  const coachLineup = useMatchStore((state) => state.coachLineup)

  const boardConfidence = useGameStore((state) => state.boardConfidence)
  const coach = useGameStore((state) => state.coach)
  const clubInfrastructure = useGameStore((state) => state.clubInfrastructure)
  const currentDay = useGameStore((state) => state.currentDay)
  const completeMatchFlow = useGameStore((state) => state.completeMatchFlow)

  const overview = useMemo(() => {
    if (!layout || !fullResult || !coach) return null

    const coachRatings = computePlayerRatings({
      result: fullResult,
      lineupPlayerIds: coachLineup.filter((id): id is string => id !== null),
      squad: layout.session.squad,
      clubId: layout.session.playerClubId,
      seed: layout.session.seed,
    })

    const homeRatings = computePlayerRatings({
      result: fullResult,
      lineupPlayerIds: layout.homeStarters.map((player) => player.id),
      squad: layout.session.homeSquad,
      clubId: layout.session.homeClubId,
      seed: layout.session.seed,
    })

    const awayRatings = computePlayerRatings({
      result: fullResult,
      lineupPlayerIds: layout.awayStarters.map((player) => player.id),
      squad: layout.session.awaySquad,
      clubId: layout.session.awayClubId,
      seed: layout.session.seed + 1,
    })

    const newBoardConfidence = updateBoardConfidenceAfterMatch(
      boardConfidence,
      fullResult,
      layout.session.playerClubId,
    )
    const boardDelta = newBoardConfidence - boardConfidence

    const newReputation = updateReputationAfterMatch(
      coach.reputation,
      fullResult,
      layout.session.playerClubId,
    )
    const reputationDelta = newReputation - coach.reputation

    return derivePostMatchOverview({
      coach,
      result: fullResult,
      homeClubId: layout.session.homeClubId,
      awayClubId: layout.session.awayClubId,
      homeName: layout.homeName,
      awayName: layout.awayName,
      homeStarters: layout.homeStarters,
      awayStarters: layout.awayStarters,
      homeBenchCount: layout.homeBench.length,
      awayBenchCount: layout.awayBench.length,
      playerClubId: layout.session.playerClubId,
      isCoachHome: layout.session.isCoachHome,
      homeRatings,
      awayRatings,
      coachRatings,
      coachSquad: layout.session.squad,
      homeStrength: layout.session.baseHomeStrength,
      awayStrength: layout.session.baseAwayStrength,
      currentDay,
      coachInfrastructure: layout.session.isCoachHome ? clubInfrastructure : null,
      boardLine: `Diretoria: ${boardConfidence}% → ${newBoardConfidence}% (${boardDelta >= 0 ? '+' : ''}${boardDelta})`,
      reputationLine: `Reputação: ${coach.reputation} → ${newReputation} (${reputationDelta >= 0 ? '+' : ''}${reputationDelta})`,
    })
  }, [layout, fullResult, coach, coachLineup, boardConfidence, currentDay, clubInfrastructure])

  if (!overview) return null

  return (
    <MatchScreenShell>
      <header className="flex h-16 shrink-0 items-center justify-between border-b border-[var(--color-edge)]/40 bg-[var(--color-panel-high)] px-4 shadow-sm sm:px-8">
        <div className="flex min-w-0 items-center gap-4">
          <h1 className="shrink-0 text-lg font-bold uppercase tracking-wider text-[var(--color-brand)]">
            Pós-jogo
          </h1>
          <p className="hidden truncate text-sm text-[var(--color-muted)] md:block">
            {overview.headerSubtitle}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-3 sm:gap-4">
          <span className="hidden text-xs font-bold uppercase text-[var(--color-muted)] sm:inline">
            {overview.dateLabel}
          </span>
          <button
            type="button"
            onClick={() => completeMatchFlow()}
            className="rounded-full bg-[var(--color-brand)] px-4 py-1.5 text-[10px] font-bold uppercase text-[var(--color-on-brand,#472a00)] transition hover:opacity-90 active:scale-95"
          >
            Avançar
          </button>
        </div>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto p-3 sm:p-4">
        <div className="grid grid-cols-12 gap-3 sm:gap-4">
          <BentoCard className="col-span-12 bg-gradient-to-br from-[var(--color-panel-high)] to-[var(--color-panel)] p-6">
            <div className="mx-auto flex w-full max-w-4xl flex-col items-center justify-between gap-6 sm:flex-row">
              <div className="flex flex-col items-center text-center">
                <div className="mb-2 flex size-20 items-center justify-center rounded-full border-2 border-[var(--color-brand)] bg-[var(--color-panel-2)]">
                  <Shield className="size-9 text-[var(--color-brand)]" aria-hidden />
                </div>
                <h2 className="text-lg font-bold uppercase tracking-widest text-[var(--color-brand)]">
                  {overview.homeTeam.name}
                </h2>
                <span className="text-[10px] text-[var(--color-muted)]">
                  {overview.homeTeam.recordLabel}
                </span>
              </div>

              <div className="flex flex-col items-center">
                <div className="text-5xl font-bold tracking-tighter text-[var(--color-brand)] sm:text-6xl">
                  {overview.homeGoals} - {overview.awayGoals}
                </div>
                <span className="mt-2 rounded border border-[var(--color-brand)]/20 bg-[var(--color-brand)]/10 px-3 py-0.5 text-[10px] font-bold uppercase text-[var(--color-brand)]">
                  Finalizado · {overview.outcomeLabel}
                </span>
              </div>

              <div className="flex flex-col items-center text-center">
                <div className="mb-2 flex size-20 items-center justify-center rounded-full border-2 border-[var(--color-edge)] bg-[var(--color-panel-2)]">
                  <Shield className="size-9 text-[var(--color-muted)]" aria-hidden />
                </div>
                <h2 className="text-lg font-bold uppercase tracking-widest">{overview.awayTeam.name}</h2>
                <span className="text-[10px] text-[var(--color-muted)]">
                  {overview.awayTeam.recordLabel}
                </span>
              </div>
            </div>
          </BentoCard>

          <div className="col-span-12 md:col-span-3">
            <SquadRatingsPanel
              title={`Notas: ${overview.homeTeam.name}`}
              rows={overview.homeRatings}
              benchCount={overview.homeTeam.isCoachClub ? overview.homeBenchCount : 0}
              accent={overview.homeTeam.isCoachClub ? 'brand' : 'muted'}
            />
          </div>

          <div className="col-span-12 space-y-3 md:col-span-6 md:space-y-4">
            {overview.manOfTheMatch && (
              <BentoCard className="relative h-56 overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-[var(--color-brand)]/20 via-[var(--color-panel-high)] to-[var(--color-panel-2)]" />
                <div className="absolute inset-0 bg-gradient-to-t from-[var(--color-panel-2)] via-transparent to-transparent" />
                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5">
                  <div className="min-w-0">
                    <span className="mb-2 inline-block rounded-full bg-[var(--color-brand)] px-3 py-0.5 text-[10px] font-bold uppercase text-[var(--color-on-brand,#472a00)]">
                      Man of the match
                    </span>
                    <h3 className="truncate text-2xl font-black uppercase tracking-tight">
                      {overview.manOfTheMatch.name}
                    </h3>
                    <p className="mt-1 text-sm text-[var(--color-brand)]">
                      {overview.manOfTheMatch.statsLine}
                    </p>
                    <p className="mt-2 text-[11px] text-[var(--color-muted)]">
                      {overview.boardLine} · {overview.reputationLine}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <div className="text-5xl font-bold leading-none text-[var(--color-brand)]">
                      {formatPostMatchRating(overview.manOfTheMatch.rating)}
                    </div>
                    <span className="text-[10px] font-semibold uppercase text-[var(--color-muted)]">
                      Rating final
                    </span>
                  </div>
                </div>
              </BentoCard>
            )}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <BentoCard className="p-4">
                <h4 className="mb-3 text-[10px] font-semibold uppercase text-[var(--color-muted)]">
                  Controle de jogo
                </h4>
                <div className="space-y-4">
                  <div>
                    <div className="mb-1 flex justify-between text-xs font-bold">
                      <span>Posse de bola</span>
                      <span className="text-[var(--color-brand)]">
                        {overview.possessionHome}% - {overview.possessionAway}%
                      </span>
                    </div>
                    <div className="flex h-2 overflow-hidden rounded-full bg-[var(--color-panel-2)]">
                      <div
                        className="h-full bg-gradient-to-r from-[var(--color-warn,#ea580c)] to-[var(--color-brand)]"
                        style={{ width: `${overview.possessionHome}%` }}
                      />
                      <div
                        className="h-full bg-[var(--color-edge)]"
                        style={{ width: `${overview.possessionAway}%` }}
                      />
                    </div>
                  </div>
                  <div>
                    <div className="mb-1 flex justify-between text-xs font-bold">
                      <span>Finalizações</span>
                      <span className="text-[var(--color-brand)]">
                        {overview.shotsHome} - {overview.shotsAway}
                      </span>
                    </div>
                    <div className="flex h-2 overflow-hidden rounded-full bg-[var(--color-panel-2)]">
                      <div
                        className="h-full bg-gradient-to-r from-[var(--color-warn,#ea580c)] to-[var(--color-brand)]"
                        style={{
                          width: `${Math.round((overview.shotsHome / Math.max(1, overview.shotsHome + overview.shotsAway)) * 100)}%`,
                        }}
                      />
                      <div className="h-full flex-1 bg-[var(--color-edge)]" />
                    </div>
                  </div>
                </div>
              </BentoCard>

              <BentoCard className="p-4">
                <h4 className="mb-3 text-[10px] font-semibold uppercase text-[var(--color-muted)]">
                  Estatísticas disciplinares
                </h4>
                <div className="grid grid-cols-2 gap-2">
                  <div className="rounded bg-[var(--color-panel-2)] p-2 text-center">
                    <span className="text-lg font-bold text-[var(--color-brand)]">
                      {overview.disciplinary.fouls}
                    </span>
                    <p className="text-[10px] text-[var(--color-muted)]">Faltas</p>
                  </div>
                  <div className="rounded bg-[var(--color-panel-2)] p-2 text-center">
                    <span className="text-lg font-bold text-[var(--color-brand)]">
                      {overview.disciplinary.corners}
                    </span>
                    <p className="text-[10px] text-[var(--color-muted)]">Escanteios</p>
                  </div>
                  <div className="rounded bg-[var(--color-panel-2)] p-2 text-center">
                    <span className="text-lg font-bold text-yellow-500">
                      {overview.disciplinary.yellowCards}
                    </span>
                    <p className="text-[10px] text-[var(--color-muted)]">Amarelos</p>
                  </div>
                  <div className="rounded bg-[var(--color-panel-2)] p-2 text-center">
                    <span className="text-lg font-bold text-red-500">
                      {overview.disciplinary.redCards}
                    </span>
                    <p className="text-[10px] text-[var(--color-muted)]">Vermelhos</p>
                  </div>
                </div>
              </BentoCard>
            </div>
          </div>

          <div className="col-span-12 md:col-span-3">
            <SquadRatingsPanel
              title={`Notas: ${overview.awayTeam.name}`}
              rows={overview.awayRatings}
              benchCount={overview.awayTeam.isCoachClub ? overview.awayBenchCount : 0}
              accent={overview.awayTeam.isCoachClub ? 'brand' : 'muted'}
            />
          </div>

          <BentoCard className="col-span-12 flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled
                title="Em breve"
                className="inline-flex items-center gap-2 rounded-lg border border-[var(--color-edge)] bg-[var(--color-panel-high)] px-4 py-2 text-[10px] font-bold uppercase opacity-60"
              >
                <Mic className="size-4" aria-hidden />
                Entrevista coletiva
              </button>
              <button
                type="button"
                disabled
                title="Em breve"
                className="inline-flex items-center gap-2 rounded-lg border border-[var(--color-edge)] bg-[var(--color-panel-high)] px-4 py-2 text-[10px] font-bold uppercase opacity-60"
              >
                <MessageCircle className="size-4" aria-hidden />
                Falar com jogadores
              </button>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-6">
              <div className="hidden text-right md:block">
                <span className="block text-[10px] font-semibold uppercase text-[var(--color-muted)]">
                  Próximo compromisso
                </span>
                <span className="text-xs font-bold text-[var(--color-brand)]">
                  {overview.nextCommitmentLabel}
                </span>
              </div>
              <button
                type="button"
                onClick={() => completeMatchFlow()}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[var(--color-brand)] px-6 py-3 text-sm font-black uppercase tracking-widest text-[var(--color-on-brand,#472a00)] shadow-lg shadow-[var(--color-brand)]/20 transition hover:opacity-90 active:scale-95"
              >
                Avançar
                <ChevronRight className="size-5" aria-hidden />
              </button>
            </div>
          </BentoCard>
        </div>
      </div>
    </MatchScreenShell>
  )
}
