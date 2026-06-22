import { useMemo, type ReactNode } from 'react'
import {
  ClipboardList,
  Filter,
  History,
  MoreVertical,
  Search,
  Stethoscope,
} from 'lucide-react'
import {
  deriveMarketStatusOverview,
  formatBudgetLine,
  formatStatusMoney,
  getPlayerNegotiationStageLabel,
  getStaffNegotiationStatusLabel,
} from '../../logic/marketStatusDisplay'
import { useGameStore } from '../../stores/gameStore'
import type {
  PlayerNegotiationDisplay,
  StaffNegotiationDisplay,
  StaffNegotiationStatus,
} from '../../types/market.types'
import { PlayerAvatar } from './MarketWidgets'

function StatusBadge({ count, label }: { count: number; label: string }) {
  return (
    <span className="rounded border border-[var(--color-brand)]/20 bg-[var(--color-brand)]/10 px-2 py-0.5 text-[10px] font-bold uppercase text-[var(--color-brand)]">
      {count} {label}
    </span>
  )
}

function GlassRow({ children, dimmed }: { children: ReactNode; dimmed?: boolean }) {
  return (
    <div
      className={`rounded border border-[var(--color-edge)]/50 bg-[var(--color-panel)]/70 p-2 transition hover:border-[var(--color-brand)]/30 hover:shadow-[0_0_15px_rgba(245,158,11,0.15)] ${
        dimmed ? 'opacity-80' : ''
      }`}
    >
      {children}
    </div>
  )
}

function PlayerNegotiationRow({ negotiation }: { negotiation: PlayerNegotiationDisplay }) {
  const isCompleted = negotiation.stage === 'completed'
  const stageLabel = getPlayerNegotiationStageLabel(negotiation.stage)

  return (
    <GlassRow dimmed={isCompleted}>
      <div className="flex items-center gap-3">
        <PlayerAvatar name={negotiation.playerName} />

        <div className="grid min-w-0 flex-1 grid-cols-1 items-center gap-3 sm:grid-cols-5">
          <div className="sm:col-span-2">
            <h4 className="truncate text-base font-semibold text-[var(--color-ink)]">
              {negotiation.playerName}
            </h4>
            <p className="text-[10px] font-semibold uppercase text-[var(--color-muted)]">
              {negotiation.age} anos | {negotiation.clubName.toUpperCase()}
            </p>
          </div>

          <div className="text-left sm:text-right">
            <p className="text-[10px] font-semibold uppercase text-[var(--color-muted)]">Oferta</p>
            <p className="text-base font-semibold text-[var(--color-brand)]">
              {formatStatusMoney(negotiation.offerValue)}
            </p>
          </div>

          <div className="flex flex-col gap-1 sm:col-span-2 sm:pl-3">
            <div className="flex items-end justify-between">
              <span
                className={`text-[10px] font-bold uppercase ${
                  isCompleted ? 'text-[var(--color-good,#22c55e)]' : 'text-[var(--color-brand)]'
                }`}
              >
                {stageLabel}
              </span>
              <span className="text-[10px] text-[var(--color-muted)]">
                {negotiation.progressPercent}%
              </span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-[var(--color-bg,#060e20)]">
              <div
                className={`h-full rounded-full ${
                  isCompleted
                    ? 'bg-[var(--color-good,#22c55e)]'
                    : 'bg-gradient-to-r from-[var(--color-warn,#ea580c)] to-[var(--color-brand)] shadow-[0_0_10px_rgba(245,158,11,0.4)]'
                }`}
                style={{ width: `${negotiation.progressPercent}%` }}
              />
            </div>
          </div>
        </div>

        <button
          type="button"
          title="Ações em breve"
          className="shrink-0 rounded p-2 text-[var(--color-muted)] transition hover:text-[var(--color-brand)]"
        >
          <MoreVertical className="size-4" aria-hidden />
        </button>
      </div>
    </GlassRow>
  )
}

function StaffDepartmentIcon({
  department,
}: {
  department: StaffNegotiationDisplay['department']
}) {
  const iconClass = 'size-5 text-[var(--color-brand)]'

  if (department === 'scouting') return <Search className={iconClass} aria-hidden />
  if (department === 'medical') return <Stethoscope className={iconClass} aria-hidden />
  return <ClipboardList className={iconClass} aria-hidden />
}

function StaffStatusBadge({ status }: { status: StaffNegotiationStatus }) {
  const styles: Record<StaffNegotiationStatus, string> = {
    negotiating:
      'border-[var(--color-brand)]/20 bg-[var(--color-brand)]/10 text-[var(--color-brand)]',
    accepted:
      'border-[var(--color-good,#22c55e)]/20 bg-[var(--color-good,#22c55e)]/10 text-[var(--color-good,#22c55e)]',
    rejected:
      'border-[var(--color-bad,#f87171)]/20 bg-[var(--color-bad,#f87171)]/10 text-[var(--color-bad,#f87171)]',
  }

  return (
    <span
      className={`mb-1 rounded px-2 py-0.5 text-[10px] font-bold uppercase ${styles[status]}`}
    >
      {getStaffNegotiationStatusLabel(status)}
    </span>
  )
}

function StaffNegotiationRow({ negotiation }: { negotiation: StaffNegotiationDisplay }) {
  const detailClass =
    negotiation.status === 'rejected'
      ? 'text-[var(--color-bad,#f87171)]'
      : 'text-[var(--color-ink)]'

  return (
    <GlassRow>
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded border border-[var(--color-edge)] bg-[var(--color-panel-high)]">
            <StaffDepartmentIcon department={negotiation.department} />
          </div>
          <div className="min-w-0">
            <h4 className="truncate text-base font-bold text-[var(--color-ink)]">
              {negotiation.name}
            </h4>
            <p className="text-[10px] font-semibold uppercase text-[var(--color-muted)]">
              {negotiation.roleLabel}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 flex-col items-end text-right">
          <StaffStatusBadge status={negotiation.status} />
          <p className={`text-xs font-bold uppercase tracking-wide ${detailClass}`}>
            {negotiation.detail}
          </p>
        </div>
      </div>
    </GlassRow>
  )
}

function BudgetProgressBar({
  label,
  used,
  limit,
  percent,
  tone,
}: {
  label: string
  used: number
  limit: number
  percent: number
  tone: 'brand' | 'warn'
}) {
  const fillClass =
    tone === 'warn'
      ? 'bg-[var(--color-warn,#fbbf24)]'
      : 'bg-[var(--color-brand)]'

  return (
    <div>
      <div className="mb-1 flex justify-between gap-2">
        <span className="text-[10px] font-semibold uppercase text-[var(--color-muted)]">
          {label}
        </span>
        <span className="text-[10px] font-semibold text-[var(--color-ink)]">
          {formatBudgetLine(used, limit)}
        </span>
      </div>
      <div className="h-1 overflow-hidden rounded-full bg-[var(--color-bg,#060e20)]">
        <div className={`h-full rounded-full ${fillClass}`} style={{ width: `${percent}%` }} />
      </div>
    </div>
  )
}

export function MarketStatusView() {
  const currentClub = useGameStore((state) => state.currentClub)
  const squad = useGameStore((state) => state.squad)
  const currentDay = useGameStore((state) => state.currentDay)
  const marketShortlist = useGameStore((state) => state.marketShortlist)
  const hiredMarketStaffIds = useGameStore((state) => state.hiredMarketStaffIds)
  const hiredMarketScoutIds = useGameStore((state) => state.hiredMarketScoutIds)
  const scoutSearchMission = useGameStore((state) => state.scoutSearchMission)
  const setMarketActiveTab = useGameStore((state) => state.setMarketActiveTab)

  const overview = useMemo(() => {
    if (!currentClub) return null

    return deriveMarketStatusOverview({
      club: currentClub,
      squad,
      currentDay,
      marketShortlist,
      hiredMarketStaffIds,
      hiredMarketScoutIds,
      scoutSearchMission,
    })
  }, [
    currentClub,
    squad,
    currentDay,
    marketShortlist,
    hiredMarketStaffIds,
    hiredMarketScoutIds,
    scoutSearchMission,
  ])

  if (!overview) return null

  const { playerNegotiations, staffNegotiations, budget, summary } = overview

  return (
    <div className="flex flex-col gap-4">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="type-page-title uppercase tracking-wider text-[var(--color-brand)]">
            Negociações em curso
          </h2>
          <p className="mt-1 font-sans text-sm text-[var(--color-muted)]">
            Status atualizado de todas as movimentações no mercado.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            title="Disponível em versão futura"
            className="flex items-center gap-2 rounded border border-[var(--color-edge)]/50 bg-[var(--color-panel)]/70 px-4 py-2 transition hover:border-[var(--color-brand)]/30"
          >
            <Filter className="size-4 text-[var(--color-brand)]" aria-hidden />
            <span className="text-[10px] font-bold uppercase tracking-wide">Filtrar</span>
          </button>
          <button
            type="button"
            title="Disponível em versão futura"
            className="flex items-center gap-2 rounded border border-[var(--color-edge)]/50 bg-[var(--color-panel)]/70 px-4 py-2 transition hover:border-[var(--color-brand)]/30"
          >
            <History className="size-4 text-[var(--color-brand)]" aria-hidden />
            <span className="text-[10px] font-bold uppercase tracking-wide">Histórico</span>
          </button>
        </div>
      </header>

      <div className="grid gap-4 lg:grid-cols-12">
        <section className="flex flex-col lg:col-span-7">
          <div className="overflow-hidden rounded-lg border border-[var(--color-edge)] bg-[var(--color-panel-2)]">
            <header className="flex items-center justify-between border-b border-[var(--color-edge)] bg-[var(--color-panel-high)] px-4 py-3">
              <h3 className="type-panel-title tracking-widest text-[var(--color-brand)]">
                Status de negociação de jogadores
              </h3>
              <StatusBadge count={summary.activePlayerNegotiations} label="ativos" />
            </header>

            <div className="max-h-[calc(100vh-22rem)] space-y-1 overflow-y-auto p-1">
              {playerNegotiations.length > 0 ? (
                playerNegotiations.map((negotiation) => (
                  <PlayerNegotiationRow key={negotiation.id} negotiation={negotiation} />
                ))
              ) : (
                <p className="px-4 py-10 text-center font-sans text-sm text-[var(--color-muted)]">
                  Nenhuma negociação de jogador em andamento.
                </p>
              )}
            </div>
          </div>
        </section>

        <section className="flex flex-col gap-4 lg:col-span-5">
          <div className="overflow-hidden rounded-lg border border-[var(--color-edge)] bg-[var(--color-panel-2)]">
            <header className="flex items-center justify-between border-b border-[var(--color-edge)] bg-[var(--color-panel-high)] px-4 py-3">
              <h3 className="type-panel-title tracking-widest text-[var(--color-brand)]">
                Status de negociação de comissão técnica
              </h3>
              <StatusBadge count={summary.activeStaffNegotiations} label="ativos" />
            </header>

            <div className="space-y-1 p-1">
              {staffNegotiations.length > 0 ? (
                staffNegotiations.map((negotiation) => (
                  <StaffNegotiationRow key={negotiation.id} negotiation={negotiation} />
                ))
              ) : (
                <p className="px-4 py-8 text-center font-sans text-sm text-[var(--color-muted)]">
                  Nenhuma negociação de comissão em andamento.
                </p>
              )}
            </div>
          </div>

          <div className="rounded-lg border border-[var(--color-edge)] bg-[var(--color-panel-2)] p-4">
            <h3 className="type-panel-title mb-4 text-[var(--color-brand)]">
              Orçamento restante
            </h3>
            <div className="space-y-4">
              <BudgetProgressBar
                label="Transferências"
                used={budget.transferUsed}
                limit={budget.transferLimit}
                percent={budget.transferPercent}
                tone="brand"
              />
              <BudgetProgressBar
                label="Folha salarial"
                used={budget.wageUsed}
                limit={budget.wageLimit}
                percent={budget.wagePercent}
                tone="warn"
              />
            </div>
          </div>
        </section>
      </div>

      <footer className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-[var(--color-edge)] bg-[var(--color-panel)] px-4 py-4 lg:px-6">
        <div className="flex flex-wrap gap-6 lg:gap-10">
          <div>
            <p className="text-[10px] font-semibold uppercase text-[var(--color-muted)]">
              Jogadores visados
            </p>
            <p className="text-lg font-bold text-[var(--color-brand)]">
              {String(summary.targetedPlayers).padStart(2, '0')}
            </p>
          </div>
          <div>
            <p className="text-[10px] font-semibold uppercase text-[var(--color-muted)]">
              Negociações concluídas
            </p>
            <p className="text-lg font-bold text-[var(--color-brand)]">
              {String(summary.completedNegotiations).padStart(2, '0')}
            </p>
          </div>
          <div>
            <p className="text-[10px] font-semibold uppercase text-[var(--color-muted)]">
              Prazo da janela
            </p>
            <p className="text-lg font-bold uppercase text-[var(--color-brand)]">
              {summary.windowDaysRemaining} dias
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => setMarketActiveTab('olheiros')}
            className="rounded border border-[var(--color-edge)] bg-[var(--color-panel-high)] px-6 py-2 text-[10px] font-bold uppercase tracking-wide text-[var(--color-ink)] transition hover:bg-[var(--color-panel)]"
          >
            Gerenciar olheiros
          </button>
          <button
            type="button"
            onClick={() => setMarketActiveTab('jogadores')}
            className="rounded bg-[var(--color-brand)] px-6 py-2 text-[10px] font-bold uppercase tracking-wide text-[var(--color-on-brand,#1a1200)] transition hover:bg-[var(--color-brand)]/90 active:scale-95"
          >
            Abrir central de ofertas
          </button>
        </div>
      </footer>
    </div>
  )
}
