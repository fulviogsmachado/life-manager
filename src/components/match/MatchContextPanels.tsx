import { Star } from 'lucide-react'
import {
  DEFENSIVE_LINE_OPTIONS,
  MARKING_STYLE_OPTIONS,
  MENTALITY_OPTIONS,
  PLAY_STYLE_OPTIONS,
  SECTOR_INSTRUCTION_OPTIONS,
  SECTOR_LABELS,
} from '../../data/tacticsLabels'
import { formatRating } from '../../logic/playerRatings'
import type { Player } from '../../types'
import type { MatchTactics } from '../../types/tactics.types'
import { Card } from '../ui/Card'

const selectClass =
  'w-full rounded border border-[var(--color-edge)] bg-[var(--color-panel-2)] px-1.5 py-1 text-[11px]'

function CompactSelect({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: string
  options: { value: string; label: string }[]
  onChange: (value: string) => void
}) {
  return (
    <label className="block space-y-0.5">
      <span className="text-[10px] text-[var(--color-muted)]">{label}</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={selectClass}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  )
}

/** Ao vivo — substituições + mentalidade + instruções compactas. */
export function LiveMatchActionsPanel({
  tactics,
  substitutionsLeft,
  onMentalityChange,
  onDefensiveLineChange,
  onPlayStyleChange,
  onMarkingStyleChange,
  onSectorInstructionChange,
}: {
  tactics: MatchTactics
  substitutionsLeft: number
  onMentalityChange: (value: MatchTactics['mentality']) => void
  onDefensiveLineChange: (value: MatchTactics['defensiveLine']) => void
  onPlayStyleChange: (value: MatchTactics['playStyle']) => void
  onMarkingStyleChange: (value: MatchTactics['markingStyle']) => void
  onSectorInstructionChange: (sector: 'attack' | 'midfield' | 'defense', value: string) => void
}) {
  return (
    <Card className="flex h-full min-h-0 flex-col overflow-y-auto p-2 sm:p-3">
      <h3 className="mb-2 shrink-0 text-[10px] font-semibold uppercase text-[var(--color-muted)]">
        Ações durante a partida
      </h3>
      <p className="mb-2 text-[10px] text-[var(--color-muted)]">
        Substituições via reservas ({substitutionsLeft} restantes)
      </p>
      <div className="grid grid-cols-2 gap-2">
        <CompactSelect
          label="Mentalidade"
          value={tactics.mentality}
          onChange={(value) => onMentalityChange(value as MatchTactics['mentality'])}
          options={MENTALITY_OPTIONS.map(([value, label]) => ({ value, label }))}
        />
        <CompactSelect
          label="Linha de defesa"
          value={tactics.defensiveLine}
          onChange={(value) => onDefensiveLineChange(value as MatchTactics['defensiveLine'])}
          options={DEFENSIVE_LINE_OPTIONS.map(([value, label]) => ({ value, label }))}
        />
        <CompactSelect
          label="Estilo de jogo"
          value={tactics.playStyle}
          onChange={(value) => onPlayStyleChange(value as MatchTactics['playStyle'])}
          options={PLAY_STYLE_OPTIONS.map(([value, label]) => ({ value, label }))}
        />
        <CompactSelect
          label="Marcação"
          value={tactics.markingStyle}
          onChange={(value) => onMarkingStyleChange(value as MatchTactics['markingStyle'])}
          options={MARKING_STYLE_OPTIONS.map(([value, label]) => ({ value, label }))}
        />
        {(['attack', 'midfield', 'defense'] as const).map((sector) => {
          const current =
            tactics.sectorInstructions.find((entry) => entry.sector === sector)?.instruction ??
            SECTOR_INSTRUCTION_OPTIONS[sector][0].value

          return (
            <CompactSelect
              key={sector}
              label={SECTOR_LABELS[sector]}
              value={current}
              onChange={(value) => onSectorInstructionChange(sector, value)}
              options={SECTOR_INSTRUCTION_OPTIONS[sector].map((option) => ({
                value: option.value,
                label: option.label,
              }))}
            />
          )
        })}
      </div>
    </Card>
  )
}

/** Intervalo — jogador parcial + ajustes táticos + subs rápidas. */
export function HalfTimeContextPanel({
  bestPlayer,
  bestRating,
  tactics,
  starters,
  bench,
  onMentalityChange,
  onDefensiveLineChange,
  onSectorInstructionChange,
  onSubstitute,
}: {
  bestPlayer: Player | null | undefined
  bestRating: number
  tactics: MatchTactics
  starters: Player[]
  bench: Player[]
  onMentalityChange: (value: MatchTactics['mentality']) => void
  onDefensiveLineChange: (value: MatchTactics['defensiveLine']) => void
  onSectorInstructionChange: (sector: 'attack' | 'midfield' | 'defense', value: string) => void
  onSubstitute: (outId: string, inId: string) => boolean
}) {
  return (
    <Card className="flex h-full min-h-0 flex-col overflow-y-auto p-2 sm:p-3">
      {bestPlayer ? (
        <div className="mb-3 rounded border border-[var(--color-brand)]/30 bg-[var(--color-brand)]/5 p-2">
          <div className="flex items-center gap-1.5 text-[var(--color-brand)]">
            <Star className="size-3.5" aria-hidden />
            <h3 className="text-[11px] font-semibold">Jogador da partida (parcial)</h3>
          </div>
          <p className="mt-1 text-sm font-medium">{bestPlayer.name}</p>
          <p className="text-[10px] text-[var(--color-muted)]">
            Nota {formatRating(bestRating)} · OVR {bestPlayer.overall}
          </p>
        </div>
      ) : (
        <p className="mb-3 text-[11px] text-[var(--color-muted)]">Sem destaque no 1º tempo.</p>
      )}

      <h3 className="mb-2 text-[10px] font-semibold uppercase text-[var(--color-muted)]">
        Ajustes no intervalo
      </h3>
      <div className="mb-3 grid grid-cols-2 gap-2">
        <CompactSelect
          label="Mentalidade"
          value={tactics.mentality}
          onChange={(value) => onMentalityChange(value as MatchTactics['mentality'])}
          options={MENTALITY_OPTIONS.map(([value, label]) => ({ value, label }))}
        />
        <CompactSelect
          label="Linha de defesa"
          value={tactics.defensiveLine}
          onChange={(value) => onDefensiveLineChange(value as MatchTactics['defensiveLine'])}
          options={DEFENSIVE_LINE_OPTIONS.map(([value, label]) => ({ value, label }))}
        />
        {(['attack', 'midfield', 'defense'] as const).map((sector) => {
          const current =
            tactics.sectorInstructions.find((entry) => entry.sector === sector)?.instruction ??
            SECTOR_INSTRUCTION_OPTIONS[sector][0].value

          return (
            <CompactSelect
              key={sector}
              label={SECTOR_LABELS[sector]}
              value={current}
              onChange={(value) => onSectorInstructionChange(sector, value)}
              options={SECTOR_INSTRUCTION_OPTIONS[sector].map((option) => ({
                value: option.value,
                label: option.label,
              }))}
            />
          )
        })}
      </div>

      <p className="mb-1 text-[10px] font-medium text-[var(--color-muted)]">Substituições rápidas</p>
      <div className="space-y-1.5">
        {starters.slice(0, 3).map((starter) => (
          <label key={starter.id} className="block space-y-0.5">
            <span className="text-[10px] text-[var(--color-muted)]">Sair: {starter.name}</span>
            <select
              className={selectClass}
              defaultValue=""
              onChange={(event) => {
                const inId = event.target.value
                if (inId) onSubstitute(starter.id, inId)
              }}
            >
              <option value="">Reserva...</option>
              {bench.map((player) => (
                <option key={player.id} value={player.id}>
                  {player.name}
                </option>
              ))}
            </select>
          </label>
        ))}
      </div>
    </Card>
  )
}

/** Pós — melhor em campo + impacto na carreira. */
export function PostMatchContextPanel({
  motmPlayer,
  motmRating,
  boardLine,
  reputationLine,
}: {
  motmPlayer: Player | null | undefined
  motmRating: number
  boardLine: string
  reputationLine: string
}) {
  return (
    <Card className="flex h-full min-h-0 flex-col overflow-y-auto p-2 sm:p-3">
      {motmPlayer ? (
        <div className="mb-3 rounded border border-[var(--color-brand)]/30 bg-[var(--color-brand)]/5 p-2">
          <div className="flex items-center gap-1.5 text-[var(--color-brand)]">
            <Star className="size-3.5" aria-hidden />
            <h3 className="text-[11px] font-semibold">Jogador da partida</h3>
          </div>
          <p className="mt-1 text-sm font-medium">{motmPlayer.name}</p>
          <p className="text-[10px] text-[var(--color-muted)]">
            Nota {formatRating(motmRating)} · OVR {motmPlayer.overall}
          </p>
        </div>
      ) : (
        <p className="mb-3 text-[11px] text-[var(--color-muted)]">Sem destaque definido.</p>
      )}

      <h3 className="mb-2 text-[10px] font-semibold uppercase text-[var(--color-muted)]">
        Impacto na carreira
      </h3>
      <ul className="space-y-1.5 text-[11px] leading-relaxed text-[var(--color-muted)]">
        <li>{boardLine}</li>
        <li>{reputationLine}</li>
      </ul>
    </Card>
  )
}
