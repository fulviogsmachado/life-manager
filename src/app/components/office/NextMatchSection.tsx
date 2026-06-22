import { useNavigate } from 'react-router-dom'
import { ClubCrest, OfficePanel } from '../../../components/office/OfficeWidgets'
import { FormBadge } from '../PagePrimitives'
import { Badge } from '../../../components/ui/shadcn/badge'
import { Button } from '../../../components/ui/shadcn/button'
import { useGameDayStore } from '../../state/gameDayStore'
import { getMatchFlowResumeAction } from '../../match/matchFlowNavigation'
import { useMatchFlowStore } from '../../match/matchFlowStore'

const milestoneLabels = {
  match: 'Partida',
  deadline: 'Prazo',
  event: 'Evento',
} as const

export function NextMatchSection() {
  const navigate = useNavigate()
  const match = useGameDayStore((s) => s.world.nextMatch)
  const milestone = useGameDayStore((s) => s.world.nextMilestone)
  const phase = useMatchFlowStore((s) => s.phase)
  const resultAvailable = useMatchFlowStore((s) => s.resultAvailable)
  const resume = getMatchFlowResumeAction(phase, resultAvailable)
  const isHome = match.venue === 'Casa'

  return (
    <OfficePanel title="Próximo marco">
      <div className="mb-6 rounded-md border border-[var(--color-edge)] bg-[var(--color-panel-2)] px-4 py-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant={milestone.type === 'match' ? 'default' : 'secondary'}>
            {milestoneLabels[milestone.type]}
          </Badge>
          <p className="type-body-sm font-medium text-[var(--color-ink)]">{milestone.headline}</p>
        </div>
        <p className="type-caption mt-1 text-[var(--color-muted)]">{milestone.detail}</p>
        <p className="type-caption mt-2 tabular-nums text-[var(--color-brand)]">
          {milestone.daysUntil === 0
            ? 'Hoje'
            : milestone.daysUntil === 1
              ? 'Amanhã'
              : `Em ${milestone.daysUntil} dias`}
        </p>
      </div>

      <p className="type-micro-label mb-4 text-[var(--color-muted)]">Próximo jogo</p>
      <div className="grid items-center gap-6 md:grid-cols-[1fr_auto_1fr]">
        <div className="flex flex-col items-center gap-2 md:items-start">
          <span className="type-micro-label text-[var(--color-muted)]">Seu clube</span>
          <ClubCrest label={match.homeShort} size="lg" />
          <p className="type-club-name text-center md:text-left">{match.homeClub}</p>
          <Badge variant="secondary">Força {match.homeStrength}</Badge>
        </div>

        <div className="text-center">
          <p className="type-micro-label text-[var(--color-muted)]">{match.competition}</p>
          <p className="type-stat-xl my-2 text-[var(--color-brand)]">VS</p>
          <p className="type-body-sm text-[var(--color-muted-variant)]">{match.date} · {match.time}</p>
          <Badge className="mt-2" variant={isHome ? 'default' : 'outline'}>
            {match.venue}
          </Badge>
          <p className="type-caption mt-3 text-[var(--color-muted)]">Em {match.daysUntil} dias</p>
        </div>

        <div className="flex flex-col items-center gap-2 md:items-end">
          <span className="type-micro-label text-[var(--color-muted)]">Adversário</span>
          <ClubCrest label={match.awayShort} size="lg" />
          <p className="type-club-name text-center md:text-right">{match.awayClub}</p>
          <Badge variant="outline">Força {match.awayStrength}</Badge>
        </div>
      </div>

      <div className="mt-6 grid gap-4 border-t border-[var(--color-edge)] pt-6 sm:grid-cols-2">
        <div className="rounded-md border border-[var(--color-edge)] bg-[var(--color-panel)] p-4">
          <p className="type-micro-label text-[var(--color-muted)]">Previsão</p>
          <p className="type-body-sm mt-2 text-[var(--color-warn)]">{match.prediction}</p>
        </div>
        <div className="rounded-md border border-[var(--color-edge)] bg-[var(--color-panel)] p-4">
          <p className="type-micro-label text-[var(--color-muted)]">Forma do adversário</p>
          <div className="mt-2 flex gap-1">
            {match.opponentForm.map((result, index) => (
              <FormBadge key={index} result={result} />
            ))}
          </div>
        </div>
      </div>

      <div className="mt-6">
        {resume.hint && (
          <p className="type-caption mb-2 text-[var(--color-brand)]">{resume.hint}</p>
        )}
        <Button className="w-full sm:w-auto" onClick={() => navigate(resume.path)}>
          {resume.label}
        </Button>
      </div>
    </OfficePanel>
  )
}
