import { useMemo, useState } from 'react'
import type { FormationId } from '../../data/formations'
import { updateSectorInstruction } from '../../logic/defaultTactics'
import { TacticsControlDeck } from './TacticsControlDeck'
import { TacticsMatchFooter } from './TacticsMatchFooter'
import { TacticsPitch } from './TacticsPitch'
import { TacticsSquadTable } from './TacticsSquadTable'
import {
  getTeamAverageFatigue,
  getTeamMoraleHeadline,
  PITCH_VIEW_OPTIONS,
  type PitchViewMode,
  type TacticsDragPayload,
} from '../../logic/squadTacticsDisplay'
import type { MarkingStyle, PlayStyle } from '../../types/tactics.types'
import { useGameStore } from '../../stores/gameStore'
import { Button } from '../ui/Button'
import { Wand2 } from 'lucide-react'

export function SquadTacticsView() {
  const coach = useGameStore((state) => state.coach)
  const squad = useGameStore((state) => state.squad)
  const lineup = useGameStore((state) => state.lineup)
  const currentClub = useGameStore((state) => state.currentClub)
  const currentDay = useGameStore((state) => state.currentDay)
  const nextMatch = useGameStore((state) => state.nextMatch)
  const clubTactics = useGameStore((state) => state.clubTactics)
  const updateClubTactics = useGameStore((state) => state.updateClubTactics)
  const assignPlayerToSlot = useGameStore((state) => state.assignPlayerToSlot)
  const swapLineupSlots = useGameStore((state) => state.swapLineupSlots)
  const autoFill = useGameStore((state) => state.autoFill)
  const isLineupComplete = useGameStore((state) => state.isLineupComplete())

  const [pitchView, setPitchView] = useState<PitchViewMode>('standard')
  const [selectedSlotIndex, setSelectedSlotIndex] = useState<number | null>(null)
  const [selectedPlayerId, setSelectedPlayerId] = useState<string | null>(null)
  const [dragOverSlotIndex, setDragOverSlotIndex] = useState<number | null>(null)

  const starters = useMemo(
    () =>
      lineup
        .map((id) => (id ? squad.find((player) => player.id === id) : undefined))
        .filter((player): player is NonNullable<typeof player> => Boolean(player)),
    [lineup, squad],
  )

  const averageFatigue = useMemo(() => getTeamAverageFatigue(starters), [starters])
  const teamMorale = useMemo(() => getTeamMoraleHeadline(squad), [squad])

  if (!coach || !currentClub) return null

  const clearSelection = () => {
    setSelectedSlotIndex(null)
    setSelectedPlayerId(null)
  }

  const handleFormationChange = (formationId: FormationId) => {
    updateClubTactics({ formation: formationId })
    clearSelection()
  }

  const handlePlayerSelect = (playerId: string) => {
    const slotIndex = lineup.findIndex((id) => id === playerId)

    if (selectedSlotIndex !== null) {
      assignPlayerToSlot(selectedSlotIndex, playerId)
      clearSelection()
      return
    }

    if (slotIndex >= 0) {
      setSelectedSlotIndex(slotIndex)
      setSelectedPlayerId(playerId)
      return
    }

    setSelectedPlayerId((current) => (current === playerId ? null : playerId))
    setSelectedSlotIndex(null)
  }

  const handleSlotSelect = (slotIndex: number) => {
    if (selectedPlayerId) {
      assignPlayerToSlot(slotIndex, selectedPlayerId)
      clearSelection()
      return
    }

    setSelectedSlotIndex((current) => (current === slotIndex ? null : slotIndex))
    setSelectedPlayerId(lineup[slotIndex])
  }

  const handleSlotDrop = (targetSlotIndex: number, payload: TacticsDragPayload) => {
    if (payload.source === 'bench') {
      assignPlayerToSlot(targetSlotIndex, payload.playerId)
    } else if (payload.source === 'slot' && payload.slotIndex !== targetSlotIndex) {
      swapLineupSlots(payload.slotIndex, targetSlotIndex)
    }
    clearSelection()
  }

  const handleAttackFocusChange = (instruction: string) => {
    const updated = updateSectorInstruction(clubTactics, 'attack', instruction)
    updateClubTactics({ sectorInstructions: updated.sectorInstructions })
  }

  const handleConfirm = () => {
    if (!isLineupComplete) autoFill()
    clearSelection()
  }

  return (
    <div className="flex h-full min-h-0 flex-col gap-3">
      <section className="grid min-h-0 flex-1 gap-4 overflow-hidden lg:grid-cols-[minmax(300px,42%)_minmax(0,1fr)]">
        <div className="flex min-h-0 flex-col">
          <div className="mb-2 flex shrink-0 items-center justify-between gap-2">
            <div>
              <h2 className="type-panel-title text-[var(--color-brand)]">Campo tático</h2>
              <p className="type-micro-label mt-0.5 text-[var(--color-muted)]">
                {currentClub.name}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-1">
              {PITCH_VIEW_OPTIONS.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setPitchView(option.id)}
                  className={`rounded-full px-2.5 py-1 text-[9px] font-bold uppercase transition ${
                    pitchView === option.id
                      ? 'bg-[var(--color-brand)] text-[var(--color-brand-container)]'
                      : 'bg-[var(--color-panel-high)] text-[var(--color-muted)]'
                  }`}
                >
                  {option.label}
                </button>
              ))}
              <Button variant="secondary" className="h-7 px-2 text-[9px]" onClick={() => autoFill()}>
                <Wand2 className="size-3" aria-hidden />
              </Button>
            </div>
          </div>

          <div className="flex min-h-0 flex-1 items-center justify-center py-1">
            <TacticsPitch
              formationId={clubTactics.formation}
              lineup={lineup}
              squad={squad}
              viewMode={pitchView}
              selectedSlotIndex={selectedSlotIndex}
              dragOverSlotIndex={dragOverSlotIndex}
              onSlotSelect={handleSlotSelect}
              onSlotDrop={handleSlotDrop}
              onDragOverSlot={setDragOverSlotIndex}
            />
          </div>

          <div className="mt-2 grid shrink-0 grid-cols-2 gap-2">
            <div className="rounded-lg border border-[var(--color-edge)]/40 bg-[var(--color-panel-2)] px-3 py-2">
              <p className="type-micro-label text-[var(--color-muted)]">Cansaço médio</p>
              <p className="text-sm font-bold text-[var(--color-brand)]">{averageFatigue}%</p>
            </div>
            <div className="rounded-lg border border-[var(--color-edge)]/40 bg-[var(--color-panel-2)] px-3 py-2">
              <p className="type-micro-label text-[var(--color-muted)]">Moral da equipe</p>
              <p className="text-sm font-bold text-[var(--color-brand)]">{teamMorale}</p>
            </div>
          </div>
        </div>

        <TacticsSquadTable
          squad={squad}
          lineup={lineup}
          selectedPlayerId={selectedPlayerId}
          selectedSlotIndex={selectedSlotIndex}
          onPlayerSelect={handlePlayerSelect}
        />
      </section>

      <TacticsControlDeck
        clubTactics={clubTactics}
        lineup={lineup}
        squad={squad}
        isLineupComplete={isLineupComplete}
        onFormationChange={handleFormationChange}
        onPlayStyleChange={(value: PlayStyle) => updateClubTactics({ playStyle: value })}
        onMarkingChange={(value: MarkingStyle) => updateClubTactics({ markingStyle: value })}
        onMentalityChange={(mentality) => updateClubTactics({ mentality })}
        onAttackFocusChange={handleAttackFocusChange}
        onConfirm={handleConfirm}
      />

      <TacticsMatchFooter
        currentDay={currentDay}
        currentClubId={currentClub.id}
        nextMatch={nextMatch}
      />
    </div>
  )
}
