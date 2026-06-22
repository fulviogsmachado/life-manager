import { useMemo, useState } from 'react'
import { Filter, Search, Stethoscope } from 'lucide-react'
import {
  PLAYER_ATTRIBUTE_ABBR,
  PLAYER_ATTRIBUTE_KEYS,
  PLAYER_ATTRIBUTE_LABELS,
} from '../../data/playerAttributeLabels'
import {
  deriveMedicalCases,
  derivePlayerContract,
  derivePlayerMorale,
  filterPlayersBySearch,
  formatWeeklyWage,
  getHighlightedAttributeKeys,
  getPlayerNationalityCode,
  getSquadSummary,
  isAttributeMutedForPlayer,
  sortPlayersForTable,
} from '../../logic/squadDisplay'
import { formatMoney } from '../../logic/progression'
import { useGameStore } from '../../stores/gameStore'
import {
  MoraleBadge,
  PositionBadge,
  SquadGhostAction,
  SquadPanel,
  SquadStatPill,
  SquadSummaryCard,
} from './SquadWidgets'

const PAGE_SIZE = 10
const FIXED_COLUMN_COUNT = 4
const TRAILING_COLUMN_COUNT = 3
const TABLE_COLUMN_COUNT =
  FIXED_COLUMN_COUNT + PLAYER_ATTRIBUTE_KEYS.length + TRAILING_COLUMN_COUNT

export function SquadElencoView() {
  const squad = useGameStore((state) => state.squad)
  const lineup = useGameStore((state) => state.lineup)
  const currentDay = useGameStore((state) => state.currentDay)
  const currentClub = useGameStore((state) => state.currentClub)

  const [searchQuery, setSearchQuery] = useState('')
  const [page, setPage] = useState(1)

  const filteredPlayers = useMemo(() => {
    return sortPlayersForTable(filterPlayersBySearch(squad, searchQuery))
  }, [squad, searchQuery])

  const totalPages = Math.max(1, Math.ceil(filteredPlayers.length / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages)
  const pagePlayers = filteredPlayers.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  )

  const summary = useMemo(
    () => getSquadSummary(squad, currentDay, currentClub?.size ?? null),
    [squad, currentDay, currentClub?.size],
  )

  const medicalCases = useMemo(() => deriveMedicalCases(squad), [squad])

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-3">
          <SquadStatPill label="Total de jogadores" value={String(summary.totalPlayers)} />
          <SquadStatPill label="Idade média" value={summary.averageAge.toFixed(1)} />
          <SquadStatPill label="Overall médio" value={summary.averageOverall.toFixed(1)} />
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            className="rounded-md border border-[var(--color-edge)] p-2 text-[var(--color-muted)] transition hover:border-[var(--color-brand)]/40 hover:text-[var(--color-brand)]"
            title="Filtros avançados em breve"
            aria-label="Filtros"
          >
            <Filter className="size-4" />
          </button>
          <label className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[var(--color-muted)]" />
            <input
              type="search"
              value={searchQuery}
              onChange={(event) => {
                setSearchQuery(event.target.value)
                setPage(1)
              }}
              placeholder="Buscar jogador..."
              className="w-56 rounded-md border border-[var(--color-edge)] bg-[var(--color-panel)] py-2 pl-9 pr-3 text-sm outline-none transition focus:border-[var(--color-brand)]/50 font-sans"
            />
          </label>
        </div>
      </div>

      <SquadPanel title="Elenco do clube">
        <div className="overflow-x-auto">
          <table className="min-w-[1680px] w-full">
            <thead>
              <tr className="border-b border-[var(--color-edge)] bg-[var(--color-panel)]/60">
                <th className="type-section-title sticky left-0 z-10 bg-[var(--color-panel-high)] px-3 py-3 pl-4 text-left text-[var(--color-muted)]">
                  Pos
                </th>
                <th className="type-section-title sticky left-12 z-10 min-w-[160px] bg-[var(--color-panel-high)] px-3 py-3 text-left text-[var(--color-muted)]">
                  Jogador
                </th>
                <th className="type-section-title px-2 py-3 text-left text-[var(--color-muted)]">
                  Nat
                </th>
                <th className="type-section-title px-2 py-3 text-left text-[var(--color-muted)]">
                  Idade
                </th>
                {PLAYER_ATTRIBUTE_KEYS.map((key) => (
                  <th
                    key={key}
                    title={PLAYER_ATTRIBUTE_LABELS[key]}
                    className="type-section-title px-2 py-3 text-center text-[var(--color-muted)]"
                  >
                    {PLAYER_ATTRIBUTE_ABBR[key]}
                  </th>
                ))}
                <th className="type-section-title min-w-[108px] px-2 py-3 text-left text-[var(--color-muted)]">
                  Contrato
                </th>
                <th className="type-section-title px-2 py-3 text-left text-[var(--color-muted)]">
                  Moral
                </th>
                <th className="type-section-title px-2 py-3 pr-4 text-right text-[var(--color-muted)]" />
              </tr>
            </thead>
            <tbody>
              {pagePlayers.length === 0 ? (
                <tr>
                  <td
                    colSpan={TABLE_COLUMN_COUNT}
                    className="type-body-sm px-4 py-8 text-center font-sans text-[var(--color-muted)]"
                  >
                    Nenhum jogador encontrado.
                  </td>
                </tr>
              ) : (
                pagePlayers.map((player, rowIndex) => {
                  const attributes = player.attributes
                  const contract = derivePlayerContract(player, currentDay)
                  const isStarter = lineup.includes(player.id)
                  const morale = derivePlayerMorale(player, isStarter)
                  const highlighted = new Set(
                    getHighlightedAttributeKeys(attributes, player.position),
                  )

                  return (
                    <tr
                      key={player.id}
                      className={`border-b border-[var(--color-edge)]/50 transition hover:border-l-2 hover:border-l-[var(--color-brand)] hover:bg-white/[0.02] ${
                        rowIndex % 2 === 1 ? 'bg-white/[0.015]' : ''
                      }`}
                    >
                      <td className="sticky left-0 z-[1] bg-[var(--color-panel-2)] px-3 py-2.5 pl-4">
                        <PositionBadge position={player.position} />
                      </td>
                      <td className="sticky left-12 z-[1] min-w-[160px] bg-[var(--color-panel-2)] px-3 py-2.5">
                        <p className="type-body-medium font-sans">{player.name}</p>
                        <p className="type-caption text-[var(--color-muted)]">OVR {player.overall}</p>
                      </td>
                      <td className="type-caption px-2 py-2.5 font-sans text-[var(--color-muted-variant)]">
                        {getPlayerNationalityCode(player)}
                      </td>
                      <td className="type-body-sm px-2 py-2.5 tabular-nums font-sans">{player.age}</td>
                      {PLAYER_ATTRIBUTE_KEYS.map((key) => {
                        const muted = isAttributeMutedForPlayer(player.position, key)
                        const highlightedCell = highlighted.has(key)

                        return (
                          <td
                            key={key}
                            title={PLAYER_ATTRIBUTE_LABELS[key]}
                            className={`px-2 py-2.5 text-center text-xs tabular-nums font-sans ${
                              highlightedCell
                                ? 'font-semibold text-[var(--color-brand)]'
                                : muted
                                  ? 'text-[var(--color-muted)]/50'
                                  : 'text-[var(--color-muted-variant)]'
                            }`}
                          >
                            {attributes[key]}
                          </td>
                        )
                      })}
                      <td className="px-2 py-2.5 font-sans">
                        <p className="type-caption text-[var(--color-muted)]">
                          {contract.endYear} · {contract.yearsLeft}a
                        </p>
                        <p className="type-caption font-medium text-[var(--color-brand)]">
                          {formatWeeklyWage(contract.weeklyWage)}
                        </p>
                      </td>
                      <td className="px-2 py-2.5">
                        <MoraleBadge label={morale.label} tone={morale.tone} />
                      </td>
                      <td className="px-2 py-2.5 pr-4">
                        <div className="flex flex-wrap justify-end gap-1">
                          <SquadGhostAction label="Vender" />
                          <SquadGhostAction label="Emprestar" />
                          <SquadGhostAction label="Renovar" />
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--color-edge)] px-4 py-3 font-sans">
          <p className="type-caption text-[var(--color-muted)]">
            Mostrando {pagePlayers.length} de {filteredPlayers.length} jogadores
          </p>
          <div className="flex items-center gap-1">
            {Array.from({ length: totalPages }, (_, index) => index + 1).map((pageNumber) => (
              <button
                key={pageNumber}
                type="button"
                onClick={() => setPage(pageNumber)}
                className={`min-w-8 rounded px-2 py-1 text-sm transition ${
                  pageNumber === currentPage
                    ? 'bg-[var(--color-brand)] font-semibold text-[var(--color-brand-container)]'
                    : 'text-[var(--color-muted)] hover:bg-[var(--color-panel)] hover:text-[var(--color-ink)]'
                }`}
              >
                {pageNumber}
              </button>
            ))}
          </div>
        </div>
      </SquadPanel>

      <div className="grid gap-4 lg:grid-cols-3">
        <SquadSummaryCard
          title="Orçamento salarial"
          value={`${formatMoney(summary.totalWeeklyWages * 4)} / mês`}
          progress={{
            percent: summary.wageBudgetUsedPercent,
            label: 'Utilizado',
          }}
        />
        <SquadSummaryCard
          title="Moral do elenco"
          value={summary.moraleLabel}
          description="Humor médio do grupo com base no desempenho recente e status no time."
        />
        <div className="rounded-lg border border-[var(--color-edge)] bg-[var(--color-panel-2)] p-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="type-section-title text-[var(--color-muted)]">Departamento médico</p>
              <p className="type-stat-lg mt-2 text-[var(--color-brand)]">
                {medicalCases.length} jogador{medicalCases.length === 1 ? '' : 'es'}
              </p>
            </div>
            <Stethoscope className="size-5 text-[var(--color-muted)]" aria-hidden />
          </div>
          {medicalCases.length === 0 ? (
            <p className="type-body-sm mt-3 font-sans text-[var(--color-muted-variant)]">
              Nenhum atleta em tratamento no momento.
            </p>
          ) : (
            <ul className="mt-3 space-y-2 font-sans">
              {medicalCases.map((entry) => (
                <li key={entry.playerId} className="type-body-sm text-[var(--color-muted-variant)]">
                  {entry.playerName}{' '}
                  <span className="text-[var(--color-warn)]">({entry.weeksOut} sem.)</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}
