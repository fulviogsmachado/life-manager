import { Link, useNavigate } from 'react-router-dom'
import { PageHeader, FormBadge, PitchMini } from '../components/PagePrimitives'
import { getMatchFlowResumeAction } from '../match/matchFlowNavigation'
import { useMatchFlowStore } from '../match/matchFlowStore'
import { getPlayerById, mockClub, mockFixtures, mockFormation, mockNextOpponent } from '../../mocks/game'
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/shadcn/card'
import { Badge } from '../../components/ui/shadcn/badge'
import { Button } from '../../components/ui/shadcn/button'
import { Separator } from '../../components/ui/shadcn/separator'

export function MatchDayPage() {
  const navigate = useNavigate()
  const phase = useMatchFlowStore((s) => s.phase)
  const resultAvailable = useMatchFlowStore((s) => s.resultAvailable)
  const resume = getMatchFlowResumeAction(phase, resultAvailable)
  const fixture = mockFixtures.find((f) => !f.played)!

  return (
    <div>
      <PageHeader
        title="Dia de Jogo"
        subtitle={`${fixture.competition} · ${fixture.date}`}
      />

      <div className="grid gap-6 p-6 lg:grid-cols-3 md:p-8">
        <Card className="lg:col-span-2">
          <CardContent className="p-8">
            <div className="flex flex-col items-center gap-6 md:flex-row md:justify-around">
              <div className="text-center">
                <div className="mx-auto mb-3 flex size-20 items-center justify-center rounded-full border-2 border-[var(--color-brand)] bg-[var(--color-brand)]/10 text-2xl font-bold">
                  {mockClub.shortName}
                </div>
                <p className="type-club-name">{fixture.home}</p>
                <Badge className="mt-2">Força 79</Badge>
              </div>

              <div className="text-center">
                <p className="type-stat-xl text-[var(--color-brand)]">VS</p>
                <p className="type-caption mt-2 text-[var(--color-muted)]">15:00 · Aurora Park</p>
              </div>

              <div className="text-center">
                <div className="mx-auto mb-3 flex size-20 items-center justify-center rounded-full border-2 border-[var(--color-edge)] bg-[var(--color-panel-2)] text-2xl font-bold">
                  UCF
                </div>
                <p className="type-club-name">{fixture.away}</p>
                <Badge variant="secondary" className="mt-2">Força {mockNextOpponent.strength}</Badge>
              </div>
            </div>

            <Separator className="my-8" />

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <p className="type-micro-label mb-2 text-[var(--color-muted)]">Formação</p>
                <p className="font-medium">{mockFormation.name} · {mockFormation.mentality}</p>
              </div>
              <div>
                <p className="type-micro-label mb-2 text-[var(--color-muted)]">Adversário</p>
                <p className="font-medium">{mockNextOpponent.formation} · {mockNextOpponent.keyPlayer}</p>
              </div>
              <div>
                <p className="type-micro-label mb-2 text-[var(--color-muted)]">Forma adversária</p>
                <div className="flex gap-1">
                  {mockNextOpponent.form.map((r, i) => <FormBadge key={i} result={r} />)}
                </div>
              </div>
              <div>
                <p className="type-micro-label mb-2 text-[var(--color-muted)]">Previsão</p>
                <p className="text-[var(--color-warn)]">{mockNextOpponent.prediction}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader><CardTitle>Escalação provável</CardTitle></CardHeader>
            <CardContent>
              <PitchMini className="mb-4 min-h-[200px]" />
              <ul className="space-y-2 type-body-sm">
                {mockFormation.slots.slice(0, 5).map((s) => {
                  const p = s.playerId ? getPlayerById(s.playerId) : null
                  return p ? (
                    <li key={p.id} className="flex justify-between">
                      <span>{p.name}</span>
                      <Badge variant="outline">{s.role}</Badge>
                    </li>
                  ) : null
                })}
                <li className="text-[var(--color-muted)]">+6 titulares...</li>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="space-y-4 p-6">
              <p className="type-body-sm text-[var(--color-muted)]">
                Entre no fluxo imersivo: pré-partida, ao vivo e pós-jogo.
              </p>
              {resume.hint && (
                <p className="type-caption text-[var(--color-brand)]">{resume.hint}</p>
              )}
              <Button className="w-full" size="lg" onClick={() => navigate(resume.path)}>
                {resume.label}
              </Button>
              <Button asChild variant="ghost" size="sm" className="w-full">
                <Link to="/tactics">Ajustar tática antes</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
