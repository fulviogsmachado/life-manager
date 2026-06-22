import { useMemo, useState } from 'react'
import {
  ArrowRight,
  Landmark,
  Smile,
  Target,
  TrendingUp,
} from 'lucide-react'
import {
  deriveBoardOverview,
  formatBoardMeetingDate,
  formatCompactMoney,
  formatTenureDays,
  formatTrendPercent,
  getBoardObjectiveStatusClasses,
  getBoardObjectiveStatusLabel,
  getBoardStatusToneClasses,
} from '../../logic/boardDisplay'
import { formatMoney } from '../../logic/progression'
import { useGameStore } from '../../stores/gameStore'
import type { BoardObjectiveHorizon, BoardObjectiveStatus } from '../../types/boardTab.types'
import { MoraleBadge, SquadPanel } from './SquadWidgets'

const HORIZON_LABELS: Record<BoardObjectiveHorizon, string> = {
  short: 'Curto prazo',
  medium: 'Médio prazo',
  long: 'Longo prazo',
}

const BUDGET_BAR_CLASSES = {
  brand: 'bg-[var(--color-brand)] shadow-[0_0_8px_rgba(245,158,11,0.35)]',
  warn: 'bg-[var(--color-warn)]',
  secondary: 'bg-[var(--color-secondary)]',
} as const

function ObjectiveBadge({ status }: { status: BoardObjectiveStatus }) {
  return (
    <span
      className={`rounded px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide ${getBoardObjectiveStatusClasses(status)}`}
    >
      {getBoardObjectiveStatusLabel(status)}
    </span>
  )
}

function ConfidenceBars({ filled }: { filled: number }) {
  return (
    <div className="mt-1 flex gap-1">
      {Array.from({ length: 4 }, (_, index) => (
        <div
          key={index}
          className={`h-1 w-4 rounded-sm ${
            index < filled ? 'bg-[var(--color-brand)]' : 'bg-[var(--color-edge)]/40'
          }`}
        />
      ))}
    </div>
  )
}

function ClubCrest({ name }: { name: string }) {
  const initial = name.trim().charAt(0).toUpperCase()

  return (
    <div className="flex size-16 shrink-0 items-center justify-center rounded border border-[var(--color-edge)]/40 bg-[var(--color-panel-high)]">
      <span className="text-2xl font-bold text-[var(--color-brand)]">{initial}</span>
    </div>
  )
}

export function SquadBoardView() {
  const coach = useGameStore((state) => state.coach)
  const currentClub = useGameStore((state) => state.currentClub)
  const squad = useGameStore((state) => state.squad)
  const currentDay = useGameStore((state) => state.currentDay)
  const boardConfidence = useGameStore((state) => state.boardConfidence)
  const clubAcademy = useGameStore((state) => state.clubAcademy)
  const clubInfrastructure = useGameStore((state) => state.clubInfrastructure)

  const [financePeriod, setFinancePeriod] = useState<'month' | 'season'>('month')

  const overview = useMemo(() => {
    if (!coach || !currentClub) return null

    return deriveBoardOverview({
      coach,
      club: currentClub,
      squad,
      currentDay,
      boardConfidence,
      academy: clubAcademy,
      infrastructure: clubInfrastructure,
      financePeriod,
    })
  }, [
    coach,
    currentClub,
    squad,
    currentDay,
    boardConfidence,
    clubAcademy,
    clubInfrastructure,
    financePeriod,
  ])

  if (!coach || !currentClub || !overview) return null

  const shortObjectives = overview.objectives.filter((objective) => objective.horizon === 'short')
  const mediumObjectives = overview.objectives.filter((objective) => objective.horizon === 'medium')
  const longObjective = overview.objectives.find((objective) => objective.horizon === 'long')

  const maxCashFlow = Math.max(...overview.finances.cashFlowMonths.map((month) => month.value), 1)

  return (
    <div className="space-y-4">
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-[var(--color-brand)]/20 bg-[var(--color-panel-2)] p-4 shadow-[0_0_15px_rgba(245,158,11,0.08)]">
        <div className="flex items-center gap-4">
          <ClubCrest name={currentClub.name} />
          <div>
            <h2 className="text-xl font-bold text-[var(--color-brand)]">Conselho da diretoria</h2>
            <p className="mt-1 font-sans text-sm text-[var(--color-muted)]">
              Status geral:{' '}
              <span className={`font-bold ${getBoardStatusToneClasses(overview.overallStatusTone)}`}>
                {overview.overallStatus}
              </span>
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-6 text-right">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wide text-[var(--color-muted)]">
              Próxima reunião
            </p>
            <p className="text-xs font-bold uppercase text-[var(--color-ink)]">
              {formatBoardMeetingDate(overview.nextMeetingDay)}
            </p>
          </div>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wide text-[var(--color-muted)]">
              Mandato
            </p>
            <p className="text-xs font-bold uppercase text-[var(--color-ink)]">
              {formatTenureDays(overview.tenureDays)}
            </p>
          </div>
        </div>
      </section>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <div className="space-y-4">
          <SquadPanel
            title="Objetivos da diretoria"
            action={<Target className="size-4 text-[var(--color-muted)]" aria-hidden />}
          >
            <div className="space-y-4 p-3 font-sans">
              {(['short', 'medium'] as const).map((horizon) => {
                const items = horizon === 'short' ? shortObjectives : mediumObjectives

                return (
                  <div key={horizon}>
                    <p className="mb-2 text-[10px] font-semibold uppercase tracking-wide text-[var(--color-muted)]">
                      {HORIZON_LABELS[horizon]}
                    </p>
                    <div className="space-y-2">
                      {items.map((objective) => (
                        <div
                          key={objective.id}
                          className="flex items-center justify-between gap-2 border-l-2 border-[var(--color-brand)] bg-[var(--color-panel-high)]/40 px-2 py-2"
                        >
                          <span className="text-sm text-[var(--color-ink)]">{objective.label}</span>
                          <ObjectiveBadge status={objective.status} />
                        </div>
                      ))}
                    </div>
                  </div>
                )
              })}

              {longObjective && (
                <div>
                  <p className="mb-2 text-[10px] font-semibold uppercase tracking-wide text-[var(--color-muted)]">
                    {HORIZON_LABELS.long}
                  </p>
                  <div className="border-l-2 border-[var(--color-warn)] bg-[var(--color-panel-high)]/40 px-2 py-2">
                    <div className="mb-1 flex items-center justify-between gap-2">
                      <span className="text-sm text-[var(--color-ink)]">{longObjective.label}</span>
                      <span className="text-[10px] font-bold text-[var(--color-muted)]">
                        {longObjective.progressPercent ?? 0}%
                      </span>
                    </div>
                    <div className="progress-track h-1">
                      <div
                        className="progress-fill h-full bg-gradient-to-r from-[var(--color-secondary)] to-[var(--color-brand)]"
                        style={{ width: `${longObjective.progressPercent ?? 0}%` }}
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </SquadPanel>

          <SquadPanel title="Visão estratégica">
            <div className="space-y-3 p-3 font-sans">
              <p className="text-sm italic leading-relaxed text-[var(--color-muted)]">
                &ldquo;{overview.strategicMessage}&rdquo;
              </p>
              <button
                type="button"
                title="Disponível em versão futura"
                className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wide text-[var(--color-brand)] opacity-70"
              >
                Ver feedback detalhado
                <ArrowRight className="size-3.5" aria-hidden />
              </button>
            </div>
          </SquadPanel>
        </div>

        <div className="space-y-4">
          <SquadPanel
            title="Finanças e orçamentos"
            action={
              <div className="flex gap-1">
                <button
                  type="button"
                  onClick={() => setFinancePeriod('month')}
                  className={`rounded px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide transition ${
                    financePeriod === 'month'
                      ? 'bg-[var(--color-brand)] text-[var(--color-on-brand,#1a1200)]'
                      : 'bg-[var(--color-panel-high)] text-[var(--color-muted)] hover:text-[var(--color-ink)]'
                  }`}
                >
                  Este mês
                </button>
                <button
                  type="button"
                  onClick={() => setFinancePeriod('season')}
                  className={`rounded px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide transition ${
                    financePeriod === 'season'
                      ? 'bg-[var(--color-brand)] text-[var(--color-on-brand,#1a1200)]'
                      : 'bg-[var(--color-panel-high)] text-[var(--color-muted)] hover:text-[var(--color-ink)]'
                  }`}
                >
                  Temporada
                </button>
              </div>
            }
          >
            <div className="space-y-5 p-4 font-sans">
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded border border-[var(--color-edge)]/40 bg-[var(--color-panel)]/80 px-3 py-3 text-center">
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-[var(--color-muted)]">
                    Saldo total
                  </p>
                  <p className="mt-1 text-xl font-bold text-[var(--color-ink)]">
                    {formatCompactMoney(overview.finances.totalBalance)}
                  </p>
                  <p className="mt-1 flex items-center justify-center gap-1 text-[10px] font-bold text-[var(--color-brand)]">
                    <TrendingUp className="size-3" aria-hidden />
                    {formatTrendPercent(overview.finances.balanceTrendPercent)}
                  </p>
                </div>
                <div className="rounded border border-[var(--color-edge)]/40 bg-[var(--color-panel)]/80 px-3 py-3 text-center">
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-[var(--color-muted)]">
                    Orçamento de transferências
                  </p>
                  <p className="mt-1 text-xl font-bold text-[var(--color-brand)]">
                    {formatCompactMoney(overview.finances.transferBudgetRemaining)}
                  </p>
                  <p className="mt-1 text-[10px] text-[var(--color-muted)]">Restante</p>
                </div>
                <div className="rounded border border-[var(--color-edge)]/40 bg-[var(--color-panel)]/80 px-3 py-3 text-center">
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-[var(--color-muted)]">
                    Teto salarial
                  </p>
                  <p className="mt-1 text-xl font-bold text-[var(--color-ink)]">
                    {formatCompactMoney(overview.finances.wageBudgetWeekly)}
                  </p>
                  <p className="mt-1 text-[10px] text-[var(--color-muted)]">por semana</p>
                </div>
              </div>

              <div className="grid gap-5 lg:grid-cols-2">
                <div>
                  <h3 className="mb-3 text-[10px] font-bold uppercase tracking-wide text-[var(--color-muted)]">
                    Utilização do orçamento
                  </h3>
                  <div className="space-y-4">
                    {overview.finances.budgetLines.map((line) => (
                      <div key={line.label}>
                        <div className="mb-1 flex justify-between gap-2 text-[10px] font-semibold uppercase tracking-wide text-[var(--color-muted)]">
                          <span>{line.label}</span>
                          <span>
                            {formatCompactMoney(line.used)} / {formatCompactMoney(line.limit)}
                          </span>
                        </div>
                        <div className="progress-track h-2">
                          <div
                            className={`h-full rounded-full ${BUDGET_BAR_CLASSES[line.tone]}`}
                            style={{ width: `${line.percent}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-lg border border-[var(--color-edge)]/40 bg-[var(--color-panel)]/50 p-3">
                  <h3 className="mb-3 text-center text-[10px] font-bold uppercase tracking-wide text-[var(--color-muted)]">
                    Tendência de fluxo de caixa
                  </h3>
                  <div className="flex h-32 items-end justify-between gap-1 px-1">
                    {overview.finances.cashFlowMonths.map((month) => (
                      <div key={month.label} className="group relative flex-1">
                        <div
                          className={`w-full transition-colors ${
                            month.isCurrent
                              ? 'bg-[var(--color-brand)]'
                              : 'bg-[var(--color-brand)]/20 group-hover:bg-[var(--color-brand)]/50'
                          }`}
                          style={{ height: `${Math.max(12, (month.value / maxCashFlow) * 100)}%` }}
                        />
                        <span
                          className={`absolute -top-5 left-0 right-0 text-center text-[9px] font-bold ${
                            month.isCurrent
                              ? 'text-[var(--color-brand)]'
                              : 'text-[var(--color-muted)] opacity-0 group-hover:opacity-100'
                          }`}
                        >
                          {month.label}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-4 flex justify-around text-[10px] font-bold uppercase text-[var(--color-muted)]">
                    <span>Receita: {formatCompactMoney(overview.finances.revenue)}</span>
                    <span>Custos: {formatCompactMoney(overview.finances.costs)}</span>
                  </div>
                </div>
              </div>
            </div>
          </SquadPanel>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-lg border border-[var(--color-edge)] border-r-4 border-r-[var(--color-brand)] bg-[var(--color-panel-2)] p-4">
              <div className="mb-4 flex items-start justify-between gap-3">
                <h3 className="text-[10px] font-bold uppercase tracking-wide text-[var(--color-muted)]">
                  Confiança da diretoria
                </h3>
                <span className="text-xl font-bold text-[var(--color-brand)]">
                  {overview.boardConfidence}%
                </span>
              </div>
              <div className="grid grid-cols-2 gap-4 font-sans">
                <div className="space-y-3">
                  <div>
                    <p className="text-[10px] uppercase text-[var(--color-muted)]">Resultados</p>
                    <ConfidenceBars filled={overview.confidenceBreakdown.matchResults} />
                  </div>
                  <div>
                    <p className="text-[10px] uppercase text-[var(--color-muted)]">
                      Controle financeiro
                    </p>
                    <ConfidenceBars filled={overview.confidenceBreakdown.financialControl} />
                  </div>
                </div>
                <div className="space-y-3">
                  <div>
                    <p className="text-[10px] uppercase text-[var(--color-muted)]">
                      Controle do elenco
                    </p>
                    <ConfidenceBars filled={overview.confidenceBreakdown.squadControl} />
                  </div>
                  <div>
                    <p className="text-[10px] uppercase text-[var(--color-muted)]">Transferências</p>
                    <ConfidenceBars filled={overview.confidenceBreakdown.transfers} />
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-lg border border-[var(--color-edge)] bg-[var(--color-panel-2)] p-4">
              <div className="mb-4 flex items-start justify-between gap-3">
                <h3 className="text-[10px] font-bold uppercase tracking-wide text-[var(--color-muted)]">
                  Moral do elenco
                </h3>
                <div className="flex items-center gap-1 text-[var(--color-warn)]">
                  <Smile className="size-5 fill-current" aria-hidden />
                  <span className="text-xl font-bold">
                    <MoraleBadge label={overview.squadMoraleLabel} tone={overview.squadMoraleTone} />
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex -space-x-2">
                  {squad.slice(0, 3).map((player) => (
                    <div
                      key={player.id}
                      className="flex size-8 items-center justify-center rounded-full border border-[var(--color-brand)] bg-[var(--color-panel-high)] text-[10px] font-bold text-[var(--color-muted)]"
                    >
                      {player.name.trim().charAt(0).toUpperCase()}
                    </div>
                  ))}
                </div>
                <p className="text-[10px] text-[var(--color-muted)]">
                  {overview.squadMoraleInfluencerMessage}
                </p>
              </div>
              <div className="mt-4 flex gap-1">
                {Array.from({ length: 4 }, (_, index) => {
                  const filled =
                    overview.squadMoraleTone === 'good'
                      ? 3
                      : overview.squadMoraleTone === 'warn'
                        ? 2
                        : 1

                  return (
                    <div
                      key={index}
                      className={`h-1 flex-1 rounded-sm ${
                        index < filled ? 'bg-[var(--color-brand)]' : 'bg-[var(--color-edge)]/50'
                      }`}
                    />
                  )
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      <footer className="flex flex-wrap items-center justify-between gap-3 rounded border border-[var(--color-edge)]/40 bg-[var(--color-panel)]/80 px-3 py-2 text-[10px] font-bold uppercase tracking-wide text-[var(--color-muted)]">
        <div className="flex flex-wrap gap-4">
          <span>
            Solicitações ativas:{' '}
            <span className="text-[var(--color-brand)]">{overview.activeRequests}</span>
          </span>
          <span>
            Mercado de transferências:{' '}
            <span className="text-[var(--color-warn)]">
              {overview.transferMarketOpen ? 'Aberto' : 'Fechado'}
            </span>
          </span>
          <span>
            Patrocínios:{' '}
            <span className="text-[var(--color-ink)]">
              {overview.sponsorshipsVerified ? 'Verificados' : 'Pendentes'}
            </span>
          </span>
        </div>
        <div className="flex flex-wrap gap-3">
          <span className="inline-flex items-center gap-1">
            <Landmark className="size-3.5 text-[var(--color-brand)]" aria-hidden />
            {currentClub.name}
          </span>
          <span>
            Caixa: <span className="text-[var(--color-brand)]">{formatMoney(currentClub.budget)}</span>
          </span>
        </div>
      </footer>
    </div>
  )
}
