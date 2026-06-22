import { useMemo, useState } from 'react'
import { Bookmark, ChevronDown, MessageCircle, Search } from 'lucide-react'
import {
  filterTransferListings,
  formatListingValue,
  formatTransferWindowLabel,
  getMarketListings,
  getTotalPages,
  getTransferWindowDaysRemaining,
  MARKET_AGE_OPTIONS,
  MARKET_PAGE_SIZE,
  MARKET_POSITION_OPTIONS,
  MARKET_VALUE_OPTIONS,
  paginateListings,
} from '../../logic/marketDisplay'
import { useGameStore } from '../../stores/gameStore'
import type { MarketAgeFilter, MarketFilters, MarketValueFilter } from '../../types/market.types'
import type { Position } from '../../types'
import { PositionBadge } from '../squad/SquadWidgets'
import { MarketPagination, MarketPanel, PlayerAvatar } from './MarketWidgets'

function FilterSelect<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: T
  options: { id: T; label: string }[]
  onChange: (value: T) => void
}) {
  return (
    <label className="relative min-w-[120px]">
      <span className="sr-only">{label}</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value as T)}
        className="w-full appearance-none rounded-md border border-[var(--color-edge)] bg-[var(--color-panel)] py-2 pl-3 pr-8 text-[10px] font-bold uppercase tracking-wide text-[var(--color-muted)] outline-none transition focus:border-[var(--color-brand)]/50 font-sans"
      >
        {options.map((option) => (
          <option key={option.id} value={option.id}>
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDown
        className="pointer-events-none absolute right-2 top-1/2 size-4 -translate-y-1/2 text-[var(--color-muted)]"
        aria-hidden
      />
    </label>
  )
}

export function MarketPlayersView() {
  const currentClub = useGameStore((state) => state.currentClub)
  const currentDay = useGameStore((state) => state.currentDay)
  const marketShortlist = useGameStore((state) => state.marketShortlist)
  const toggleMarketShortlist = useGameStore((state) => state.toggleMarketShortlist)

  const [query, setQuery] = useState('')
  const [position, setPosition] = useState<MarketFilters['position']>('all')
  const [age, setAge] = useState<MarketAgeFilter>('all')
  const [maxValue, setMaxValue] = useState<MarketValueFilter>('all')
  const [page, setPage] = useState(1)

  const allListings = useMemo(
    () => getMarketListings(currentClub?.id ?? null),
    [currentClub],
  )

  const filteredListings = useMemo(
    () =>
      filterTransferListings(allListings, {
        query,
        position,
        age,
        maxValue,
      }),
    [allListings, query, position, age, maxValue],
  )

  const totalPages = getTotalPages(filteredListings.length, MARKET_PAGE_SIZE)
  const currentPage = Math.min(page, totalPages)
  const pageListings = paginateListings(filteredListings, currentPage, MARKET_PAGE_SIZE)
  const daysRemaining = getTransferWindowDaysRemaining(currentDay)

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <label className="relative min-w-0 flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[var(--color-muted)]" />
          <input
            type="search"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value)
              setPage(1)
            }}
            placeholder="Pesquisar jogador pelo nome..."
            className="w-full rounded-md border border-[var(--color-edge)] bg-[var(--color-panel)] py-2.5 pl-10 pr-3 text-sm outline-none transition focus:border-[var(--color-brand)]/50 font-sans"
          />
        </label>

        <div className="flex flex-wrap gap-2">
          <FilterSelect
            label="Posição"
            value={position}
            options={MARKET_POSITION_OPTIONS}
            onChange={(value) => {
              setPosition(value as MarketFilters['position'])
              setPage(1)
            }}
          />
          <FilterSelect
            label="Idade"
            value={age}
            options={MARKET_AGE_OPTIONS}
            onChange={(value) => {
              setAge(value)
              setPage(1)
            }}
          />
          <FilterSelect
            label="Valor máximo"
            value={maxValue}
            options={MARKET_VALUE_OPTIONS}
            onChange={(value) => {
              setMaxValue(value)
              setPage(1)
            }}
          />
        </div>
      </div>

      <MarketPanel
        title="Janela de transferência"
        action={
          <span className="rounded bg-[var(--color-warn)]/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[var(--color-warn)]">
            {formatTransferWindowLabel(daysRemaining)}
          </span>
        }
      >
        <div className="overflow-x-auto">
          <table className="min-w-[720px] w-full border-collapse text-left font-sans">
            <thead className="bg-[var(--color-panel-high)]">
              <tr className="border-b border-[var(--color-edge)]/60 text-[9px] font-bold uppercase tracking-wide text-[var(--color-muted)]">
                <th className="px-3 py-2.5">Jogador</th>
                <th className="px-3 py-2.5">Pos</th>
                <th className="px-3 py-2.5">Idade</th>
                <th className="px-3 py-2.5">Clube</th>
                <th className="px-3 py-2.5">Valor</th>
                <th className="px-3 py-2.5 text-center">Ações</th>
              </tr>
            </thead>
            <tbody>
              {pageListings.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-3 py-10 text-center text-sm text-[var(--color-muted)]"
                  >
                    Nenhum jogador encontrado com os filtros atuais.
                  </td>
                </tr>
              ) : (
                pageListings.map((listing) => {
                  const isShortlisted = marketShortlist.includes(listing.id)

                  return (
                    <tr
                      key={listing.id}
                      className="border-b border-[var(--color-edge)]/30 transition hover:bg-[var(--color-brand)]/5"
                    >
                      <td className="px-3 py-3">
                        <div className="flex items-center gap-3">
                          <PlayerAvatar name={listing.name} />
                          <div>
                            <p className="text-sm font-bold text-[var(--color-ink)]">
                              {listing.name}
                            </p>
                            <p className="text-[10px] uppercase tracking-wide text-[var(--color-muted)]">
                              {listing.nationalityCode}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        <PositionBadge position={listing.position as Position} />
                      </td>
                      <td className="px-3 py-3 text-sm tabular-nums text-[var(--color-ink)]">
                        {listing.age}
                      </td>
                      <td className="px-3 py-3 text-sm text-[var(--color-muted)]">
                        {listing.clubName}
                      </td>
                      <td className="px-3 py-3 text-sm font-bold tabular-nums text-[var(--color-brand)]">
                        {formatListingValue(listing.marketValue)}
                      </td>
                      <td className="px-3 py-3">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            type="button"
                            title="Negociar (em breve)"
                            className="rounded border border-[var(--color-edge)] p-1.5 text-[var(--color-muted)] transition hover:border-[var(--color-brand)]/40 hover:text-[var(--color-brand)]"
                          >
                            <MessageCircle className="size-4" aria-hidden />
                          </button>
                          <button
                            type="button"
                            title={isShortlisted ? 'Remover da lista' : 'Adicionar à lista'}
                            onClick={() => toggleMarketShortlist(listing.id)}
                            className={`rounded border p-1.5 transition ${
                              isShortlisted
                                ? 'border-[var(--color-brand)] bg-[var(--color-brand)]/10 text-[var(--color-brand)]'
                                : 'border-[var(--color-edge)] text-[var(--color-muted)] hover:border-[var(--color-brand)]/40 hover:text-[var(--color-brand)]'
                            }`}
                          >
                            <Bookmark
                              className={`size-4 ${isShortlisted ? 'fill-current' : ''}`}
                              aria-hidden
                            />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>

        {filteredListings.length > MARKET_PAGE_SIZE && (
          <MarketPagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setPage}
          />
        )}
      </MarketPanel>
    </div>
  )
}
