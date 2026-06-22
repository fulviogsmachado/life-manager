import type { ReactNode } from 'react'
import { FORMATIONS, type FormationId } from '../../data/formations'
import {
  DEFENSIVE_LINE_OPTIONS,
  MARKING_STYLE_OPTIONS,
  MENTALITY_OPTIONS,
  PLAY_STYLE_OPTIONS,
  SECTOR_INSTRUCTION_OPTIONS,
  SECTOR_LABELS,
} from '../../data/tacticsLabels'
import type { MatchTactics } from '../../types/tactics.types'
import { Card } from '../ui/Card'

interface MatchTacticsPanelProps {
  tactics: MatchTactics
  onFormationChange?: (formation: FormationId) => void
  onPlayStyleChange?: (value: MatchTactics['playStyle']) => void
  onMarkingStyleChange?: (value: MatchTactics['markingStyle']) => void
  onDefensiveLineChange?: (value: MatchTactics['defensiveLine']) => void
  onMentalityChange?: (value: MatchTactics['mentality']) => void
  onSectorInstructionChange?: (
    sector: 'attack' | 'midfield' | 'defense',
    instruction: string,
  ) => void
  compact?: boolean
}

const selectClass =
  'w-full rounded border border-[var(--color-edge)] bg-[var(--color-panel-2)] px-2 py-1 text-xs sm:text-sm'

function PanelTitle({ children }: { children: ReactNode }) {
  return (
    <h3 className="mb-2 text-[10px] font-semibold uppercase tracking-wide text-[var(--color-muted)]">
      {children}
    </h3>
  )
}

function TacticsField({
  label,
  value,
  onChange,
  disabled,
  options,
}: {
  label: string
  value: string
  onChange?: (value: string) => void
  disabled?: boolean
  options: { value: string; label: string }[]
}) {
  return (
    <label className="block space-y-1">
      <span className="text-[11px] text-[var(--color-muted)]">{label}</span>
      <select
        value={value}
        onChange={(event) => onChange?.(event.target.value)}
        className={selectClass}
        disabled={disabled || !onChange}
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

/** Pré-partida / intervalo: grade 2×2 de cartões. */
export function MatchTacticsPanel({
  tactics,
  onFormationChange,
  onPlayStyleChange,
  onMarkingStyleChange,
  onDefensiveLineChange,
  onMentalityChange,
  onSectorInstructionChange,
  compact = false,
}: MatchTacticsPanelProps) {
  return (
    <div className={`grid gap-2 ${compact ? 'grid-cols-1' : 'sm:grid-cols-2'}`}>
      <Card className="p-3">
        <PanelTitle>Formação</PanelTitle>
        <select
          value={tactics.formation}
          onChange={(event) => onFormationChange?.(event.target.value as FormationId)}
          className={selectClass}
          disabled={!onFormationChange}
        >
          {FORMATIONS.map((entry) => (
            <option key={entry.id} value={entry.id}>
              {entry.name}
            </option>
          ))}
        </select>
      </Card>

      <Card className="p-3">
        <PanelTitle>Estilo de jogo</PanelTitle>
        <select
          value={tactics.playStyle}
          onChange={(event) =>
            onPlayStyleChange?.(event.target.value as MatchTactics['playStyle'])
          }
          className={selectClass}
          disabled={!onPlayStyleChange}
        >
          {PLAY_STYLE_OPTIONS.map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </Card>

      <Card className="p-3">
        <PanelTitle>Estilo de marcação</PanelTitle>
        <select
          value={tactics.markingStyle}
          onChange={(event) =>
            onMarkingStyleChange?.(event.target.value as MatchTactics['markingStyle'])
          }
          className={selectClass}
          disabled={!onMarkingStyleChange}
        >
          {MARKING_STYLE_OPTIONS.map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </Card>

      <Card className="p-3">
        <PanelTitle>Linha de defesa</PanelTitle>
        <select
          value={tactics.defensiveLine}
          onChange={(event) =>
            onDefensiveLineChange?.(event.target.value as MatchTactics['defensiveLine'])
          }
          className={selectClass}
          disabled={!onDefensiveLineChange}
        >
          {DEFENSIVE_LINE_OPTIONS.map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </Card>

      {onMentalityChange && (
        <Card className={`space-y-2 p-3 ${compact ? '' : 'sm:col-span-2'}`}>
          <PanelTitle>Mentalidade de jogo</PanelTitle>
          <select
            value={tactics.mentality}
            onChange={(event) =>
              onMentalityChange(event.target.value as MatchTactics['mentality'])
            }
            className={selectClass}
          >
            {MENTALITY_OPTIONS.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </Card>
      )}

      {onSectorInstructionChange &&
        (['attack', 'midfield', 'defense'] as const).map((sector) => {
          const current =
            tactics.sectorInstructions.find((entry) => entry.sector === sector)?.instruction ??
            SECTOR_INSTRUCTION_OPTIONS[sector][0].value

          return (
            <Card key={sector} className="p-3">
              <PanelTitle>{SECTOR_LABELS[sector]}</PanelTitle>
              <select
                value={current}
                onChange={(event) => onSectorInstructionChange(sector, event.target.value)}
                className={selectClass}
              >
                {SECTOR_INSTRUCTION_OPTIONS[sector].map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </Card>
          )
        })}
    </div>
  )
}

/** Ao vivo — coluna 2 superior: formação + estilos. */
export function LiveFormationStylePanel({
  tactics,
  onPlayStyleChange,
  onMarkingStyleChange,
}: Pick<MatchTacticsPanelProps, 'tactics' | 'onPlayStyleChange' | 'onMarkingStyleChange'>) {
  return (
    <Card className="flex min-h-0 flex-col p-3">
      <PanelTitle>Formação e estilo</PanelTitle>
      <div className="grid flex-1 gap-2">
        <TacticsField
          label="Formação"
          value={tactics.formation}
          disabled
          options={FORMATIONS.map((entry) => ({ value: entry.id, label: entry.name }))}
        />
        <TacticsField
          label="Estilo de jogo"
          value={tactics.playStyle}
          onChange={(value) => onPlayStyleChange?.(value as MatchTactics['playStyle'])}
          options={PLAY_STYLE_OPTIONS.map(([value, label]) => ({ value, label }))}
        />
        <TacticsField
          label="Estilo de marcação"
          value={tactics.markingStyle}
          onChange={(value) => onMarkingStyleChange?.(value as MatchTactics['markingStyle'])}
          options={MARKING_STYLE_OPTIONS.map(([value, label]) => ({ value, label }))}
        />
      </div>
    </Card>
  )
}

/** Ao vivo — coluna 2 inferior: mentalidade + setores. */
export function LiveMentalityPanel({
  tactics,
  onMentalityChange,
  onSectorInstructionChange,
}: Pick<MatchTacticsPanelProps, 'tactics' | 'onMentalityChange' | 'onSectorInstructionChange'>) {
  return (
    <Card className="flex min-h-0 flex-col p-3">
      <PanelTitle>Mentalidade de jogo</PanelTitle>
      <div className="grid flex-1 gap-2">
        {onMentalityChange && (
          <TacticsField
            label="Mentalidade"
            value={tactics.mentality}
            onChange={(value) => onMentalityChange(value as MatchTactics['mentality'])}
            options={MENTALITY_OPTIONS.map(([value, label]) => ({ value, label }))}
          />
        )}
        {onSectorInstructionChange &&
          (['attack', 'midfield', 'defense'] as const).map((sector) => {
            const current =
              tactics.sectorInstructions.find((entry) => entry.sector === sector)?.instruction ??
              SECTOR_INSTRUCTION_OPTIONS[sector][0].value

            return (
              <TacticsField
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

/** Ao vivo — coluna 3 superior: linha de defesa. */
export function LiveDefensiveLinePanel({
  tactics,
  onDefensiveLineChange,
}: Pick<MatchTacticsPanelProps, 'tactics' | 'onDefensiveLineChange'>) {
  return (
    <Card className="p-3">
      <PanelTitle>Linha de defesa</PanelTitle>
      <TacticsField
        label="Posicionamento"
        value={tactics.defensiveLine}
        onChange={(value) => onDefensiveLineChange?.(value as MatchTactics['defensiveLine'])}
        options={DEFENSIVE_LINE_OPTIONS.map(([value, label]) => ({ value, label }))}
      />
    </Card>
  )
}

/** Intervalo — painéis táticos agrupados em 2 colunas internas. */
export function HalfTimeTacticsGrid({
  tactics,
  onDefensiveLineChange,
  onMentalityChange,
  onSectorInstructionChange,
}: Pick<
  MatchTacticsPanelProps,
  'tactics' | 'onDefensiveLineChange' | 'onMentalityChange' | 'onSectorInstructionChange'
>) {
  return (
    <div className="grid min-h-0 grid-cols-1 gap-2 sm:grid-cols-2">
      <LiveDefensiveLinePanel tactics={tactics} onDefensiveLineChange={onDefensiveLineChange} />
      <LiveMentalityPanel
        tactics={tactics}
        onMentalityChange={onMentalityChange}
        onSectorInstructionChange={onSectorInstructionChange}
      />
    </div>
  )
}

/** Pré-partida — táticas em bloco compacto (sem mentalidade/setores). */
export function PreMatchTacticsGrid({
  tactics,
  onFormationChange,
  onPlayStyleChange,
  onMarkingStyleChange,
  onDefensiveLineChange,
}: Pick<
  MatchTacticsPanelProps,
  | 'tactics'
  | 'onFormationChange'
  | 'onPlayStyleChange'
  | 'onMarkingStyleChange'
  | 'onDefensiveLineChange'
>) {
  return (
    <Card className="grid h-full min-h-0 grid-cols-2 content-start gap-2 p-3">
      <TacticsField
        label="Formação"
        value={tactics.formation}
        onChange={(value) => onFormationChange?.(value as FormationId)}
        options={FORMATIONS.map((entry) => ({ value: entry.id, label: entry.name }))}
      />
      <TacticsField
        label="Estilo de jogo"
        value={tactics.playStyle}
        onChange={(value) => onPlayStyleChange?.(value as MatchTactics['playStyle'])}
        options={PLAY_STYLE_OPTIONS.map(([value, label]) => ({ value, label }))}
      />
      <TacticsField
        label="Marcação"
        value={tactics.markingStyle}
        onChange={(value) => onMarkingStyleChange?.(value as MatchTactics['markingStyle'])}
        options={MARKING_STYLE_OPTIONS.map(([value, label]) => ({ value, label }))}
      />
      <TacticsField
        label="Linha de defesa"
        value={tactics.defensiveLine}
        onChange={(value) => onDefensiveLineChange?.(value as MatchTactics['defensiveLine'])}
        options={DEFENSIVE_LINE_OPTIONS.map(([value, label]) => ({ value, label }))}
      />
    </Card>
  )
}
