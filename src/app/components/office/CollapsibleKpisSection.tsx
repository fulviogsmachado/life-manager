import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { FormBadge, MoneyText, StatCard } from '../PagePrimitives'
import { useGameDayStore } from '../../state/gameDayStore'
import { OfficePanel } from '../../../components/office/OfficeWidgets'
import { Separator } from '../../../components/ui/shadcn/separator'
import { cn } from '../../../lib/utils'

function DeltaText({ value }: { value: number }) {
  if (value === 0) return <span className="type-caption text-[var(--color-muted)]">—</span>
  const positive = value > 0
  return (
    <span className={cn('type-caption font-medium tabular-nums', positive ? 'text-[var(--color-good)]' : 'text-[var(--color-bad)]')}>
      {positive ? '+' : ''}
      {value}
    </span>
  )
}

export function CollapsibleKpisSection() {
  const [expanded, setExpanded] = useState(false)
  const kpis = useGameDayStore((s) => s.world.kpis)

  return (
    <OfficePanel title="Indicadores do clube">
      <button
        type="button"
        onClick={() => setExpanded((open) => !open)}
        className="flex w-full items-center justify-between rounded-md border border-[var(--color-edge)] bg-[var(--color-panel)] px-4 py-3 text-left transition hover:border-[var(--color-edge-subtle)]"
        aria-expanded={expanded}
      >
        <div>
          <p className="type-body-sm font-medium text-[var(--color-ink)]">
            {expanded ? 'Ocultar indicadores' : 'Ver indicadores'}
          </p>
          {!expanded && (
            <p className="type-caption mt-1 text-[var(--color-muted)]">
              {kpis.leaguePosition}º lugar · Moral {kpis.squadMorale}% · Cond. {kpis.avgFitness}%
            </p>
          )}
        </div>
        <ChevronDown
          className={cn('size-5 shrink-0 text-[var(--color-muted)] transition-transform', expanded && 'rotate-180')}
          aria-hidden
        />
      </button>

      {expanded && (
        <div className="mt-6 space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Posição na liga"
              value={`${kpis.leaguePosition}º`}
              hint={`${kpis.pointsToLeader} pts do líder`}
            />
            <StatCard
              label="Moral do elenco"
              value={
                <span className="flex items-baseline gap-2">
                  {kpis.squadMorale}%
                  <DeltaText value={kpis.moraleDelta} />
                </span>
              }
              progress={kpis.squadMorale}
            />
            <StatCard
              label="Condicionamento médio"
              value={
                <span className="flex items-baseline gap-2">
                  {kpis.avgFitness}%
                  <DeltaText value={kpis.fitnessDelta} />
                </span>
              }
              progress={kpis.avgFitness}
              variant="success"
            />
            <StatCard
              label="Confiança da diretoria"
              value={
                <span className="flex items-baseline gap-2">
                  {kpis.boardConfidence}%
                  <DeltaText value={kpis.boardDelta} />
                </span>
              }
              progress={kpis.boardConfidence}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-lg border border-[var(--color-edge)] bg-[var(--color-panel)] p-4">
              <p className="type-micro-label text-[var(--color-muted)]">Finanças</p>
              <ul className="mt-3 space-y-2 type-body-sm">
                <li className="flex justify-between">
                  <span className="text-[var(--color-muted)]">Caixa</span>
                  <MoneyText value={kpis.balance} />
                </li>
                <li className="flex justify-between">
                  <span className="text-[var(--color-muted)]">Orçamento transferências</span>
                  <MoneyText value={kpis.transferBudget} />
                </li>
              </ul>
            </div>

            <div className="rounded-lg border border-[var(--color-edge)] bg-[var(--color-panel)] p-4">
              <p className="type-micro-label text-[var(--color-muted)]">Plantel</p>
              <div className="mt-3 flex justify-center gap-2">
                {kpis.form.map((result, index) => (
                  <FormBadge key={index} result={result} />
                ))}
              </div>
              <Separator className="my-4" />
              <ul className="space-y-2 type-body-sm">
                <li className="flex justify-between">
                  <span className="text-[var(--color-muted)]">Lesionados</span>
                  <span>{kpis.injuries}</span>
                </li>
                <li className="flex justify-between">
                  <span className="text-[var(--color-muted)]">Suspensos</span>
                  <span>{kpis.suspensions}</span>
                </li>
                <li className="flex justify-between">
                  <span className="text-[var(--color-muted)]">Próximo jogo em</span>
                  <span>{kpis.nextMatchInDays} dias</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </OfficePanel>
  )
}
