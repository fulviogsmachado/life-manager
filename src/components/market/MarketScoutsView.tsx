import { useMemo, useState } from 'react'
import { Globe, Lightbulb, Search, Star, UserSearch } from 'lucide-react'
import { formatMoney } from '../../logic/progression'
import {
  canHireScoutListing,
  canStartScoutSearch,
  deriveScoutMarketTip,
  estimateScoutSearchDuration,
  formatScoutMonthlySalary,
  getActiveMissionProgress,
  getScoutMarketListings,
  getScoutStarFillStates,
  SCOUT_CONTINENT_OPTIONS,
  SCOUT_POSITION_GROUPS,
  SCOUT_VALUE_CAP_OPTIONS,
} from '../../logic/marketScoutDisplay'
import { useGameStore } from '../../stores/gameStore'
import type {
  ScoutContinent,
  ScoutMarketListing,
  ScoutPositionGroup,
  ScoutValueCap,
} from '../../types/market.types'
import { MarketPanel } from './MarketWidgets'

function ScoutStars({ value }: { value: number }) {
  const states = getScoutStarFillStates(value)

  return (
    <span className="inline-flex items-center gap-0.5 text-[var(--color-brand)]">
      {states.map((state, index) => (
        <Star
          key={index}
          className={`size-3 ${
            state === 'full'
              ? 'fill-current'
              : state === 'half'
                ? 'fill-current/50'
                : 'fill-transparent text-[var(--color-edge)]'
          }`}
          aria-hidden
        />
      ))}
    </span>
  )
}

function ScoutAvatar({ name }: { name: string }) {
  const initial = name.trim().charAt(0).toUpperCase()

  return (
    <div className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded border border-[var(--color-edge)] bg-[var(--color-panel-high)] text-base font-bold text-[var(--color-brand)]">
      {initial}
    </div>
  )
}

function ScoutCard({
  listing,
  selected,
  onSelect,
  onHire,
  hireDisabled,
  hireReason,
}: {
  listing: ScoutMarketListing
  selected: boolean
  onSelect: () => void
  onHire: () => void
  hireDisabled: boolean
  hireReason?: string
}) {
  return (
    <article
      className={`border-b border-[var(--color-edge)]/30 p-3 transition hover:border-l-[var(--color-brand)] hover:bg-[var(--color-brand)]/5 ${
        selected ? 'border-l-2 border-l-[var(--color-brand)] bg-[var(--color-brand)]/5' : 'border-l-2 border-l-transparent'
      }`}
    >
      <button type="button" onClick={onSelect} className="w-full text-left">
        <div className="mb-2 flex items-start justify-between gap-3">
          <div className="flex gap-3">
            <ScoutAvatar name={listing.name} />
            <div>
              <h4 className="text-sm font-bold text-[var(--color-ink)]">{listing.name}</h4>
              <p className="mt-0.5 flex items-center gap-1 text-[10px] text-[var(--color-brand)]">
                {listing.nationalityLabel} · Rep: <ScoutStars value={listing.reputationStars} />
              </p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-[9px] font-bold uppercase tracking-wide text-[var(--color-muted)]">
              Salário
            </p>
            <p className="text-sm font-bold tabular-nums text-[var(--color-ink)]">
              {formatScoutMonthlySalary(listing.monthlySalary)}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-1">
          {listing.tags.map((tag) => (
            <span
              key={tag}
              className={`rounded px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide ${
                tag === listing.tags[0]
                  ? 'border border-[var(--color-brand)]/20 bg-[var(--color-brand)]/10 text-[var(--color-brand)]'
                  : 'bg-[var(--color-panel-high)] text-[var(--color-muted)]'
              }`}
            >
              {tag}
            </span>
          ))}
        </div>
      </button>
      <div className="mt-2 flex justify-end">
        <button
          type="button"
          disabled={hireDisabled}
          title={hireReason ?? 'Contratar olheiro'}
          onClick={onHire}
          className="rounded bg-[var(--color-brand)] px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-[var(--color-on-brand,#1a1200)] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Contratar
        </button>
      </div>
    </article>
  )
}

export function MarketScoutsView() {
  const staff = useGameStore((state) => state.staff)
  const currentClub = useGameStore((state) => state.currentClub)
  const currentDay = useGameStore((state) => state.currentDay)
  const hiredMarketScoutIds = useGameStore((state) => state.hiredMarketScoutIds)
  const scoutContinentCounts = useGameStore((state) => state.scoutContinentCounts)
  const scoutSearchMission = useGameStore((state) => state.scoutSearchMission)
  const hireScoutFromMarket = useGameStore((state) => state.hireScoutFromMarket)
  const startScoutSearch = useGameStore((state) => state.startScoutSearch)

  const [selectedScoutId, setSelectedScoutId] = useState<string | null>('market_scout_conti')
  const [continent, setContinent] = useState<ScoutContinent>('south_america')
  const [positionGroup, setPositionGroup] = useState<ScoutPositionGroup>('midfielder')
  const [ageMin, setAgeMin] = useState(16)
  const [ageMax, setAgeMax] = useState(23)
  const [minPotential, setMinPotential] = useState(82)
  const [valueCap, setValueCap] = useState<ScoutValueCap>('unlimited')
  const [feedback, setFeedback] = useState<string | null>(null)

  const listings = useMemo(
    () => getScoutMarketListings(hiredMarketScoutIds),
    [hiredMarketScoutIds],
  )

  const selectedListing = useMemo(
    () => listings.find((listing) => listing.id === selectedScoutId) ?? listings[0] ?? null,
    [listings, selectedScoutId],
  )

  const scoutTip = useMemo(
    () => deriveScoutMarketTip(continent, positionGroup),
    [continent, positionGroup],
  )

  const estimatedDuration = useMemo(
    () =>
      estimateScoutSearchDuration(
        {
          continent,
          positionGroup,
          ageMin,
          ageMax,
          minPotential,
          valueCap,
        },
        selectedListing,
      ),
    [continent, positionGroup, ageMin, ageMax, minPotential, valueCap, selectedListing],
  )

  const missionProgress = scoutSearchMission
    ? getActiveMissionProgress(scoutSearchMission, currentDay)
    : null

  const clubSize = currentClub?.size ?? 'medium'

  const handleHire = (listingId: string) => {
    const result = hireScoutFromMarket(listingId, continent)
    setFeedback(result.message)
  }

  const handleStartSearch = () => {
    const result = startScoutSearch({
      continent,
      positionGroup,
      ageMin,
      ageMax,
      minPotential,
      valueCap,
      scoutListingId: selectedListing?.id ?? null,
    })
    setFeedback(result.message)
  }

  const searchCheck = canStartScoutSearch(staff, clubSize, scoutSearchMission, {
    continent,
    positionGroup,
    ageMin,
    ageMax,
    minPotential,
    valueCap,
  })

  return (
    <div className="grid gap-4 xl:grid-cols-12 xl:min-h-[640px]">
      <MarketPanel
        title="Olheiros disponíveis"
        className="xl:col-span-4 flex flex-col"
        bodyClassName="flex min-h-0 flex-1 flex-col"
        action={
          <span className="text-[10px] font-medium text-[var(--color-muted)]">
            {listings.length} encontrados
          </span>
        }
      >
        <div className="max-h-[640px] flex-1 overflow-y-auto">
          {listings.map((listing) => {
            const hireCheck = canHireScoutListing(staff, listing, clubSize)

            return (
              <ScoutCard
                key={listing.id}
                listing={listing}
                selected={selectedListing?.id === listing.id}
                onSelect={() => setSelectedScoutId(listing.id)}
                onHire={() => handleHire(listing.id)}
                hireDisabled={!hireCheck.allowed}
                hireReason={hireCheck.reason}
              />
            )
          })}
        </div>
      </MarketPanel>

      <div className="flex flex-col gap-4 xl:col-span-5">
        <MarketPanel
          title="Continentes para escolher"
          action={<Globe className="size-4 text-[var(--color-brand)]" aria-hidden />}
        >
          <div className="relative flex min-h-[280px] items-center justify-center bg-[radial-gradient(circle_at_center,rgba(245,158,11,0.08),transparent_65%)] p-4">
            <div className="grid w-full max-w-lg grid-cols-2 gap-2 sm:grid-cols-3">
              {SCOUT_CONTINENT_OPTIONS.map((entry) => {
                const isActive = continent === entry.id

                return (
                  <button
                    key={entry.id}
                    type="button"
                    onClick={() => setContinent(entry.id)}
                    className={`flex flex-col items-center rounded-lg border px-3 py-4 transition ${
                      isActive
                        ? 'border-[var(--color-brand)] bg-[var(--color-brand)]/10 text-[var(--color-brand)]'
                        : 'border-[var(--color-edge)] bg-[var(--color-panel-high)] text-[var(--color-ink)] hover:border-[var(--color-brand)]/40'
                    }`}
                  >
                    <Globe
                      className={`mb-2 size-5 ${isActive ? 'fill-[var(--color-brand)]/20' : ''}`}
                      aria-hidden
                    />
                    <span className="text-[10px] font-bold uppercase tracking-wide">
                      {entry.shortLabel}
                    </span>
                    <span className="mt-1 text-[9px] text-[var(--color-muted)]">
                      Alocados: {scoutContinentCounts[entry.id]}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>
        </MarketPanel>

        <MarketPanel
          title="Dica de olheiro"
          action={<Lightbulb className="size-4 text-[var(--color-brand)]" aria-hidden />}
          className="border-l-4 border-l-[var(--color-brand)]"
        >
          <div className="flex gap-3 p-3">
            <div className="flex size-16 shrink-0 items-center justify-center rounded-lg border border-[var(--color-edge)] bg-[var(--color-panel-high)]">
              <UserSearch className="size-8 text-[var(--color-brand)]" aria-hidden />
            </div>
            <div>
              <p className="text-sm italic leading-relaxed text-[var(--color-muted)]">
                &ldquo;{scoutTip.message}&rdquo;
              </p>
              <p className="mt-2 text-[10px] font-bold uppercase tracking-wide text-[var(--color-brand)]">
                {scoutTip.recommendation}
              </p>
            </div>
          </div>
        </MarketPanel>
      </div>

      <MarketPanel
        title="Escolher qual posição buscar"
        className="xl:col-span-3 flex flex-col"
        action={<Search className="size-4 text-[var(--color-muted)]" aria-hidden />}
      >
        <div className="flex flex-1 flex-col gap-4 p-3">
          <div className="grid grid-cols-2 gap-2">
            {SCOUT_POSITION_GROUPS.map((group) => {
              const isActive = positionGroup === group.id

              return (
                <button
                  key={group.id}
                  type="button"
                  onClick={() => setPositionGroup(group.id)}
                  className={`rounded border py-3 text-[10px] font-bold uppercase tracking-wide transition ${
                    isActive
                      ? 'border-[var(--color-brand)] bg-[var(--color-brand)]/20 text-[var(--color-brand)]'
                      : 'border-[var(--color-edge)] bg-[var(--color-panel-high)] text-[var(--color-ink)] hover:border-[var(--color-brand)]/40'
                  }`}
                >
                  {group.label}
                </button>
              )
            })}
          </div>

          <div className="space-y-3 font-sans">
            <div>
              <label className="text-[10px] font-bold uppercase tracking-wide text-[var(--color-muted)]">
                Faixa etária
              </label>
              <div className="mt-1 flex items-center gap-2">
                <input
                  type="number"
                  min={15}
                  max={40}
                  value={ageMin}
                  onChange={(event) => setAgeMin(Number(event.target.value))}
                  className="w-full rounded border border-[var(--color-edge)] bg-[var(--color-panel)] px-2 py-1 text-sm outline-none focus:border-[var(--color-brand)]/50"
                />
                <span className="text-[var(--color-muted)]">-</span>
                <input
                  type="number"
                  min={15}
                  max={40}
                  value={ageMax}
                  onChange={(event) => setAgeMax(Number(event.target.value))}
                  className="w-full rounded border border-[var(--color-edge)] bg-[var(--color-panel)] px-2 py-1 text-sm outline-none focus:border-[var(--color-brand)]/50"
                />
              </div>
            </div>

            <div>
              <label className="text-[10px] font-bold uppercase tracking-wide text-[var(--color-muted)]">
                Potencial mínimo
              </label>
              <div className="mt-1 flex items-center gap-3">
                <input
                  type="range"
                  min={60}
                  max={95}
                  value={minPotential}
                  onChange={(event) => setMinPotential(Number(event.target.value))}
                  className="h-1 flex-1 cursor-pointer accent-[var(--color-brand)]"
                />
                <span className="text-xs font-bold text-[var(--color-brand)]">{minPotential}+</span>
              </div>
            </div>

            <div>
              <label className="text-[10px] font-bold uppercase tracking-wide text-[var(--color-muted)]">
                Teto de valor
              </label>
              <select
                value={valueCap}
                onChange={(event) => setValueCap(event.target.value as ScoutValueCap)}
                className="mt-1 w-full rounded border border-[var(--color-edge)] bg-[var(--color-panel)] px-2 py-1.5 text-sm outline-none focus:border-[var(--color-brand)]/50"
              >
                {SCOUT_VALUE_CAP_OPTIONS.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {scoutSearchMission && missionProgress && (
            <div className="rounded border border-[var(--color-brand)]/20 bg-[var(--color-brand)]/5 px-3 py-2 text-center">
              <p className="text-[10px] font-bold uppercase tracking-wide text-[var(--color-muted)]">
                Busca em andamento
              </p>
              <p className="mt-1 text-sm font-bold text-[var(--color-ink)]">
                {missionProgress.daysLeft}{' '}
                {missionProgress.daysLeft === 1 ? 'dia restante' : 'dias restantes'}
              </p>
              <div className="progress-track mt-2 h-1">
                <div className="progress-fill" style={{ width: `${missionProgress.percent}%` }} />
              </div>
            </div>
          )}

          <div className="mt-auto space-y-3">
            {feedback && (
              <p className="rounded border border-[var(--color-edge)]/60 bg-[var(--color-panel)] px-2 py-1.5 text-[10px] text-[var(--color-muted)]">
                {feedback}
              </p>
            )}

            <div className="rounded border border-[var(--color-brand)]/20 bg-[var(--color-brand)]/5 px-3 py-2 text-center">
              <p className="text-[10px] font-bold uppercase tracking-wide text-[var(--color-muted)]">
                Duração estimada
              </p>
              <p className="mt-1 text-sm font-bold text-[var(--color-ink)]">
                {estimatedDuration} {estimatedDuration === 1 ? 'dia' : 'dias'}
              </p>
            </div>

            <button
              type="button"
              disabled={!searchCheck.allowed}
              title={searchCheck.reason ?? 'Iniciar busca de olheiros'}
              onClick={handleStartSearch}
              className="w-full rounded bg-[var(--color-brand)] py-3 text-[11px] font-bold uppercase tracking-widest text-[var(--color-on-brand,#1a1200)] shadow-[0_0_12px_rgba(245,158,11,0.25)] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Iniciar busca
            </button>

            {currentClub && (
              <p className="text-center text-[9px] uppercase tracking-wide text-[var(--color-muted)]">
                Orçamento: {formatMoney(currentClub.budget)}
              </p>
            )}
          </div>
        </div>
      </MarketPanel>
    </div>
  )
}
