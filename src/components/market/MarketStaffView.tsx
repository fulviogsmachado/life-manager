import { useMemo, useState } from 'react'
import { Eye, Filter, Search, UserSearch } from 'lucide-react'
import { getStaffRoleLabel } from '../../data/staffLabels'
import { getTotalPages, paginateListings } from '../../logic/marketDisplay'
import {
  canHireStaffListing,
  filterStaffMarketListings,
  formatStaffContractLabel,
  formatStaffMonthlySalary,
  getStaffMarketListings,
  getStaffRoleToneClass,
  getStaffStarCount,
  MARKET_STAFF_NATIONALITY_OPTIONS,
  MARKET_STAFF_PAGE_SIZE,
  MARKET_STAFF_ROLE_OPTIONS,
  MARKET_STAFF_SALARY_OPTIONS,
} from '../../logic/marketStaffDisplay'
import { useGameStore } from '../../stores/gameStore'
import type {
  MarketStaffNationalityFilter,
  MarketStaffRoleFilter,
  MarketStaffSalaryFilter,
} from '../../types/market.types'
import {
  MarketFilterSelect,
  MarketPagination,
  MarketPanel,
  StaffStarRating,
} from './MarketWidgets'

function NationalityBadge({ code, label }: { code: string; label: string }) {
  return (
    <div className="flex items-center gap-2">
      <span className="inline-flex h-3 w-4 rounded-sm bg-[var(--color-panel-high)] ring-1 ring-[var(--color-edge)]" />
      <span className="text-xs text-[var(--color-muted)]">{label || code}</span>
    </div>
  )
}

export function MarketStaffView() {
  const staff = useGameStore((state) => state.staff)
  const currentClub = useGameStore((state) => state.currentClub)
  const hiredMarketStaffIds = useGameStore((state) => state.hiredMarketStaffIds)
  const hireStaffFromMarket = useGameStore((state) => state.hireStaffFromMarket)

  const [query, setQuery] = useState('')
  const [role, setRole] = useState<MarketStaffRoleFilter>('all')
  const [nationality, setNationality] = useState<MarketStaffNationalityFilter>('all')
  const [maxSalary, setMaxSalary] = useState<MarketStaffSalaryFilter>('all')
  const [page, setPage] = useState(1)
  const [hireMessage, setHireMessage] = useState<string | null>(null)

  const allListings = useMemo(
    () => getStaffMarketListings(hiredMarketStaffIds),
    [hiredMarketStaffIds],
  )

  const filteredListings = useMemo(
    () =>
      filterStaffMarketListings(allListings, {
        query,
        role,
        nationality,
        maxSalary,
      }),
    [allListings, query, role, nationality, maxSalary],
  )

  const totalPages = getTotalPages(filteredListings.length, MARKET_STAFF_PAGE_SIZE)
  const currentPage = Math.min(page, totalPages)
  const pageListings = paginateListings(filteredListings, currentPage, MARKET_STAFF_PAGE_SIZE)

  const clubSize = currentClub?.size ?? 'medium'

  const handleHire = (listingId: string) => {
    const result = hireStaffFromMarket(listingId)
    setHireMessage(result.message)
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 rounded-lg border border-[var(--color-edge)] bg-[var(--color-panel-2)] px-3 py-3 lg:flex-row lg:items-center">
        <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wide text-[var(--color-muted)]">
          <Filter className="size-4" aria-hidden />
          Filtros:
        </div>

        <div className="flex flex-wrap gap-2">
          <MarketFilterSelect
            label="Cargo"
            value={role}
            options={MARKET_STAFF_ROLE_OPTIONS}
            onChange={(value) => {
              setRole(value)
              setPage(1)
            }}
          />
          <MarketFilterSelect
            label="Nacionalidade"
            value={nationality}
            options={MARKET_STAFF_NATIONALITY_OPTIONS}
            onChange={(value) => {
              setNationality(value)
              setPage(1)
            }}
          />
          <MarketFilterSelect
            label="Salário máximo"
            value={maxSalary}
            options={MARKET_STAFF_SALARY_OPTIONS}
            onChange={(value) => {
              setMaxSalary(value)
              setPage(1)
            }}
          />
        </div>

        <label className="relative min-w-0 flex-1 lg:max-w-xs lg:ml-auto">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[var(--color-muted)]" />
          <input
            type="search"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value)
              setPage(1)
            }}
            placeholder="Buscar profissional..."
            className="w-full rounded-md border border-[var(--color-edge)] bg-[var(--color-panel)] py-2 pl-10 pr-3 text-[10px] font-bold uppercase tracking-wide outline-none transition focus:border-[var(--color-brand)]/50 font-sans"
          />
        </label>
      </div>

      {hireMessage && (
        <p className="rounded border border-[var(--color-brand)]/30 bg-[var(--color-brand)]/10 px-3 py-2 text-xs text-[var(--color-brand)]">
          {hireMessage}
        </p>
      )}

      <MarketPanel
        title="Mercado de profissionais"
        action={
          <div className="flex items-center gap-2">
            <UserSearch className="size-4 text-[var(--color-brand)]" aria-hidden />
            <span className="text-[10px] font-medium text-[var(--color-muted)]">
              {filteredListings.length} candidatos disponíveis
            </span>
          </div>
        }
      >
        <div className="overflow-x-auto">
          <table className="min-w-[880px] w-full border-collapse text-left font-sans">
            <thead className="sticky top-0 z-10 bg-[var(--color-panel-high)]">
              <tr className="border-b border-[var(--color-edge)]/60 text-[9px] font-bold uppercase tracking-wide text-[var(--color-muted)]">
                <th className="px-3 py-3">Nome</th>
                <th className="px-3 py-3">Cargo</th>
                <th className="px-3 py-3">Nacionalidade</th>
                <th className="px-3 py-3 text-center">Atributos</th>
                <th className="px-3 py-3">Contrato</th>
                <th className="px-3 py-3">Salário</th>
                <th className="px-3 py-3 text-right">Ações</th>
              </tr>
            </thead>
            <tbody>
              {pageListings.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-3 py-10 text-center text-sm text-[var(--color-muted)]"
                  >
                    Nenhum profissional encontrado com os filtros atuais.
                  </td>
                </tr>
              ) : (
                pageListings.map((listing) => {
                  const hireCheck = canHireStaffListing(staff, listing, clubSize)
                  const stars = getStaffStarCount(listing.attributes)

                  return (
                    <tr
                      key={listing.id}
                      className="border-b border-[var(--color-edge)]/30 transition hover:bg-[var(--color-brand)]/5"
                    >
                      <td className="px-3 py-3 text-sm font-bold text-[var(--color-ink)]">
                        {listing.name}
                      </td>
                      <td className={`px-3 py-3 text-xs font-semibold ${getStaffRoleToneClass(listing.role)}`}>
                        {getStaffRoleLabel(listing.role)}
                      </td>
                      <td className="px-3 py-3">
                        <NationalityBadge
                          code={listing.nationalityCode}
                          label={listing.nationalityLabel}
                        />
                      </td>
                      <td className="px-3 py-3">
                        <StaffStarRating stars={stars} />
                      </td>
                      <td className="px-3 py-3 text-xs text-[var(--color-muted)]">
                        {formatStaffContractLabel(listing.contractYears)}
                      </td>
                      <td className="px-3 py-3 text-xs font-bold tabular-nums text-[var(--color-ink)]">
                        {formatStaffMonthlySalary(listing.salary)}
                      </td>
                      <td className="px-3 py-3">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            title="Ver detalhes (em breve)"
                            className="rounded p-1.5 text-[var(--color-brand)] transition hover:bg-[var(--color-panel-high)]"
                          >
                            <Eye className="size-4" aria-hidden />
                          </button>
                          <button
                            type="button"
                            disabled={!hireCheck.allowed}
                            title={hireCheck.reason ?? 'Contratar profissional'}
                            onClick={() => handleHire(listing.id)}
                            className="rounded bg-[var(--color-brand)] px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-[var(--color-on-brand,#1a1200)] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            Contratar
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

        {filteredListings.length > MARKET_STAFF_PAGE_SIZE && (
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
