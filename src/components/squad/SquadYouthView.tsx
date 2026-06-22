import { useMemo, useState } from 'react'
import {
  ArrowUpDown,
  CalendarDays,
  Laugh,
  Meh,
  Search,
  Smile,
  Star,
  Users,
} from 'lucide-react'
import {
  ACADEMY_CAPACITY_BY_SIZE,
  ACADEMY_UPGRADE_COST,
  RECRUITMENT_FOCUS_OPTIONS,
} from '../../data/youthConfig'
import { formatMoney } from '../../logic/progression'
import {
  filterYouthBySearch,
  formatAcademyLevel,
  formatAnnualBudget,
  formatTrialDate,
  getAcademyFacilityName,
  getStarFillStates,
  getYouthMoraleTone,
  getYouthPositionLabel,
  sortYouthPlayers,
} from '../../logic/youthDisplay'
import { useGameStore } from '../../stores/gameStore'
import type { YouthPlayer, YouthSortField } from '../../types/youth.types'
import { SquadPanel } from './SquadWidgets'

function PotentialStars({ value }: { value: number }) {
  const states = getStarFillStates(value)

  return (
    <div className="flex gap-0.5 text-[var(--color-warn)]">
      {states.map((state, index) => (
        <Star
          key={index}
          className={`size-3.5 ${
            state === 'full'
              ? 'fill-current'
              : state === 'half'
                ? 'fill-current/50'
                : 'fill-transparent text-[var(--color-edge)]'
          }`}
          aria-hidden
        />
      ))}
    </div>
  )
}

function MoraleIcon({ morale }: { morale: YouthPlayer['morale'] }) {
  const className = getYouthMoraleTone(morale)

  if (morale === 'great') return <Laugh className={`size-4 ${className}`} aria-hidden />
  if (morale === 'good') return <Smile className={`size-4 ${className}`} aria-hidden />
  if (morale === 'neutral') return <Meh className={`size-4 ${className}`} aria-hidden />
  return <Meh className={`size-4 ${className}`} aria-hidden />
}

function AcademyLevelStars({ level }: { level: number }) {
  const states = getStarFillStates(level)

  return (
    <div className="flex text-[var(--color-brand)]">
      {states.map((state, index) => (
        <Star
          key={index}
          className={`size-4 ${
            state === 'full'
              ? 'fill-current'
              : state === 'half'
                ? 'fill-current/50'
                : 'fill-transparent text-[var(--color-edge)]'
          }`}
          aria-hidden
        />
      ))}
    </div>
  )
}

function YouthMarketAction({
  label,
  variant,
}: {
  label: string
  variant: 'promote' | 'loan' | 'release'
}) {
  const classes =
    variant === 'promote'
      ? 'border-[var(--color-brand)]/20 bg-[var(--color-brand)]/10 text-[var(--color-brand)] hover:bg-[var(--color-brand)] hover:text-[var(--color-brand-container)]'
      : variant === 'loan'
        ? 'border-[var(--color-edge)] bg-[var(--color-panel-high)] text-[var(--color-muted)] hover:bg-[var(--color-panel)]'
        : 'border-[var(--color-bad)]/20 bg-[var(--color-bad)]/10 text-[var(--color-bad)] hover:bg-[var(--color-bad)] hover:text-white'

  return (
    <button
      type="button"
      title={`${label} em breve`}
      className={`rounded border px-2 py-1 text-[9px] font-bold uppercase transition ${classes}`}
    >
      {label}
    </button>
  )
}


export function SquadYouthView() {
  const youthPlayers = useGameStore((state) => state.youthPlayers)
  const clubAcademy = useGameStore((state) => state.clubAcademy)
  const currentClub = useGameStore((state) => state.currentClub)
  const setAcademyRecruitmentFocus = useGameStore((state) => state.setAcademyRecruitmentFocus)

  const [searchQuery, setSearchQuery] = useState('')
  const [sortBy, setSortBy] = useState<YouthSortField>('potential')

  const capacity = ACADEMY_CAPACITY_BY_SIZE[currentClub?.size ?? 'medium']

  const filteredPlayers = useMemo(() => {
    return sortYouthPlayers(filterYouthBySearch(youthPlayers, searchQuery), sortBy)
  }, [youthPlayers, searchQuery, sortBy])

  const facilityName = useMemo(
    () => getAcademyFacilityName(currentClub?.name ?? 'LM'),
    [currentClub],
  )

  if (!currentClub) return null

  const cycleSort = () => {
    const order: YouthSortField[] = ['potential', 'quality', 'age', 'name']
    const currentIndex = order.indexOf(sortBy)
    setSortBy(order[(currentIndex + 1) % order.length])
  }

  return (
    <div className="grid gap-4 xl:grid-cols-[minmax(0,2.8fr)_minmax(300px,1fr)]">
      <SquadPanel
        title="Prospectos da academia"
        fill
        action={
          <div className="flex items-center gap-2">
            <label className="relative">
              <Search
                className="pointer-events-none absolute left-2 top-1/2 size-3.5 -translate-y-1/2 text-[var(--color-muted)]"
                aria-hidden
              />
              <input
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Filtrar..."
                className="w-36 rounded border border-[var(--color-edge)] bg-[var(--color-panel)] py-1 pl-7 pr-2 text-xs text-[var(--color-ink)] outline-none focus:border-[var(--color-brand)]/50"
              />
            </label>
            <button
              type="button"
              onClick={cycleSort}
              className="flex items-center gap-1 rounded border border-[var(--color-edge)] bg-[var(--color-panel-high)] px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-[var(--color-ink)] transition hover:border-[var(--color-brand)]/40"
            >
              <ArrowUpDown className="size-3.5" aria-hidden />
              Ordenar
            </button>
          </div>
        }
        bodyClassName="min-h-0 flex-1 overflow-auto"
      >
        <table className="border-collapse text-left font-sans">
          <colgroup>
            <col className="w-11" />
            <col className="w-[1%]" />
            <col className="w-11" />
            <col className="w-24" />
            <col className="w-11" />
            <col className="w-11" />
            <col className="w-14" />
            <col className="w-[1%]" />
          </colgroup>
          <thead className="sticky top-0 z-10 bg-[var(--color-panel-high)]">
            <tr className="border-b border-[var(--color-edge)]/60 text-[9px] font-bold uppercase tracking-wide text-[var(--color-muted)]">
              <th className="px-2 py-2 text-center">Pos</th>
              <th className="px-2 py-2">Nome completo</th>
              <th className="px-2 py-2 text-center">Idade</th>
              <th className="px-2 py-2">Potencial</th>
              <th className="px-2 py-2 text-center">Qual</th>
              <th className="px-2 py-2 text-center">Mor</th>
              <th className="px-2 py-2 text-center">Con</th>
              <th className="px-2 py-2 text-right">Ações de mercado</th>
            </tr>
          </thead>
          <tbody>
            {filteredPlayers.map((player) => (
              <tr
                key={player.id}
                className="border-b border-[var(--color-edge)]/30 transition hover:bg-[var(--color-brand)]/5"
              >
                <td className="px-2 py-1.5 text-center text-[11px] font-bold text-[var(--color-brand)]">
                  {getYouthPositionLabel(player)}
                </td>
                <td className="whitespace-nowrap px-2 py-1.5 text-xs font-medium text-[var(--color-ink)]">
                  {player.name}
                </td>
                <td className="px-2 py-1.5 text-center text-xs tabular-nums text-[var(--color-ink)]">
                  {player.age}
                </td>
                <td className="px-2 py-1.5">
                  <PotentialStars value={player.potentialStars} />
                </td>
                <td className="px-2 py-1.5 text-center text-xs font-bold tabular-nums text-[var(--color-warn)]">
                  {player.quality}
                </td>
                <td className="px-2 py-1.5 text-center">
                  <MoraleIcon morale={player.morale} />
                </td>
                <td className="px-2 py-1.5">
                  <div className="mx-auto w-10">
                    <div className="progress-track h-1">
                      <div className="progress-fill" style={{ width: `${player.condition}%` }} />
                    </div>
                  </div>
                </td>
                <td className="px-2 py-1.5">
                  <div className="flex justify-end gap-1">
                    <YouthMarketAction label="Promover" variant="promote" />
                    <YouthMarketAction label="Emprestar" variant="loan" />
                    <YouthMarketAction label="Dispensar" variant="release" />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </SquadPanel>

      <div className="flex flex-col gap-4">
        <div className="rounded-lg border border-[var(--color-edge)] bg-[var(--color-panel-2)] p-4">
          <h3 className="text-[10px] font-bold uppercase tracking-wide text-[var(--color-muted)]">
            Nível da academia
          </h3>
          <div className="mt-2 flex items-center gap-2">
            <AcademyLevelStars level={clubAcademy.level} />
            <span className="text-lg font-bold text-[var(--color-ink)]">
              {formatAcademyLevel(clubAcademy.level)}
            </span>
          </div>
          <button
            type="button"
            title="Upgrade em breve"
            className="mt-3 w-full rounded bg-[var(--color-brand)] px-3 py-2 text-[11px] font-bold uppercase tracking-wide text-[var(--color-brand-container)] transition hover:brightness-110"
          >
            Upgrade de instalações ({formatMoney(ACADEMY_UPGRADE_COST)})
          </button>
        </div>

        <div className="divide-y divide-[var(--color-edge)]/40 rounded-lg border border-[var(--color-edge)] bg-[var(--color-panel-2)]">
          <div className="flex items-center justify-between p-4">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wide text-[var(--color-muted)]">
                Total de prospectos
              </p>
              <p className="text-2xl font-bold text-[var(--color-brand)]">
                {youthPlayers.length} / {capacity}
              </p>
            </div>
            <Users className="size-8 text-[var(--color-brand)]/40" aria-hidden />
          </div>
          <div className="flex items-center justify-between p-4">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wide text-[var(--color-muted)]">
                Próxima peneira
              </p>
              <p className="text-lg font-semibold text-[var(--color-ink)]">
                {formatTrialDate(clubAcademy.nextTrialDay)}
              </p>
            </div>
            <CalendarDays className="size-8 text-[var(--color-secondary)]/40" aria-hidden />
          </div>
          <div className="p-4">
            <p className="text-[10px] font-bold uppercase tracking-wide text-[var(--color-muted)]">
              Orçamento anual
            </p>
            <div className="mt-1 flex items-end justify-between gap-2">
              <span className="text-lg font-bold text-[var(--color-good)]">
                {formatAnnualBudget(clubAcademy.annualBudget)}
              </span>
              <button
                type="button"
                title="Em breve"
                className="border-b border-[var(--color-brand)] text-[10px] font-bold uppercase text-[var(--color-brand)]"
              >
                Ajustar
              </button>
            </div>
          </div>
        </div>

        <div className="relative min-h-[140px] overflow-hidden rounded-lg border border-[var(--color-edge)] bg-[var(--color-panel-2)]">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(245,158,11,0.15),transparent_55%),linear-gradient(160deg,#131b2e,#0b1326)]" />
          <div className="absolute inset-0 bg-gradient-to-t from-[var(--color-panel-2)] via-transparent to-transparent" />
          <div className="absolute bottom-3 left-3">
            <span className="inline-block rounded bg-[var(--color-brand)] px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-[var(--color-brand-container)]">
              Vigor da base
            </span>
            <h4 className="mt-1 text-sm font-bold text-white">{facilityName}</h4>
          </div>
        </div>

        <div className="rounded-lg border border-[var(--color-edge)] bg-[var(--color-panel-2)] p-4">
          <h3 className="text-[10px] font-bold uppercase tracking-wide text-[var(--color-brand)]">
            Foco de recrutamento
          </h3>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {RECRUITMENT_FOCUS_OPTIONS.map((option) => {
              const isActive = clubAcademy.recruitmentFocus === option.id
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setAcademyRecruitmentFocus(option.id)}
                  className={`rounded border px-2 py-2 text-[10px] font-bold uppercase transition ${
                    isActive
                      ? 'border-[var(--color-brand)]/40 bg-[var(--color-panel-high)] text-[var(--color-brand)]'
                      : 'border-[var(--color-edge)]/60 bg-[var(--color-panel)] text-[var(--color-muted)] opacity-70 hover:opacity-100'
                  }`}
                >
                  {option.label}
                </button>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
