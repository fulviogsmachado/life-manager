import { useMemo, useState } from 'react'
import { CalendarDays, Lightbulb, UserRound } from 'lucide-react'
import {
  INDIVIDUAL_FOCUS_OPTIONS,
  TRAINING_INTENSITY_OPTIONS,
  TRAINING_SESSION_OPTIONS,
  getTrainingSessionOption,
} from '../../data/trainingConfig'
import {
  comparePlayersByPosition,
} from '../../logic/squadDisplay'
import {
  deriveTrainingStaffTip,
  estimateWeeklyTrainingLoad,
  getAverageSquadCondition,
  getAverageSquadEnergy,
  getMatchWeekdayIndex,
  getRecommendedIndividualFocus,
  getStaffTrainingQuality,
  getWeekdayIndex,
  getWeekdayLabel,
} from '../../logic/trainingDisplay'
import { getLineupSlotIndex } from '../../logic/squadTacticsDisplay'
import { useGameStore } from '../../stores/gameStore'
import type { TrainingSessionType } from '../../types/training.types'
import { PositionBadge, SquadPanel, SquadStatPill } from './SquadWidgets'

const SESSION_TONE_CLASSES = {
  neutral: 'border-[var(--color-edge)] bg-[var(--color-panel)] text-[var(--color-muted)]',
  brand: 'border-[var(--color-brand)]/35 bg-[var(--color-brand)]/10 text-[var(--color-brand)]',
  warn: 'border-[var(--color-warn)]/35 bg-[var(--color-warn)]/10 text-[var(--color-warn)]',
  good: 'border-[var(--color-good)]/35 bg-[var(--color-good)]/10 text-[var(--color-good)]',
  secondary:
    'border-[var(--color-secondary)]/35 bg-[var(--color-secondary)]/10 text-[#fdba74]',
} as const

function SessionBadge({ type }: { type: TrainingSessionType }) {
  const option = getTrainingSessionOption(type)
  return (
    <span
      className={`inline-flex rounded px-2 py-0.5 text-[9px] font-bold uppercase ${SESSION_TONE_CLASSES[option.tone]}`}
    >
      {option.shortLabel}
    </span>
  )
}

export function SquadTrainingView() {
  const squad = useGameStore((state) => state.squad)
  const staff = useGameStore((state) => state.staff)
  const lineup = useGameStore((state) => state.lineup)
  const currentDay = useGameStore((state) => state.currentDay)
  const nextMatch = useGameStore((state) => state.nextMatch)
  const clubTraining = useGameStore((state) => state.clubTraining)
  const setTrainingDay = useGameStore((state) => state.setTrainingDay)
  const setTrainingIntensity = useGameStore((state) => state.setTrainingIntensity)
  const setPlayerTrainingFocus = useGameStore((state) => state.setPlayerTrainingFocus)

  const [selectedDayIndex, setSelectedDayIndex] = useState<number | null>(null)

  const currentWeekday = getWeekdayIndex(currentDay)
  const matchWeekday = getMatchWeekdayIndex(nextMatch?.day ?? null, currentDay)
  const activeDayIndex = selectedDayIndex ?? currentWeekday

  const weeklyLoad = useMemo(() => estimateWeeklyTrainingLoad(clubTraining), [clubTraining])
  const averageCondition = useMemo(() => getAverageSquadCondition(squad), [squad])
  const averageEnergy = useMemo(() => getAverageSquadEnergy(squad), [squad])
  const staffQuality = useMemo(() => getStaffTrainingQuality(staff), [staff])

  const staffTip = useMemo(
    () =>
      deriveTrainingStaffTip(
        staff,
        clubTraining,
        nextMatch?.day ?? null,
        currentDay,
      ),
    [staff, clubTraining, nextMatch, currentDay],
  )

  const sortedPlayers = useMemo(() => [...squad].sort(comparePlayersByPosition), [squad])
  const activeSession = clubTraining.weeklySchedule[activeDayIndex] ?? 'rest'
  const activeSessionOption = getTrainingSessionOption(activeSession)

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3">
        <SquadStatPill label="Carga semanal" value={`${weeklyLoad}%`} />
        <SquadStatPill label="Condição média" value={`${averageCondition}%`} />
        <SquadStatPill label="Energia média" value={`${averageEnergy}%`} />
        <SquadStatPill label="Qualidade da comissão" value={`${staffQuality}/100`} />
      </div>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.7fr)_minmax(280px,1fr)]">
        <SquadPanel title="Semana de treino">
          <div className="space-y-4 p-3 md:p-4">
            <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
              {clubTraining.weeklySchedule.map((session, dayIndex) => {
                const isToday = dayIndex === currentWeekday
                const isMatchDay = dayIndex === matchWeekday
                const isSelected = dayIndex === activeDayIndex

                return (
                  <button
                    key={dayIndex}
                    type="button"
                    onClick={() => setSelectedDayIndex(dayIndex)}
                    className={`rounded-lg border px-1.5 py-2 text-left transition sm:px-2 ${
                      isSelected
                        ? 'border-[var(--color-brand)]/50 bg-[var(--color-brand)]/10'
                        : 'border-[var(--color-edge)]/60 bg-[var(--color-panel)] hover:border-[var(--color-brand)]/25'
                    } ${isToday ? 'ring-1 ring-[var(--color-brand)]/30' : ''}`}
                  >
                    <p className="text-[9px] font-bold uppercase tracking-wide text-[var(--color-muted)]">
                      {getWeekdayLabel(dayIndex)}
                    </p>
                    <div className="mt-1.5">
                      <SessionBadge type={session} />
                    </div>
                    {isMatchDay && (
                      <p className="mt-1 text-[8px] font-bold uppercase text-[var(--color-secondary)]">
                        Jogo
                      </p>
                    )}
                    {isToday && (
                      <p className="mt-1 text-[8px] font-bold uppercase text-[var(--color-brand)]">
                        Hoje
                      </p>
                    )}
                  </button>
                )
              })}
            </div>

            <div className="rounded-lg border border-[var(--color-edge)]/60 bg-[var(--color-panel-high)] p-3">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wide text-[var(--color-muted)]">
                    {getWeekdayLabel(activeDayIndex)}
                  </p>
                  <p className="mt-1 text-sm font-semibold text-[var(--color-ink)]">
                    {activeSessionOption.label}
                  </p>
                  <p className="mt-1 text-[11px] text-[var(--color-muted-variant)]">
                    {activeSessionOption.description}
                  </p>
                </div>
                <label className="min-w-[160px] flex-1">
                  <span className="mb-1 block text-[9px] font-bold uppercase tracking-wide text-[var(--color-muted)]">
                    Tipo de treino
                  </span>
                  <select
                    value={activeSession}
                    onChange={(event) =>
                      setTrainingDay(activeDayIndex, event.target.value as TrainingSessionType)
                    }
                    className="w-full rounded border border-[var(--color-edge)] bg-[var(--color-panel)] px-2 py-1.5 text-xs text-[var(--color-ink)] outline-none focus:border-[var(--color-brand)]/50"
                  >
                    {TRAINING_SESSION_OPTIONS.map((option) => (
                      <option key={option.id} value={option.id}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </div>
          </div>
        </SquadPanel>

        <div className="space-y-4">
          <SquadPanel title="Intensidade">
            <div className="grid gap-2 p-3">
              {TRAINING_INTENSITY_OPTIONS.map((option) => {
                const isActive = clubTraining.intensity === option.id
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => setTrainingIntensity(option.id)}
                    className={`rounded-lg border px-3 py-2 text-left transition ${
                      isActive
                        ? 'border-[var(--color-brand)]/50 bg-[var(--color-brand)]/10'
                        : 'border-[var(--color-edge)]/60 bg-[var(--color-panel)] hover:border-[var(--color-brand)]/25'
                    }`}
                  >
                    <p className="text-xs font-semibold text-[var(--color-ink)]">{option.label}</p>
                    <p className="mt-0.5 text-[10px] text-[var(--color-muted)]">
                      {option.description}
                    </p>
                  </button>
                )
              })}
            </div>
          </SquadPanel>

          <SquadPanel title="Dicas da comissão">
            <div className="space-y-3 p-3 md:p-4">
              <div className="flex items-start gap-3">
                <div className="rounded-lg border border-[var(--color-brand)]/25 bg-[var(--color-brand)]/10 p-2 text-[var(--color-brand)]">
                  <Lightbulb className="size-4" aria-hidden />
                </div>
                <div>
                  <p className="text-xs font-semibold text-[var(--color-ink)]">{staffTip.author}</p>
                  <p className="text-[10px] uppercase tracking-wide text-[var(--color-muted)]">
                    {staffTip.roleLabel}
                  </p>
                </div>
              </div>
              <p className="text-sm leading-relaxed text-[var(--color-muted-variant)]">
                {staffTip.message}
              </p>
              {nextMatch && (
                <div className="flex items-center gap-2 rounded-lg border border-[var(--color-edge)]/50 bg-[var(--color-panel)] px-3 py-2 text-[10px] text-[var(--color-muted)]">
                  <CalendarDays className="size-3.5 shrink-0 text-[var(--color-brand)]" aria-hidden />
                  Próximo jogo agendado para daqui a {nextMatch.day - currentDay} dia
                  {nextMatch.day - currentDay === 1 ? '' : 's'}.
                </div>
              )}
            </div>
          </SquadPanel>
        </div>
      </div>

      <SquadPanel
        title="Treino individual"
        action={
          <span className="inline-flex items-center gap-1 text-[10px] text-[var(--color-muted)]">
            <UserRound className="size-3.5" aria-hidden />
            Foco extra por jogador
          </span>
        }
      >
        <div className="overflow-x-auto">
          <table className="border-collapse text-left font-sans">
            <thead>
              <tr className="border-b border-[var(--color-edge)]/60 text-[9px] font-bold uppercase tracking-wide text-[var(--color-muted)]">
                <th className="px-3 py-2">Jogador</th>
                <th className="px-3 py-2">Pos</th>
                <th className="px-3 py-2">Status</th>
                <th className="min-w-[180px] px-3 py-2">Foco individual</th>
                <th className="px-3 py-2">Sugestão</th>
              </tr>
            </thead>
            <tbody>
              {sortedPlayers.map((player) => {
                const slotIndex = getLineupSlotIndex(lineup, player.id)
                const isStarter = slotIndex >= 0
                const focus = clubTraining.individualFocus[player.id] ?? 'none'
                const recommendation = getRecommendedIndividualFocus(player)
                const recommendationLabel =
                  INDIVIDUAL_FOCUS_OPTIONS.find((option) => option.id === recommendation)?.label ??
                  'Sem foco extra'

                return (
                  <tr
                    key={player.id}
                    className="border-b border-[var(--color-edge)]/30 transition hover:bg-white/[0.02]"
                  >
                    <td className="whitespace-nowrap px-3 py-2 text-xs font-medium text-[var(--color-ink)]">
                      {player.name}
                    </td>
                    <td className="px-3 py-2">
                      <PositionBadge position={player.position} />
                    </td>
                    <td className="px-3 py-2">
                      <span
                        className={`inline-flex rounded px-2 py-0.5 text-[9px] font-bold uppercase ${
                          isStarter
                            ? 'bg-[var(--color-brand)]/15 text-[var(--color-brand)]'
                            : 'bg-[var(--color-panel)] text-[var(--color-muted)]'
                        }`}
                      >
                        {isStarter ? 'Titular' : 'Reserva'}
                      </span>
                    </td>
                    <td className="px-3 py-2">
                      <select
                        value={focus}
                        onChange={(event) =>
                          setPlayerTrainingFocus(
                            player.id,
                            event.target.value as typeof focus,
                          )
                        }
                        className="w-full min-w-[160px] rounded border border-[var(--color-edge)] bg-[var(--color-panel)] px-2 py-1 text-[11px] text-[var(--color-ink)] outline-none focus:border-[var(--color-brand)]/50"
                      >
                        {INDIVIDUAL_FOCUS_OPTIONS.map((option) => (
                          <option key={option.id} value={option.id}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="whitespace-nowrap px-3 py-2 text-[10px] text-[var(--color-muted)]">
                      {recommendationLabel}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </SquadPanel>
    </div>
  )
}
