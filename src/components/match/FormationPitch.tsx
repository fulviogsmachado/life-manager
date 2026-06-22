import { getFormationById, type FormationId } from '../../data/formations'
import { POSITION_LABELS } from '../../data/positionLabels'
import type { Player } from '../../types'

/** Posições relativas no campo (0–100) para desenho simples da formação. */
const SLOT_LAYOUT: Record<string, { x: number; y: number }[]> = {
  '4-3-3': [
    { x: 50, y: 88 },
    { x: 82, y: 68 },
    { x: 62, y: 72 },
    { x: 38, y: 72 },
    { x: 18, y: 68 },
    { x: 50, y: 52 },
    { x: 68, y: 48 },
    { x: 32, y: 48 },
    { x: 78, y: 28 },
    { x: 22, y: 28 },
    { x: 50, y: 18 },
  ],
  '4-4-2': [
    { x: 50, y: 88 },
    { x: 82, y: 68 },
    { x: 62, y: 72 },
    { x: 38, y: 72 },
    { x: 18, y: 68 },
    { x: 82, y: 42 },
    { x: 62, y: 48 },
    { x: 38, y: 48 },
    { x: 18, y: 42 },
    { x: 62, y: 20 },
    { x: 38, y: 20 },
  ],
}

interface FormationPitchProps {
  formationId: FormationId
  lineup: (string | null)[]
  squad: Player[]
  onSlotClick?: (slotIndex: number) => void
  highlightPlayerId?: string | null
}

export function FormationPitch({
  formationId,
  lineup,
  squad,
  onSlotClick,
  highlightPlayerId,
}: FormationPitchProps) {
  const formation = getFormationById(formationId)
  const squadById = new Map(squad.map((player) => [player.id, player]))
  const layout = SLOT_LAYOUT[formationId] ?? SLOT_LAYOUT['4-3-3']

  return (
    <div className="relative aspect-[3/4] w-full overflow-hidden rounded-lg border border-[var(--color-edge)] bg-[var(--color-good)]/10">
      <div className="absolute inset-0 bg-[linear-gradient(transparent_49%,var(--color-edge)_50%,transparent_51%)] opacity-30" />
      <div className="absolute inset-x-[15%] top-1/2 h-16 -translate-y-1/2 rounded-full border border-[var(--color-edge)]/50" />

      {formation.slots.map((slot, index) => {
        const playerId = lineup[index]
        const player = playerId ? squadById.get(playerId) : undefined
        const pos = layout[index] ?? { x: 50, y: 50 }
        const highlighted = playerId !== null && playerId === highlightPlayerId

        return (
          <button
            key={`${slot.position}-${index}`}
            type="button"
            disabled={!onSlotClick}
            onClick={() => onSlotClick?.(index)}
            className={`absolute flex size-10 -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full border text-[10px] font-semibold transition ${
              highlighted
                ? 'border-[var(--color-brand)] bg-[var(--color-brand)]/30 text-[var(--color-brand)]'
                : player
                  ? 'border-[var(--color-edge)] bg-[var(--color-panel)] text-[var(--color-ink)] hover:border-[var(--color-brand)]'
                  : 'border-dashed border-[var(--color-muted)] bg-[var(--color-panel-2)] text-[var(--color-muted)]'
            } ${onSlotClick ? 'cursor-pointer' : 'cursor-default'}`}
            style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
            title={player ? `${player.name} (${POSITION_LABELS[player.position]})` : 'Vazio'}
          >
            {player ? player.overall : '—'}
          </button>
        )
      })}
    </div>
  )
}
