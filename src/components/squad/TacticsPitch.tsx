import type { DragEvent } from 'react'
import { getFormationById, type FormationId } from '../../data/formations'
import { POSITION_LABELS } from '../../data/positionLabels'
import {
  decodeTacticsDragPayload,
  encodeTacticsDragPayload,
  getPitchPlayerCaption,
  getPitchSlotPositions,
  getPlayerShirtNumber,
  TACTICS_DRAG_MIME,
  type PitchViewMode,
  type TacticsDragPayload,
} from '../../logic/squadTacticsDisplay'
import type { Player } from '../../types'

interface TacticsPitchProps {
  formationId: FormationId
  lineup: (string | null)[]
  squad: Player[]
  viewMode: PitchViewMode
  selectedSlotIndex: number | null
  dragOverSlotIndex: number | null
  onSlotSelect: (slotIndex: number) => void
  onSlotDrop: (targetSlotIndex: number, payload: TacticsDragPayload) => void
  onDragOverSlot: (slotIndex: number | null) => void
}

function PitchPlayerNode({
  slotIndex,
  player,
  positionLabel,
  isGoalkeeper,
  isSelected,
  onSelect,
  onDragStart,
  onDragEnd,
  onDragOver,
  onDrop,
}: {
  slotIndex: number
  player?: Player
  positionLabel: string
  isGoalkeeper: boolean
  isSelected: boolean
  onSelect: () => void
  onDragStart: (event: DragEvent<HTMLButtonElement>) => void
  onDragEnd: () => void
  onDragOver: (event: DragEvent<HTMLButtonElement>) => void
  onDrop: (event: DragEvent<HTMLButtonElement>) => void
}) {
  const shirtNumber = player ? getPlayerShirtNumber(player.id, slotIndex) : null

  return (
    <button
      type="button"
      draggable={Boolean(player)}
      onClick={onSelect}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      onDragOver={onDragOver}
      onDrop={onDrop}
            className="group flex flex-col items-center gap-1 outline-none transition"
      title={
        player
          ? `${player.name} (${positionLabel})`
          : `Slot vazio — ${positionLabel}`
      }
    >
      <span
        className={`flex size-9 items-center justify-center rounded-full border-2 text-xs font-bold transition ${
          isSelected
            ? 'border-white bg-[var(--color-brand)] text-[var(--color-brand-container)] shadow-[0_0_18px_rgba(245,158,11,0.65)]'
            : player
              ? isGoalkeeper
                ? 'border-white bg-[var(--color-secondary)] text-white shadow-[0_0_15px_rgba(245,158,11,0.4)]'
                : 'border-white bg-[var(--color-brand)] text-[var(--color-brand-container)] shadow-[0_0_15px_rgba(245,158,11,0.4)]'
              : 'border-dashed border-white/35 bg-black/25 text-white/40'
        } ${player ? 'cursor-grab active:cursor-grabbing' : ''}`}
      >
        {shirtNumber ?? '—'}
      </span>
      <span className="max-w-[5.75rem] text-center text-[7px] font-bold leading-tight text-white">
        {player ? getPitchPlayerCaption(player) : 'Vazio'}
      </span>
    </button>
  )
}

export function TacticsPitch({
  formationId,
  lineup,
  squad,
  viewMode,
  selectedSlotIndex,
  dragOverSlotIndex,
  onSlotSelect,
  onSlotDrop,
  onDragOverSlot,
}: TacticsPitchProps) {
  const formation = getFormationById(formationId)
  const squadById = new Map(squad.map((entry) => [entry.id, entry]))
  const layout = getPitchSlotPositions(formationId, viewMode)

  const handleDragStart =
    (slotIndex: number, playerId: string | null) =>
    (event: DragEvent<HTMLButtonElement>) => {
      if (!playerId) {
        event.preventDefault()
        return
      }

      event.dataTransfer.effectAllowed = 'move'
      event.dataTransfer.setData(
        TACTICS_DRAG_MIME,
        encodeTacticsDragPayload({ source: 'slot', slotIndex, playerId }),
      )
    }

  const handleDragOver =
    (slotIndex: number) => (event: DragEvent<HTMLButtonElement>) => {
      event.preventDefault()
      event.dataTransfer.dropEffect = 'move'
      onDragOverSlot(slotIndex)
    }

  const handleDrop =
    (slotIndex: number) => (event: DragEvent<HTMLButtonElement>) => {
      event.preventDefault()
      onDragOverSlot(null)

      const payload = decodeTacticsDragPayload(event.dataTransfer.getData(TACTICS_DRAG_MIME))
      if (!payload) return
      onSlotDrop(slotIndex, payload)
    }

  return (
    <div className="tactics-pitch relative mx-auto aspect-[3/4] h-full max-h-full w-auto max-w-[min(100%,340px)] overflow-hidden rounded-xl border-2 border-white/20 shadow-2xl">
      <div className="absolute inset-4 rounded-sm border-2 border-white/20" />
      <div className="absolute left-1/2 top-4 h-24 w-48 -translate-x-1/2 border-x-2 border-b-2 border-white/20" />
      <div className="absolute bottom-4 left-1/2 h-24 w-48 -translate-x-1/2 border-x-2 border-t-2 border-white/20" />
      <div className="absolute inset-x-0 top-1/2 h-0.5 -translate-y-1/2 bg-white/20" />
      <div className="absolute left-1/2 top-1/2 size-32 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white/20" />

      {formation.slots.map((slot, index) => {
        const playerId = lineup[index]
        const player = playerId ? squadById.get(playerId) : undefined
        const pos = layout[index] ?? { x: 50, y: 50 }

        return (
          <div
            key={`${slot.position}-${index}`}
            className={`absolute -translate-x-1/2 -translate-y-1/2 transition ${
              dragOverSlotIndex === index ? 'scale-110' : ''
            }`}
            style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
          >
            <PitchPlayerNode
              slotIndex={index}
              player={player}
              positionLabel={POSITION_LABELS[slot.position]}
              isGoalkeeper={slot.position === 'goalkeeper'}
              isSelected={selectedSlotIndex === index}
              onSelect={() => onSlotSelect(index)}
              onDragStart={handleDragStart(index, playerId)}
              onDragEnd={() => onDragOverSlot(null)}
              onDragOver={handleDragOver(index)}
              onDrop={handleDrop(index)}
            />
          </div>
        )
      })}
    </div>
  )
}
