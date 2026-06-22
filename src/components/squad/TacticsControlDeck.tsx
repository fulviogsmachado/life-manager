import type { ReactNode } from 'react'

import {
  ATTACK_FOCUS_OPTIONS,
  CLUB_PLAY_STYLE_OPTIONS,
  FORMATION_SELECT_OPTIONS,
  MENTALITY_STEP_LABELS,
  MENTALITY_STEPS,
  deriveSetPieceRoles,
  getAttackFocusInstruction,
} from '../../logic/squadTacticsDisplay'
import type { FormationId } from '../../data/formations'
import type { MarkingStyle, MatchTactics, PlayStyle } from '../../types/tactics.types'
import type { Player } from '../../types'
import { Button } from '../ui/Button'

interface TacticsControlDeckProps {
  clubTactics: MatchTactics
  lineup: (string | null)[]
  squad: Player[]
  isLineupComplete: boolean
  onFormationChange: (formationId: FormationId) => void
  onPlayStyleChange: (value: PlayStyle) => void
  onMarkingChange: (value: MarkingStyle) => void
  onMentalityChange: (mentality: MatchTactics['mentality']) => void
  onAttackFocusChange: (instruction: string) => void
  onConfirm: () => void
}

function DeckCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-1 flex-col rounded-xl border border-[var(--color-edge)]/50 bg-[var(--color-panel-2)] p-4">
      <h3 className="type-panel-title mb-3 text-[var(--color-brand)]">{title}</h3>
      {children}
    </div>
  )
}

function FieldLabel({ children }: { children: ReactNode }) {
  return (
    <label className="type-micro-label mb-1 block text-[var(--color-muted)]">{children}</label>
  )
}

function DarkSelect({
  value,
  onChange,
  children,
}: {
  value: string
  onChange: (value: string) => void
  children: ReactNode
}) {
  return (
    <select
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className="w-full rounded-md border border-[var(--color-edge)] bg-[var(--color-panel)] px-3 py-2 text-xs text-[var(--color-ink)] outline-none focus:border-[var(--color-brand)]"
    >
      {children}
    </select>
  )
}

export function TacticsControlDeck({
  clubTactics,
  lineup,
  squad,
  isLineupComplete,
  onFormationChange,
  onPlayStyleChange,
  onMarkingChange,
  onMentalityChange,
  onAttackFocusChange,
  onConfirm,
}: TacticsControlDeckProps) {
  const mentalityIndex = Math.max(0, MENTALITY_STEPS.indexOf(clubTactics.mentality))
  const attackFocus = getAttackFocusInstruction(clubTactics.sectorInstructions)
  const setPieces = deriveSetPieceRoles(lineup, squad)

  return (
    <div className="grid shrink-0 gap-3 lg:grid-cols-3">
      <DeckCard title="Sistema de jogo">
        <div className="space-y-3">
          <div>
            <FieldLabel>Formação</FieldLabel>
            <DarkSelect
              value={clubTactics.formation}
              onChange={(value) => onFormationChange(value as FormationId)}
            >
              {FORMATION_SELECT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </DarkSelect>
          </div>
          <div>
            <FieldLabel>Estilo de jogo</FieldLabel>
            <DarkSelect
              value={clubTactics.playStyle}
              onChange={(value) => onPlayStyleChange(value as PlayStyle)}
            >
              {CLUB_PLAY_STYLE_OPTIONS.filter((option) => option.value).map((option) => (
                <option key={option.label} value={option.value!}>
                  {option.label}
                </option>
              ))}
            </DarkSelect>
          </div>
        </div>
      </DeckCard>

      <DeckCard title="Postura & marcação">
        <div className="space-y-3">
          <div>
            <div className="mb-1 flex items-center justify-between">
              <FieldLabel>Intensidade</FieldLabel>
              <span className="text-[10px] font-bold uppercase text-[var(--color-brand)]">
                {MENTALITY_STEP_LABELS[mentalityIndex]}
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={MENTALITY_STEPS.length - 1}
              value={mentalityIndex}
              onChange={(event) =>
                onMentalityChange(MENTALITY_STEPS[Number(event.target.value)] ?? 'balanced')
              }
              className="w-full accent-[var(--color-brand)]"
            />
          </div>
          <div>
            <FieldLabel>Tipo de marcação</FieldLabel>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onMarkingChange('zonal')}
                className={`rounded-md px-2 py-2 text-[10px] font-bold uppercase transition ${
                  clubTactics.markingStyle === 'zonal'
                    ? 'bg-[var(--color-brand)] text-[var(--color-brand-container)]'
                    : 'bg-[var(--color-panel-high)] text-[var(--color-muted)]'
                }`}
              >
                Zona
              </button>
              <button
                type="button"
                onClick={() => onMarkingChange('man')}
                className={`rounded-md px-2 py-2 text-[10px] font-bold uppercase transition ${
                  clubTactics.markingStyle === 'man'
                    ? 'bg-[var(--color-brand)] text-[var(--color-brand-container)]'
                    : 'bg-[var(--color-panel-high)] text-[var(--color-muted)]'
                }`}
              >
                Individual
              </button>
            </div>
          </div>
          <div>
            <FieldLabel>Foco de ataque</FieldLabel>
            <DarkSelect value={attackFocus} onChange={onAttackFocusChange}>
              {ATTACK_FOCUS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </DarkSelect>
          </div>
        </div>
      </DeckCard>

      <DeckCard title="Batedores & capitão">
        <ul className="space-y-2 text-[11px] font-sans">
          <li className="flex justify-between gap-2 border-b border-[var(--color-edge)]/30 pb-2">
            <span className="text-[var(--color-muted)]">Capitão</span>
            <span className="font-medium text-[var(--color-ink)]">
              {setPieces.captain?.name.split(' ').slice(-1)[0] ?? '—'}
            </span>
          </li>
          <li className="flex justify-between gap-2 border-b border-[var(--color-edge)]/30 pb-2">
            <span className="text-[var(--color-muted)]">Faltas curtas</span>
            <span className="font-medium text-[var(--color-ink)]">
              {setPieces.shortFreeKicks?.name.split(' ').slice(-1)[0] ?? '—'}
            </span>
          </li>
          <li className="flex justify-between gap-2 border-b border-[var(--color-edge)]/30 pb-2">
            <span className="text-[var(--color-muted)]">Pênaltis</span>
            <span className="font-medium text-[var(--color-ink)]">
              {setPieces.penalties?.name.split(' ').slice(-1)[0] ?? '—'}
            </span>
          </li>
          <li className="flex justify-between gap-2 pb-2">
            <span className="text-[var(--color-muted)]">Escanteios</span>
            <span className="font-medium text-[var(--color-ink)]">
              {setPieces.corners?.name.split(' ').slice(-1)[0] ?? '—'}
            </span>
          </li>
        </ul>
        <Button
          variant="primary"
          className="mt-3 w-full text-xs uppercase"
          onClick={onConfirm}
        >
          {isLineupComplete ? 'Confirmar escalação' : 'Completar escalação'}
        </Button>
      </DeckCard>
    </div>
  )
}


