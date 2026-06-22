import {
  comparePlayersByPosition,
  derivePlayerMorale,
  getPositionAbbreviation,
} from '../../logic/squadDisplay'
import {
  derivePlayerCondition,
  derivePlayerEnergy,
  getLineupSlotIndex,
  getMoraleTableLabel,
  getPlayerShirtNumber,
} from '../../logic/squadTacticsDisplay'
import type { Player } from '../../types'

interface TacticsSquadTableProps {
  squad: Player[]
  lineup: (string | null)[]
  selectedPlayerId: string | null
  selectedSlotIndex: number | null
  onPlayerSelect: (playerId: string) => void
}

function EnergyBar({ value }: { value: number }) {
  const tone =
    value >= 70 ? 'bg-[var(--color-brand)]' : value >= 45 ? 'bg-[var(--color-warn)]' : 'bg-[var(--color-bad)]'

  return (
    <div className="flex items-center gap-1">
      <div className="h-1 w-10 shrink-0 overflow-hidden rounded-full bg-[var(--color-panel)]">
        <div className={`h-full rounded-full ${tone}`} style={{ width: `${value}%` }} />
      </div>
      <span className="text-[10px] tabular-nums text-[var(--color-muted)]">{value}%</span>
    </div>
  )
}

export function TacticsSquadTable({
  squad,
  lineup,
  selectedPlayerId,
  selectedSlotIndex,
  onPlayerSelect,
}: TacticsSquadTableProps) {
  const rows = squad.slice().sort(comparePlayersByPosition)

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden rounded-xl border border-[var(--color-edge)]/50 bg-[var(--color-panel-2)]">
      <div className="min-h-0 flex-1 overflow-auto">
        <table className="border-collapse text-left font-sans">
          <colgroup>
            <col className="w-7" />
            <col className="w-[1%]" />
            <col className="w-10" />
            <col className="w-[68px]" />
            <col className="w-12" />
            <col className="w-11" />
            <col className="w-[68px]" />
          </colgroup>
          <thead className="sticky top-0 z-10 bg-[var(--color-panel-high)]">
            <tr className="border-b border-[var(--color-edge)]/60 text-[10px] font-bold uppercase tracking-wide text-[var(--color-muted)]">
              <th className="px-1.5 py-1.5">#</th>
              <th className="whitespace-nowrap px-1.5 py-1.5 pr-2">Nome</th>
              <th className="px-1.5 py-1.5">Pos</th>
              <th className="px-1.5 py-1.5">Energia</th>
              <th className="px-1.5 py-1.5">Moral</th>
              <th className="px-1.5 py-1.5">Condição</th>
              <th className="px-1.5 py-1.5">Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((player, index) => {
              const slotIndex = getLineupSlotIndex(lineup, player.id)
              const isStarter = slotIndex >= 0
              const morale = derivePlayerMorale(player, isStarter)
              const energy = derivePlayerEnergy(player)
              const condition = derivePlayerCondition(player)
              const isSelected = selectedPlayerId === player.id
              const isSlotMatch = selectedSlotIndex !== null && slotIndex === selectedSlotIndex

              return (
                <tr
                  key={player.id}
                  className={`cursor-pointer border-b border-[var(--color-edge)]/30 transition hover:bg-white/[0.03] ${
                    isSelected || isSlotMatch ? 'bg-[var(--color-brand)]/10' : ''
                  }`}
                  onClick={() => onPlayerSelect(player.id)}
                >
                  <td className="px-1.5 py-1.5 text-[11px] font-bold tabular-nums text-[var(--color-brand)]">
                    {getPlayerShirtNumber(player.id, isStarter ? slotIndex : index + 12)}
                  </td>
                  <td className="max-w-[112px] truncate whitespace-nowrap px-1.5 py-1.5 pr-2 text-[11px] font-medium text-[var(--color-ink)]">
                    {player.name}
                  </td>
                  <td className="px-1.5 py-1.5 text-[11px] font-semibold uppercase text-[var(--color-muted)]">
                    {getPositionAbbreviation(player.position)}
                  </td>
                  <td className="px-1.5 py-1.5">
                    <EnergyBar value={energy} />
                  </td>
                  <td className="whitespace-nowrap px-1.5 py-1.5 text-[11px] text-[var(--color-ink)]">
                    {getMoraleTableLabel(morale)}
                  </td>
                  <td className="whitespace-nowrap px-1.5 py-1.5 text-[11px] tabular-nums text-[var(--color-muted)]">
                    {condition}%
                  </td>
                  <td className="px-1.5 py-1.5">
                    <span
                      className={`inline-flex rounded px-2 py-0.5 text-[10px] font-bold uppercase ${
                        isStarter
                          ? 'bg-[var(--color-brand)]/15 text-[var(--color-brand)]'
                          : 'bg-[var(--color-panel)] text-[var(--color-muted)]'
                      }`}
                    >
                      {isStarter ? 'Titular' : 'Reserva'}
                    </span>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
