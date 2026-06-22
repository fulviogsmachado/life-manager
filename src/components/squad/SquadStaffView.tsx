import { useMemo } from 'react'
import { Ban, Pencil, UserRound } from 'lucide-react'
import {
  STAFF_ATTRIBUTE_KEYS,
  STAFF_ATTRIBUTE_LABELS,
  getStaffRoleLabel,
} from '../../data/staffLabels'
import {
  deriveStaffBoardAdvice,
  formatStaffContractEnd,
  getAvailableStaffSlots,
  getStaffDepartmentCapacities,
  getStaffWeeklyPayroll,
  isStaffAttributeHighlighted,
  sortStaffForTable,
} from '../../logic/staffDisplay'
import { formatMoney } from '../../logic/progression'
import { useGameStore } from '../../stores/gameStore'
import type { StaffAttributes } from '../../types/staff.types'
import { SquadPanel } from './SquadWidgets'

function StaffAttributeBadge({ value }: { value: number }) {
  const highlighted = isStaffAttributeHighlighted(value)

  return (
    <span
      className={`inline-flex min-w-7 justify-center rounded px-2 py-0.5 text-[11px] font-bold tabular-nums ${
        highlighted
          ? 'bg-[var(--color-brand)]/20 text-[var(--color-brand)]'
          : 'bg-[var(--color-panel-high)] text-[var(--color-muted)]'
      }`}
    >
      {String(value).padStart(2, '0')}
    </span>
  )
}

function StaffAvatar({ name }: { name: string }) {
  const initial = name.trim().charAt(0).toUpperCase()

  return (
    <div className="flex size-6 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[var(--color-edge)] bg-[var(--color-panel-high)] text-[10px] font-bold text-[var(--color-muted)]">
      {initial || <UserRound className="size-3.5" aria-hidden />}
    </div>
  )
}

export function SquadStaffView() {
  const staff = useGameStore((state) => state.staff)
  const currentClub = useGameStore((state) => state.currentClub)
  const setActiveScreen = useGameStore((state) => state.setActiveScreen)
  const setMarketActiveTab = useGameStore((state) => state.setMarketActiveTab)

  const sortedStaff = useMemo(() => sortStaffForTable(staff), [staff])

  const capacities = useMemo(
    () => getStaffDepartmentCapacities(staff, currentClub?.size ?? 'medium'),
    [staff, currentClub],
  )

  const availableSlots = useMemo(
    () => getAvailableStaffSlots(staff, currentClub?.size ?? 'medium'),
    [staff, currentClub],
  )

  const boardAdvice = useMemo(
    () => (currentClub ? deriveStaffBoardAdvice(staff, currentClub) : { message: '' }),
    [staff, currentClub],
  )

  const weeklyPayroll = useMemo(() => getStaffWeeklyPayroll(staff), [staff])

  if (!currentClub) return null

  return (
    <div className="grid gap-4 xl:grid-cols-[minmax(0,2.4fr)_minmax(280px,1fr)]">
      <SquadPanel
        title="Membros da comissão"
        fill
        action={
          <button
            type="button"
            title="Contratações estarão disponíveis em breve"
            className="rounded border border-[var(--color-edge)] bg-[var(--color-panel)] px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-[var(--color-ink)] transition hover:border-[var(--color-brand)]/40 hover:text-[var(--color-brand)]"
          >
            Contratar novo
          </button>
        }
        bodyClassName="min-h-0 flex-1 overflow-auto"
      >
        <table className="border-collapse text-left font-sans">
          <colgroup>
            <col className="w-[1%]" />
            <col className="w-[1%]" />
            <col className="w-11" />
            <col className="w-11" />
            <col className="w-11" />
            <col className="w-11" />
            <col className="w-16" />
            <col className="w-16" />
          </colgroup>
          <thead className="sticky top-0 z-10 bg-[var(--color-panel-high)]">
            <tr className="border-b border-[var(--color-edge)]/60 text-[9px] font-bold uppercase tracking-wide text-[var(--color-muted)]">
              <th className="px-2 py-2">Profissional</th>
              <th className="px-2 py-2">Função</th>
              {STAFF_ATTRIBUTE_KEYS.map((key) => (
                <th key={key} className="px-2 py-2 text-center">
                  {STAFF_ATTRIBUTE_LABELS[key]}
                </th>
              ))}
              <th className="px-2 py-2">Contrato</th>
              <th className="px-2 py-2 text-center">Ações</th>
            </tr>
          </thead>
          <tbody>
            {sortedStaff.map((member) => (
              <tr
                key={member.id}
                className="border-b border-[var(--color-edge)]/30 transition hover:bg-[var(--color-brand)]/5"
              >
                <td className="whitespace-nowrap px-2 py-2">
                  <div className="flex items-center gap-2">
                    <StaffAvatar name={member.name} />
                    <span className="text-xs font-medium text-[var(--color-ink)]">
                      {member.name}
                    </span>
                  </div>
                </td>
                <td className="whitespace-nowrap px-2 py-2 text-[11px] font-semibold text-[var(--color-brand)]">
                  {getStaffRoleLabel(member.role)}
                </td>
                {STAFF_ATTRIBUTE_KEYS.map((key) => (
                  <td key={key} className="px-2 py-2 text-center">
                    <StaffAttributeBadge value={member.attributes[key as keyof StaffAttributes]} />
                  </td>
                ))}
                <td className="whitespace-nowrap px-2 py-2 text-[10px] text-[var(--color-muted)]">
                  {formatStaffContractEnd(member.contractEndsOnDay)}
                </td>
                <td className="px-2 py-2">
                  <div className="flex items-center justify-center gap-1">
                    <button
                      type="button"
                      title="Editar contrato em breve"
                      className="rounded p-1 text-[var(--color-muted)] transition hover:text-[var(--color-brand)]"
                    >
                      <Pencil className="size-3.5" aria-hidden />
                    </button>
                    <button
                      type="button"
                      title="Dispensar profissional em breve"
                      className="rounded p-1 text-[var(--color-muted)] transition hover:text-[var(--color-bad)]"
                    >
                      <Ban className="size-3.5" aria-hidden />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </SquadPanel>

      <div className="flex flex-col gap-4">
        <SquadPanel title="Tamanho da comissão">
          <div className="space-y-4 p-3 md:p-4">
            {capacities.map((capacity) => (
              <div key={capacity.department} className="space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-[10px] font-bold uppercase tracking-wide text-[var(--color-ink)]">
                  <span>{capacity.label}</span>
                  <span className="text-[var(--color-brand)]">
                    {String(capacity.used).padStart(2, '0')} /{' '}
                    {String(capacity.limit).padStart(2, '0')}
                  </span>
                </div>
                <div className="progress-track h-2">
                  <div className="progress-fill" style={{ width: `${capacity.percent}%` }} />
                </div>
              </div>
            ))}

            <div className="border-t border-[var(--color-edge)]/60 pt-3">
              <p className="text-[11px] leading-relaxed text-[var(--color-muted-variant)]">
                Você ainda tem{' '}
                <span className="font-bold text-[var(--color-brand)]">
                  {availableSlots} vaga{availableSlots === 1 ? '' : 's'}
                </span>{' '}
                disponíve{availableSlots === 1 ? 'l' : 'is'} para fortalecer seu staff técnico.
              </p>
              <button
                type="button"
                onClick={() => {
                  setMarketActiveTab('comissao')
                  setActiveScreen('market')
                }}
                className="mt-3 w-full rounded border border-[var(--color-brand)] px-3 py-2 text-[11px] font-bold uppercase tracking-wide text-[var(--color-brand)] transition hover:bg-[var(--color-brand)]/10"
              >
                Ver candidatos
              </button>
            </div>
          </div>
        </SquadPanel>

        <div className="relative overflow-hidden rounded-lg border border-[var(--color-brand)]/20 bg-[var(--color-panel)] p-4">
          <h3 className="text-[11px] font-bold uppercase tracking-wide text-[var(--color-brand)]">
            Conselho da diretoria
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-[var(--color-muted-variant)]">
            &ldquo;{boardAdvice.message}&rdquo;
          </p>
          <div className="pointer-events-none absolute -bottom-8 -right-8 size-32 rounded-full bg-[var(--color-brand)]/10 blur-3xl" />
        </div>

        <div className="relative overflow-hidden rounded-lg border border-[var(--color-edge)] bg-[var(--color-panel-2)]">
          <div className="h-36 bg-[radial-gradient(circle_at_top,rgba(245,158,11,0.12),transparent_55%),linear-gradient(135deg,#131b2e,#0b1326)]" />
          <div className="absolute inset-0 bg-gradient-to-t from-[var(--color-panel-2)] via-transparent to-transparent" />
          <div className="absolute bottom-3 left-3 flex items-center gap-2">
            <span className="size-2 animate-pulse rounded-full bg-[var(--color-brand)]" />
            <span className="text-[10px] font-bold uppercase tracking-wide text-[var(--color-ink)]">
              Status: operacional
            </span>
          </div>
          <div className="absolute right-3 top-3 rounded border border-[var(--color-edge)]/60 bg-[var(--color-panel)]/80 px-2 py-1 text-[9px] text-[var(--color-muted)]">
            Folha semanal {formatMoney(weeklyPayroll)}
          </div>
        </div>
      </div>
    </div>
  )
}
