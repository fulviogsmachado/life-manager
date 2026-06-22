import { useMemo } from 'react'
import {
  Activity,
  AlertTriangle,
  ArrowUpCircle,
  Bed,
  CheckCircle2,
  ClipboardPlus,
  Download,
  HeartPulse,
  History,
  Info,
} from 'lucide-react'
import {
  deriveMedicalStaffAdvisories,
  derivePlayerInjuryCases,
  deriveSquadHealthHistory,
  formatInjuryReturnLabel,
  getCriticalInjuryCount,
  getInjurySeverityLabel,
  getMedicalOccupancyRate,
} from '../../logic/medicalDisplay'
import { useGameStore } from '../../stores/gameStore'
import type { InjurySeverity, TreatmentType } from '../../types/medical.types'
import { SquadPanel } from './SquadWidgets'

const SEVERITY_CLASSES: Record<InjurySeverity, string> = {
  severe: 'border-[var(--color-bad)]/30 bg-[var(--color-bad)]/10 text-[var(--color-bad)]',
  moderate: 'border-[var(--color-warn)]/30 bg-[var(--color-warn)]/10 text-[var(--color-warn)]',
  light: 'border-[var(--color-brand)]/30 bg-[var(--color-brand)]/10 text-[var(--color-brand)]',
}

const ADVISORY_TONE_CLASSES = {
  warn: 'border-[var(--color-secondary)]/30',
  brand: 'border-[var(--color-brand)]/20',
  neutral: 'border-[var(--color-edge)]/60',
} as const

function TreatmentIcons({ treatments }: { treatments: TreatmentType[] }) {
  return (
    <div className="flex items-center justify-center gap-1.5 text-[var(--color-muted)]">
      {treatments.includes('physiotherapy') && (
        <Activity className="size-4" aria-label="Fisioterapia" />
      )}
      {treatments.includes('rest') && (
        <Bed className="size-4" aria-label="Repouso" />
      )}
      {treatments.includes('light_training') && (
        <Activity className="size-4 text-[var(--color-brand)]" aria-label="Atividade leve" />
      )}
      {treatments.includes('medical_clearance') && (
        <CheckCircle2 className="size-4" aria-label="Liberação médica" />
      )}
    </div>
  )
}

function PlayerAvatar({ name }: { name: string }) {
  const initial = name.trim().charAt(0).toUpperCase()

  return (
    <div className="flex size-10 shrink-0 items-center justify-center rounded border border-[var(--color-edge)]/60 bg-[var(--color-panel-high)] text-sm font-bold text-[var(--color-muted)]">
      {initial}
    </div>
  )
}

export function SquadMedicalView() {
  const squad = useGameStore((state) => state.squad)
  const staff = useGameStore((state) => state.staff)
  const currentDay = useGameStore((state) => state.currentDay)
  const clubTraining = useGameStore((state) => state.clubTraining)

  const injuryCases = useMemo(
    () => derivePlayerInjuryCases(squad, currentDay),
    [squad, currentDay],
  )

  const criticalCount = useMemo(() => getCriticalInjuryCount(injuryCases), [injuryCases])
  const occupancyRate = useMemo(
    () => getMedicalOccupancyRate(injuryCases, squad.length),
    [injuryCases, squad.length],
  )

  const advisories = useMemo(
    () => deriveMedicalStaffAdvisories(injuryCases, clubTraining, staff),
    [injuryCases, clubTraining, staff],
  )

  const healthHistory = useMemo(() => deriveSquadHealthHistory(squad), [squad])

  return (
    <div className="grid gap-4 xl:grid-cols-[minmax(0,2.8fr)_minmax(280px,1fr)]">
      <div className="flex min-h-0 flex-col gap-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-bold text-[var(--color-ink)]">
              <HeartPulse className="size-5 text-[var(--color-brand)]" aria-hidden />
              Departamento médico
            </h2>
            <p className="mt-1 text-sm text-[var(--color-muted)]">
              Gestão de lesões e recuperação ativa
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-1.5 rounded border border-[var(--color-edge)]/60 bg-[var(--color-panel-high)] px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-[var(--color-ink)]">
              <span className="size-2 animate-pulse rounded-full bg-[var(--color-bad)]" />
              Casos críticos: {criticalCount}
            </span>
            <span className="rounded border border-[var(--color-edge)]/60 bg-[var(--color-panel-high)] px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-[var(--color-ink)]">
              Taxa de ocupação: {occupancyRate}%
            </span>
          </div>
        </div>

        <SquadPanel title="Casos ativos" fill bodyClassName="min-h-0 flex-1 overflow-auto">
          {injuryCases.length === 0 ? (
            <div className="flex h-48 items-center justify-center p-6 text-center">
              <p className="text-sm text-[var(--color-muted-variant)]">
                Nenhum jogador em tratamento no momento. O elenco está apto para treinos e partidas.
              </p>
            </div>
          ) : (
            <table className="border-collapse text-left font-sans">
              <colgroup>
                <col className="w-[1%]" />
                <col className="w-[1%]" />
                <col className="w-24" />
                <col className="w-20" />
                <col className="w-24" />
                <col className="w-28" />
              </colgroup>
              <thead className="sticky top-0 z-10 bg-[var(--color-panel-high)]">
                <tr className="border-b border-[var(--color-edge)]/60 text-[9px] font-bold uppercase tracking-wide text-[var(--color-brand)]">
                  <th className="px-2 py-2">Jogador / Posição</th>
                  <th className="px-2 py-2">Tipo de lesão</th>
                  <th className="px-2 py-2 text-center">Gravidade</th>
                  <th className="px-2 py-2 text-center">Progresso</th>
                  <th className="px-2 py-2 text-center">Tratamento</th>
                  <th className="px-2 py-2 text-right">Retorno previsto</th>
                </tr>
              </thead>
              <tbody>
                {injuryCases.map((injuryCase) => (
                  <tr
                    key={injuryCase.playerId}
                    className="border-b border-[var(--color-edge)]/30 transition hover:bg-[var(--color-brand)]/5"
                  >
                    <td className="px-2 py-2">
                      <div className="flex items-center gap-2">
                        <PlayerAvatar name={injuryCase.playerName} />
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-[var(--color-ink)]">
                            {injuryCase.playerName}
                          </p>
                          <p className="text-[10px] font-bold uppercase tracking-wide text-[var(--color-muted)]">
                            {injuryCase.positionLabel} ({injuryCase.positionAbbr})
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-2 py-2 text-xs text-[var(--color-ink)]">
                      {injuryCase.injuryType}
                    </td>
                    <td className="px-2 py-2 text-center">
                      <span
                        className={`inline-flex rounded border px-2 py-0.5 text-[10px] font-bold uppercase ${SEVERITY_CLASSES[injuryCase.severity]}`}
                      >
                        {getInjurySeverityLabel(injuryCase.severity)}
                      </span>
                    </td>
                    <td className="px-2 py-2">
                      <div className="mx-auto w-20">
                        <div className="progress-track h-1">
                          <div
                            className="progress-fill"
                            style={{ width: `${injuryCase.progressPercent}%` }}
                          />
                        </div>
                        <p className="mt-1 text-center text-[10px] text-[var(--color-muted)]">
                          {injuryCase.progressPercent}%
                        </p>
                      </div>
                    </td>
                    <td className="px-2 py-2">
                      <TreatmentIcons treatments={injuryCase.treatments} />
                    </td>
                    <td
                      className={`whitespace-nowrap px-2 py-2 text-right text-xs font-semibold ${
                        injuryCase.daysUntilReturn <= 1
                          ? 'text-[var(--color-secondary)]'
                          : injuryCase.severity === 'moderate'
                            ? 'text-[var(--color-brand)]'
                            : 'text-[var(--color-muted)]'
                      }`}
                    >
                      {formatInjuryReturnLabel(injuryCase)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--color-edge)]/60 px-3 py-2.5">
            <p className="flex items-center gap-1.5 text-[11px] text-[var(--color-muted)]">
              <Info className="size-3.5 shrink-0" aria-hidden />
              Dados atualizados em tempo real pela equipe médica.
            </p>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                title="Em breve"
                className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide text-[var(--color-brand)] transition hover:underline"
              >
                <History className="size-3.5" aria-hidden />
                Histórico médico completo
              </button>
              <button
                type="button"
                title="Em breve"
                className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide text-[var(--color-brand)] transition hover:underline"
              >
                <Download className="size-3.5" aria-hidden />
                Exportar relatório PDF
              </button>
            </div>
          </div>
        </SquadPanel>
      </div>

      <div className="flex flex-col gap-4">
        <SquadPanel title="Staff advisory">
          <div className="space-y-3 p-3">
            {advisories.map((advisory) => (
              <div
                key={advisory.id}
                className={`rounded-lg border bg-[var(--color-panel)] p-3 ${ADVISORY_TONE_CLASSES[advisory.tone]}`}
              >
                <div className="mb-1.5 flex items-center gap-2">
                  {advisory.tone === 'warn' && (
                    <AlertTriangle className="size-4 text-[var(--color-secondary)]" aria-hidden />
                  )}
                  {advisory.tone === 'brand' && (
                    <ArrowUpCircle className="size-4 text-[var(--color-brand)]" aria-hidden />
                  )}
                  {advisory.tone === 'neutral' && (
                    <ClipboardPlus className="size-4 text-[var(--color-muted)]" aria-hidden />
                  )}
                  <p className="text-xs font-semibold text-[var(--color-ink)]">{advisory.title}</p>
                </div>
                <p className="text-sm leading-relaxed text-[var(--color-muted-variant)]">
                  {advisory.message}
                </p>
                {advisory.actionLabel && (
                  <button
                    type="button"
                    title="Em breve"
                    className={`mt-2 w-full rounded border px-2 py-1.5 text-[10px] font-bold uppercase tracking-wide transition ${
                      advisory.tone === 'brand'
                        ? 'border-[var(--color-brand)]/30 bg-[var(--color-brand)]/10 text-[var(--color-brand)] hover:bg-[var(--color-brand)]/20'
                        : 'border-[var(--color-secondary)]/30 text-[var(--color-secondary)] hover:bg-[var(--color-secondary)]/10'
                    }`}
                  >
                    {advisory.actionLabel}
                  </button>
                )}
              </div>
            ))}
          </div>
        </SquadPanel>

        <div className="rounded-lg border border-[var(--color-edge)]/60 bg-[var(--color-panel-high)]/40 p-3">
          <p className="text-[10px] font-bold uppercase tracking-wide text-[var(--color-muted)]">
            Saúde do elenco (últimos 12 meses)
          </p>
          <div className="mt-3 flex h-24 items-end gap-0.5">
            {healthHistory.map((month) => (
              <div
                key={month.label}
                className="flex-1 rounded-sm bg-[var(--color-brand)]/30"
                style={{ height: `${month.value}%` }}
                title={`${month.label}: ${month.value}%`}
              />
            ))}
          </div>
          <div className="mt-2 flex justify-between text-[8px] font-bold uppercase text-[var(--color-muted)]">
            <span>Jan</span>
            <span>Out</span>
            <span>Dez</span>
          </div>
        </div>
      </div>
    </div>
  )
}
