import type { ReactNode } from 'react'
import { useMemo } from 'react'
import {
  ArrowUpCircle,
  Bed,
  Building2,
  Megaphone,
  PlusCircle,
  Receipt,
  Search,
  Sprout,
  Star,
  UtensilsCrossed,
} from 'lucide-react'
import {
  formatCapacity,
  formatConstructionBalance,
  formatTicketPrice,
  getCanteenStatusLabel,
  getInstallationDots,
  getMaintenanceTotal,
  getTrainingCenterDescription,
  getTrainingStarStates,
} from '../../logic/infrastructureDisplay'
import { formatMoney } from '../../logic/progression'
import { useGameStore } from '../../stores/gameStore'
import { SquadPanel } from './SquadWidgets'

function StatTile({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="rounded border border-[var(--color-edge)]/40 bg-[var(--color-panel)]/80 px-2 py-2">
      <span className="block text-[9px] font-bold uppercase tracking-wide text-[var(--color-muted)]">
        {label}
      </span>
      <div className="mt-1 text-sm font-bold text-[var(--color-ink)]">{children}</div>
    </div>
  )
}

export function SquadInfrastructureView() {
  const currentClub = useGameStore((state) => state.currentClub)
  const clubInfrastructure = useGameStore((state) => state.clubInfrastructure)

  const maintenanceTotal = useMemo(
    () => getMaintenanceTotal(clubInfrastructure.maintenanceCosts),
    [clubInfrastructure.maintenanceCosts],
  )

  if (!currentClub) return null

  const { stadium, trainingCenter, youthFacilities, administrative, maintenanceCosts } =
    clubInfrastructure

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[var(--color-edge)]/60 bg-[var(--color-panel-2)] px-4 py-3">
        <div className="flex items-center gap-2 text-[var(--color-brand)]">
          <Building2 className="size-5" aria-hidden />
          <div>
            <p className="text-sm font-bold text-[var(--color-ink)]">Gestão de infraestrutura</p>
            <p className="text-[11px] text-[var(--color-muted)]">
              Instalações, manutenção e expansão do clube
            </p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-[9px] font-bold uppercase tracking-wide text-[var(--color-muted)]">
            Saldo de obras
          </p>
          <p className="text-lg font-bold text-[var(--color-brand)]">
            {formatConstructionBalance(currentClub.budget)}
          </p>
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(300px,1fr)]">
        <div className="space-y-4">
          <SquadPanel
            title={stadium.name}
            action={
              <span className="rounded bg-[var(--color-brand)] px-2 py-0.5 text-[9px] font-bold uppercase text-[var(--color-brand-container)]">
                Rank {stadium.rank}
              </span>
            }
            bodyClassName="p-0"
          >
            <div className="grid gap-3 p-3 md:grid-cols-2">
              <div className="relative min-h-[180px] overflow-hidden rounded-lg border border-[var(--color-edge)]/40">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(245,158,11,0.18),transparent_55%),linear-gradient(160deg,#1a2740,#0b1326)]" />
                <div className="absolute inset-0 bg-gradient-to-t from-[var(--color-panel-2)] via-transparent to-transparent" />
                <div className="absolute bottom-3 left-3">
                  <p className="text-[9px] font-bold uppercase text-[var(--color-brand)]">
                    Estado do gramado
                  </p>
                  <div className="mt-1 flex items-center gap-2">
                    <div className="progress-track h-1.5 w-28">
                      <div
                        className="progress-fill"
                        style={{ width: `${stadium.pitchCondition}%` }}
                      />
                    </div>
                    <span className="text-xs font-bold text-[var(--color-ink)]">
                      {stadium.pitchCondition}%
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col justify-between gap-3">
                <div className="grid grid-cols-2 gap-2">
                  <StatTile label="Capacidade">
                    {formatCapacity(stadium.capacity, stadium.maxCapacity)}
                  </StatTile>
                  <StatTile label="Preço médio">{formatTicketPrice(stadium.averageTicketPrice)}</StatTile>
                  <StatTile label="Segurança">
                    <span className="text-[var(--color-brand)]">Nível {stadium.securityLevel}</span>
                  </StatTile>
                  <StatTile label="Concessões">{stadium.concessionsRating}</StatTile>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    title="Em breve"
                    className="flex flex-1 items-center justify-center gap-1 rounded bg-[var(--color-brand)] px-2 py-2 text-[9px] font-bold uppercase tracking-wide text-[var(--color-brand-container)] transition hover:brightness-110"
                  >
                    <PlusCircle className="size-3.5" aria-hidden />
                    Expandir arquibancadas
                  </button>
                  <button
                    type="button"
                    title="Em breve"
                    className="flex flex-1 items-center justify-center gap-1 rounded border border-[var(--color-brand)] px-2 py-2 text-[9px] font-bold uppercase tracking-wide text-[var(--color-brand)] transition hover:bg-[var(--color-brand)]/10"
                  >
                    <Sprout className="size-3.5" aria-hidden />
                    Reformar gramado
                  </button>
                </div>
              </div>
            </div>
          </SquadPanel>

          <SquadPanel
            title={trainingCenter.name}
            action={
              <div className="flex gap-0.5 text-[var(--color-brand)]">
                {getTrainingStarStates(trainingCenter.stars).map((filled, index) => (
                  <Star
                    key={index}
                    className={`size-3.5 ${filled ? 'fill-current' : 'text-[var(--color-edge)]'}`}
                    aria-hidden
                  />
                ))}
              </div>
            }
            bodyClassName="p-0"
          >
            <div className="grid gap-4 p-3 md:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
              <div className="space-y-3">
                <div>
                  <div className="mb-1 flex items-end justify-between gap-2">
                    <span className="text-[10px] font-bold uppercase text-[var(--color-muted)]">
                      Equipamentos
                    </span>
                    <span className="text-[10px] font-bold uppercase text-[var(--color-ink)]">
                      {trainingCenter.equipmentLabel}
                    </span>
                  </div>
                  <div className="progress-track h-1.5">
                    <div
                      className="progress-fill"
                      style={{ width: `${trainingCenter.equipmentQuality}%` }}
                    />
                  </div>
                </div>
                <div>
                  <div className="mb-1 flex items-end justify-between gap-2">
                    <span className="text-[10px] font-bold uppercase text-[var(--color-muted)]">
                      Instalações médicas
                    </span>
                    <span className="text-[10px] font-bold uppercase text-[var(--color-ink)]">
                      {trainingCenter.medicalLabel}
                    </span>
                  </div>
                  <div className="progress-track h-1.5">
                    <div
                      className="progress-fill"
                      style={{ width: `${trainingCenter.medicalFacilities}%` }}
                    />
                  </div>
                </div>
              </div>
              <div className="border-t border-[var(--color-edge)]/40 pt-3 md:border-l md:border-t-0 md:pl-4 md:pt-0">
                <p className="text-sm leading-relaxed text-[var(--color-muted-variant)]">
                  {getTrainingCenterDescription(trainingCenter.level)}
                </p>
                <button
                  type="button"
                  title="Em breve"
                  className="mt-3 inline-flex items-center gap-1.5 rounded border border-[var(--color-brand)] px-3 py-2 text-[10px] font-bold uppercase tracking-wide text-[var(--color-brand)] transition hover:bg-[var(--color-brand)]/10"
                >
                  <ArrowUpCircle className="size-3.5" aria-hidden />
                  Modernizar equipamentos
                </button>
              </div>
            </div>
          </SquadPanel>
        </div>

        <div className="space-y-4">
          <SquadPanel title="Categorias de base" bodyClassName="p-0">
            <div className="space-y-3 p-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase text-[var(--color-muted)]">
                  Nível de instalação
                </span>
                <div className="flex gap-1">
                  {getInstallationDots(youthFacilities.installationLevel).map((filled, index) => (
                    <span
                      key={index}
                      className={`size-2.5 rounded-full ${
                        filled ? 'bg-[var(--color-brand)]' : 'bg-[var(--color-panel-high)]'
                      }`}
                    />
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="rounded border border-[var(--color-edge)]/40 bg-[var(--color-panel)] p-2">
                  <Bed className="mb-1 size-4 text-[var(--color-brand)]" aria-hidden />
                  <p className="text-[9px] font-bold uppercase text-[var(--color-muted)]">Alojamento</p>
                  <p className="text-xs font-bold text-[var(--color-ink)]">
                    Capacidade {youthFacilities.lodgingCapacity}
                  </p>
                </div>
                <div className="rounded border border-[var(--color-edge)]/40 bg-[var(--color-panel)] p-2">
                  <UtensilsCrossed className="mb-1 size-4 text-[var(--color-brand)]" aria-hidden />
                  <p className="text-[9px] font-bold uppercase text-[var(--color-muted)]">Refeitório</p>
                  <p
                    className={`text-xs font-bold ${
                      youthFacilities.canteenStatus === 'needs_renovation'
                        ? 'text-[var(--color-bad)]'
                        : 'text-[var(--color-ink)]'
                    }`}
                  >
                    {getCanteenStatusLabel(youthFacilities.canteenStatus)}
                  </p>
                </div>
              </div>
              <button
                type="button"
                title="Em breve"
                className="w-full rounded border border-[var(--color-brand)]/20 bg-[var(--color-panel-high)] py-2 text-[10px] font-bold uppercase tracking-wide text-[var(--color-brand)] transition hover:border-[var(--color-brand)]/50"
              >
                Melhorar base
              </button>
            </div>
          </SquadPanel>

          <SquadPanel title="Administrativo" bodyClassName="p-0">
            <ul className="space-y-2 p-3">
              <li className="flex items-center justify-between rounded bg-[var(--color-panel)]/60 px-2 py-2">
                <div className="flex items-center gap-2 text-sm text-[var(--color-ink)]">
                  <Search className="size-4 text-[var(--color-muted)]" aria-hidden />
                  Scouting Dept.
                </div>
                <span className="text-[10px] font-bold uppercase">
                  LVL {administrative.scoutingLevel}
                </span>
              </li>
              <li className="flex items-center justify-between rounded bg-[var(--color-panel)]/60 px-2 py-2">
                <div className="flex items-center gap-2 text-sm text-[var(--color-ink)]">
                  <Megaphone className="size-4 text-[var(--color-muted)]" aria-hidden />
                  Marketing Office
                </div>
                <span className="text-[10px] font-bold uppercase">
                  LVL {administrative.marketingLevel}
                </span>
              </li>
              <li
                className={`flex items-center justify-between rounded bg-[var(--color-panel)]/60 px-2 py-2 ${
                  administrative.dataCenterUnlocked ? '' : 'opacity-50'
                }`}
              >
                <div className="flex items-center gap-2 text-sm text-[var(--color-ink)]">
                  <Building2 className="size-4 text-[var(--color-muted)]" aria-hidden />
                  Data Center
                </div>
                <span className="text-[10px] font-bold uppercase italic text-[var(--color-muted)]">
                  {administrative.dataCenterUnlocked ? `LVL 1` : 'Bloqueado'}
                </span>
              </li>
            </ul>
          </SquadPanel>

          <div className="rounded-lg border border-[var(--color-brand)]/20 bg-[var(--color-panel-2)] p-3">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Receipt className="size-4 text-[var(--color-bad)]" aria-hidden />
                <span className="text-[10px] font-bold uppercase tracking-wide text-[var(--color-muted)]">
                  Custos de manutenção
                </span>
              </div>
              <span className="rounded bg-[var(--color-bad)]/10 px-1.5 py-0.5 text-[9px] font-bold uppercase text-[var(--color-bad)]">
                Mensal
              </span>
            </div>
            <div className="space-y-1.5 border-b border-[var(--color-edge)]/40 pb-3 text-[11px]">
              <div className="flex justify-between">
                <span className="text-[var(--color-muted)]">Estádio</span>
                <span className="font-bold">{formatMoney(maintenanceCosts.stadium)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--color-muted)]">C. treinamento</span>
                <span className="font-bold">{formatMoney(maintenanceCosts.trainingCenter)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--color-muted)]">Outros</span>
                <span className="font-bold">{formatMoney(maintenanceCosts.other)}</span>
              </div>
            </div>
            <div className="mt-3 flex items-center justify-between">
              <span className="text-sm font-bold uppercase text-[var(--color-ink)]">Total</span>
              <span className="text-lg font-bold text-[var(--color-bad)]">
                {formatMoney(maintenanceTotal)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
