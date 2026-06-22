import { useMemo, useState, type ReactNode } from 'react'
import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  ClipboardList,
  Dumbbell,
  FileText,
  Landmark,
  School,
  TrendingUp,
  Trophy,
  Users,
} from 'lucide-react'
import { SIDE_JOBS } from '../../data/sideJobs'
import {
  deriveCareerProposalsOverview,
  formatProposalSalaryCompact,
} from '../../logic/careerProposalsDisplay'
import { formatMoney } from '../../logic/progression'
import { useGameStore } from '../../stores/gameStore'
import type {
  JobOfferAssessmentBar,
  JobOfferListItem,
  JobOfferObjective,
} from '../../types/careerProposals.types'
import { Button } from '../ui/Button'

function GlassPanel({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={`rounded-xl border border-[var(--color-edge)]/50 bg-[var(--color-panel)]/70 ${className}`}
    >
      {children}
    </div>
  )
}

function ObjectiveIcon({ icon }: { icon: JobOfferObjective['icon'] }) {
  const className = 'size-5 text-[var(--color-brand)]'

  if (icon === 'trophy') return <Trophy className={className} aria-hidden />
  if (icon === 'school') return <School className={className} aria-hidden />
  return <Landmark className={className} aria-hidden />
}

function AssessmentBar({ bar }: { bar: JobOfferAssessmentBar }) {
  return (
    <div>
      <div className="mb-1 flex justify-between">
        <span className="text-[10px] font-semibold uppercase text-[var(--color-muted)]">
          {bar.label}
        </span>
        <span className="text-[10px] font-semibold text-[var(--color-brand)]">{bar.levelLabel}</span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-[var(--color-panel-high)]">
        <div
          className="h-full bg-[var(--color-brand)] shadow-[0_0_10px_rgba(245,158,11,0.35)]"
          style={{ width: `${bar.percent}%` }}
        />
      </div>
    </div>
  )
}

function ClubBadge({
  initials,
  accentClass,
  size = 'md',
}: {
  initials: string
  accentClass: string
  size?: 'md' | 'lg'
}) {
  const sizeClass = size === 'lg' ? 'size-24 text-3xl' : 'size-12 text-sm'

  return (
    <div
      className={`flex shrink-0 items-center justify-center rounded-xl border font-bold ${sizeClass} ${accentClass}`}
    >
      {initials}
    </div>
  )
}

function OfferListCard({
  offer,
  onSelect,
}: {
  offer: JobOfferListItem
  onSelect: (clubId: string) => void
}) {
  return (
    <button
      type="button"
      onClick={() => onSelect(offer.clubId)}
      className={`w-full rounded-xl border p-4 text-left transition-all hover:-translate-y-0.5 hover:border-[var(--color-brand)]/30 hover:shadow-[0_0_15px_rgba(245,158,11,0.1)] ${
        offer.isSelected
          ? 'border-l-4 border-l-[var(--color-brand)] bg-[var(--color-panel-high)]/60'
          : 'border-[var(--color-edge)]/50 bg-[var(--color-panel)]/70'
      }`}
    >
      <div className="mb-3 flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <ClubBadge initials={offer.initials} accentClass={offer.accentClass} />
          <div>
            <p className="text-lg font-semibold leading-tight text-[var(--color-ink)]">
              {offer.clubName}
            </p>
            <p className="text-xs font-bold uppercase tracking-wide text-[var(--color-muted)]">
              {offer.leagueLabel} · {offer.countryLabel}
            </p>
          </div>
        </div>
        {offer.isSelected && (
          <CheckCircle2 className="size-5 shrink-0 fill-[var(--color-brand)] text-[var(--color-brand)]" aria-hidden />
        )}
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div className="rounded-lg border border-[var(--color-edge)]/20 bg-[var(--color-panel-2)]/80 p-2">
          <p className="text-[10px] font-semibold uppercase text-[var(--color-muted)]">Salário</p>
          <p className="text-xs font-bold text-[var(--color-brand)]">{offer.salaryLabel}</p>
        </div>
        <div className="rounded-lg border border-[var(--color-edge)]/20 bg-[var(--color-panel-2)]/80 p-2">
          <p className="text-[10px] font-semibold uppercase text-[var(--color-muted)]">Orçamento</p>
          <p className="text-xs font-bold text-[var(--color-brand)]">{offer.budgetLabel}</p>
        </div>
      </div>

      {(offer.contractYearsLabel || offer.expiresLabel) && (
        <div className="mt-3 flex items-center justify-between border-t border-[var(--color-edge)]/20 pt-2 text-[10px] text-[var(--color-muted)]">
          <span>Duração: {offer.contractYearsLabel}</span>
          {offer.expiresLabel && (
            <span className="font-bold uppercase tracking-tight text-[var(--color-bad,#ef4444)]">
              {offer.expiresLabel}
            </span>
          )}
        </div>
      )}
    </button>
  )
}

export function CareerProposalsView() {
  const coach = useGameStore((state) => state.coach)
  const careerStatus = useGameStore((state) => state.careerStatus)
  const currentClub = useGameStore((state) => state.currentClub)
  const pendingOffer = useGameStore((state) => state.pendingOffer)
  const pendingActivity = useGameStore((state) => state.pendingActivity)
  const currentDay = useGameStore((state) => state.currentDay)
  const events = useGameStore((state) => state.events)
  const acceptOffer = useGameStore((state) => state.acceptOffer)
  const declineOffer = useGameStore((state) => state.declineOffer)
  const acceptSideJob = useGameStore((state) => state.acceptSideJob)

  const [selectedClubId, setSelectedClubId] = useState<string | null>(null)

  const overview = useMemo(() => {
    if (!coach) return null
    return deriveCareerProposalsOverview({
      coach,
      careerStatus,
      currentClubName: currentClub?.name ?? null,
      pendingOffer,
      currentDay,
      events,
      selectedClubId,
    })
  }, [coach, careerStatus, currentClub, pendingOffer, currentDay, events, selectedClubId])

  if (!coach || !overview) return null

  const isBusy = pendingActivity !== null
  const selectedOffer = overview.selectedOffer

  if (overview.isEmployed) {
    return (
      <div className="mx-auto max-w-2xl">
        <GlassPanel className="p-8 text-center">
          <Briefcase className="mx-auto size-10 text-[var(--color-brand)]" aria-hidden />
          <h2 className="mt-4 text-xl font-semibold text-[var(--color-ink)]">Contrato ativo</h2>
          <p className="mt-2 text-sm text-[var(--color-muted)]">
            Você está no comando do{' '}
            <span className="font-semibold text-[var(--color-ink)]">
              {overview.currentClubName ?? 'seu clube'}
            </span>
            . Novas propostas aparecem aqui se você for demitido ou encerrar o contrato.
          </p>
        </GlassPanel>
      </div>
    )
  }

  return (
    <div className="flex min-h-[640px] flex-col gap-6">
      {overview.totalOffers === 0 ? (
        <GlassPanel className="p-8 text-center">
          <ClipboardList className="mx-auto size-10 text-[var(--color-muted)]" aria-hidden />
          <h2 className="mt-4 text-xl font-semibold text-[var(--color-ink)]">Nenhuma proposta ativa</h2>
          <p className="mt-2 text-sm text-[var(--color-muted)]">
            Avance o tempo para receber convites de clubes compatíveis com sua licença e reputação.
            Enquanto isso, confira bicos disponíveis abaixo.
          </p>
        </GlassPanel>
      ) : (
        <div className="grid min-h-0 flex-1 gap-6 xl:grid-cols-12">
          <section className="flex flex-col gap-4 overflow-hidden xl:col-span-4">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-xl font-semibold uppercase tracking-tight text-[var(--color-ink)]">
                <ClipboardList className="size-5 text-[var(--color-brand)]" aria-hidden />
                Ofertas ativas
              </h2>
              <span className="rounded bg-[var(--color-panel-high)] px-2 py-1 text-[10px] font-bold uppercase text-[var(--color-brand)]">
                {overview.totalOffers} total
              </span>
            </div>

            <div className="flex flex-1 flex-col gap-3 overflow-y-auto pr-1">
              {overview.offers.map((offer) => (
                <OfferListCard
                  key={offer.clubId}
                  offer={offer}
                  onSelect={setSelectedClubId}
                />
              ))}
            </div>
          </section>

          <section className="flex min-h-[520px] flex-col overflow-hidden xl:col-span-8">
            {selectedOffer ? (
              <GlassPanel className="relative flex flex-1 flex-col overflow-y-auto p-6">
                <FileText
                  className="pointer-events-none absolute left-1/2 top-1/2 size-[320px] -translate-x-1/2 -translate-y-1/2 text-[var(--color-ink)] opacity-[0.03]"
                  aria-hidden
                />

                <div className="relative mb-6 flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
                  <div className="flex items-start gap-5">
                    <ClubBadge
                      initials={selectedOffer.initials}
                      accentClass={selectedOffer.accentClass}
                      size="lg"
                    />
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-3xl font-bold tracking-tight text-[var(--color-ink)]">
                          {selectedOffer.clubName}
                        </h2>
                        {selectedOffer.tierLabel && (
                          <span className="rounded border border-[var(--color-good,#22c55e)]/20 bg-[var(--color-good,#22c55e)]/10 px-2 py-0.5 text-[10px] font-bold uppercase text-[var(--color-good,#22c55e)]">
                            {selectedOffer.tierLabel}
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-base text-[var(--color-muted)]">
                        {selectedOffer.venueLabel} · {selectedOffer.locationLabel}
                      </p>
                      <div className="mt-3 flex flex-wrap gap-4 text-[var(--color-muted)]">
                        <span className="inline-flex items-center gap-1 text-xs font-bold uppercase">
                          <Users className="size-3.5 text-[var(--color-brand)]" aria-hidden />
                          {selectedOffer.stadiumCapacityLabel}
                        </span>
                        <span className="inline-flex items-center gap-1 text-xs font-bold uppercase">
                          <Dumbbell className="size-3.5 text-[var(--color-brand)]" aria-hidden />
                          {selectedOffer.facilitiesLabel}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="text-left lg:text-right">
                    <p className="text-[10px] font-semibold uppercase text-[var(--color-muted)]">
                      Salário proposto
                    </p>
                    <p className="text-4xl font-bold text-[var(--color-brand)]">
                      {formatProposalSalaryCompact(selectedOffer.salaryMonthly)}
                      <span className="text-xl">/mês</span>
                    </p>
                  </div>
                </div>

                <div className="relative grid flex-1 gap-6 md:grid-cols-2">
                  <GlassPanel className="border-[var(--color-edge)]/30 bg-[var(--color-panel-2)]/40 p-4">
                    <div className="mb-4 flex items-center justify-between">
                      <h4 className="text-xs font-bold uppercase tracking-widest text-[var(--color-brand)]">
                        Objetivos da diretoria
                      </h4>
                      <TrendingUp className="size-4 text-[var(--color-muted)]" aria-hidden />
                    </div>
                    <div className="space-y-4">
                      {selectedOffer.objectives.map((objective) => (
                        <div key={objective.id} className="flex items-start gap-3">
                          <div className="flex size-10 shrink-0 items-center justify-center rounded border border-[var(--color-brand)]/20 bg-[var(--color-brand)]/10">
                            <ObjectiveIcon icon={objective.icon} />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-bold text-[var(--color-ink)]">
                              {objective.title}
                            </p>
                            <p className="text-[10px] text-[var(--color-muted)]">
                              {objective.description}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </GlassPanel>

                  <GlassPanel className="border-[var(--color-edge)]/30 bg-[var(--color-panel-2)]/40 p-4">
                    <h4 className="mb-4 text-xs font-bold uppercase tracking-widest text-[var(--color-brand)]">
                      Avaliação técnica
                    </h4>
                    <div className="space-y-4">
                      {selectedOffer.assessment.map((bar) => (
                        <AssessmentBar key={bar.id} bar={bar} />
                      ))}

                      <div className="border-t border-[var(--color-edge)]/20 pt-4">
                        <p className="mb-3 text-[10px] font-semibold uppercase text-[var(--color-muted)]">
                          Alvos prioritários
                        </p>
                        <div className="flex items-center">
                          <div className="flex -space-x-2">
                            {selectedOffer.transferTargets.map((target) => (
                              <div
                                key={target.id}
                                className="flex size-10 items-center justify-center rounded-full border-2 border-[var(--color-panel)] bg-[var(--color-panel-high)] text-[10px] font-bold text-[var(--color-brand)]"
                                title={target.name}
                              >
                                {target.initials}
                              </div>
                            ))}
                            {selectedOffer.extraTransferCount > 0 && (
                              <div className="flex size-10 items-center justify-center rounded-full border-2 border-[var(--color-panel)] bg-[var(--color-panel-high)] text-xs font-bold text-[var(--color-brand)]">
                                +{selectedOffer.extraTransferCount}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </GlassPanel>
                </div>

                <div className="relative mt-6 flex flex-col gap-3 border-t border-[var(--color-edge)]/20 pt-6 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex flex-wrap gap-3">
                    <Button
                      variant="secondary"
                      className="border-[var(--color-brand)]/40 text-[var(--color-brand)]"
                      onClick={() => {
                        if (selectedOffer.canReject) declineOffer()
                      }}
                      disabled={!selectedOffer.canReject}
                      title={
                        selectedOffer.canReject
                          ? undefined
                          : 'Somente a proposta recebida por e-mail pode ser recusada aqui'
                      }
                    >
                      Recusar
                    </Button>
                    <Button
                      variant="secondary"
                      disabled={!selectedOffer.canNegotiate}
                      title="Negociação disponível em versão futura"
                    >
                      Negociar
                    </Button>
                  </div>
                  <Button
                    variant="primary"
                    className="inline-flex items-center gap-2 shadow-[0_4px_20px_rgba(245,158,11,0.3)]"
                    onClick={() => acceptOffer(selectedOffer.clubId)}
                    disabled={isBusy}
                    title={isBusy ? 'Técnico ocupado com outra atividade' : undefined}
                  >
                    Aceitar proposta
                    <ArrowRight className="size-4" aria-hidden />
                  </Button>
                </div>
              </GlassPanel>
            ) : null}
          </section>
        </div>
      )}

      {overview.showSideJobs && (
        <section>
          <div className="mb-3 flex items-center gap-2 text-[var(--color-muted)]">
            <Briefcase className="size-4" aria-hidden />
            <h2 className="text-sm font-bold uppercase tracking-wide">Bicos disponíveis</h2>
          </div>
          {SIDE_JOBS.length === 0 ? (
            <GlassPanel className="p-4">
              <p className="text-sm text-[var(--color-muted)]">Nenhum bico disponível no momento.</p>
            </GlassPanel>
          ) : (
            <ul className="grid gap-3 md:grid-cols-2">
              {SIDE_JOBS.map((job) => (
                <li key={job.id}>
                  <GlassPanel className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="font-medium text-[var(--color-ink)]">{job.name}</p>
                      <p className="text-sm text-[var(--color-muted)]">
                        {formatMoney(job.pay)} · {job.timeWeeks} sem.
                      </p>
                    </div>
                    <Button
                      variant="primary"
                      onClick={() => acceptSideJob(job.id)}
                      disabled={isBusy}
                      title={isBusy ? 'Técnico ocupado com outra atividade' : undefined}
                      className="shrink-0 text-[10px] uppercase"
                    >
                      Aceitar bico
                    </Button>
                  </GlassPanel>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </div>
  )
}
