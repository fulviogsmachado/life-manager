import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { CheckCircle2 } from 'lucide-react'
import {
  mockMatchFixture,
  mockPreMatchChecklist,
} from '../../../mocks/matchFlow'
import { mockFormation } from '../../../mocks/game'
import { ClubCrest } from '../../../components/office/OfficeWidgets'
import { PitchMini } from '../../components/PagePrimitives'
import { Badge } from '../../../components/ui/shadcn/badge'
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/shadcn/card'
import { MatchFlowFooter } from '../MatchFlowFooter'
import { useMatchFlowStore } from '../matchFlowStore'

export function PreMatchFlowPage() {
  const navigate = useNavigate()
  const prepareMatch = useMatchFlowStore((s) => s.prepareMatch)
  const phase = useMatchFlowStore((s) => s.phase)
  const startLiveMatch = useMatchFlowStore((s) => s.startLiveMatch)
  const fixture = mockMatchFixture

  useEffect(() => {
    if (phase === 'idle') prepareMatch()
  }, [phase, prepareMatch])

  return (
    <>
      <div className="flex-1 space-y-6 p-5 md:p-8">
        <Card>
          <CardContent className="p-6 md:p-8">
            <div className="flex flex-col items-center gap-6 md:flex-row md:justify-around">
              <div className="text-center">
                <ClubCrest label={fixture.homeShort} size="lg" />
                <p className="type-club-name mt-3">{fixture.homeClub}</p>
                <Badge className="mt-2">Força {fixture.homeStrength}</Badge>
              </div>
              <div className="text-center">
                <p className="type-micro-label text-[var(--color-muted)]">{fixture.competition}</p>
                <p className="type-stat-xl my-2 text-[var(--color-brand)]">VS</p>
                <p className="type-body-sm text-[var(--color-muted-variant)]">
                  {fixture.date} · {fixture.time}
                </p>
                <Badge variant="secondary" className="mt-2">
                  {fixture.venue}
                </Badge>
              </div>
              <div className="text-center">
                <ClubCrest label={fixture.awayShort} size="lg" />
                <p className="type-club-name mt-3">{fixture.awayClub}</p>
                <Badge variant="outline">Força {fixture.awayStrength}</Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Tática</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="font-medium">
                {mockFormation.name} · {mockFormation.mentality} · {mockFormation.style}
              </p>
              <PitchMini className="min-h-[160px]" />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Checklist pré-jogo</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3">
                {mockPreMatchChecklist.map((item) => (
                  <li key={item.label} className="flex items-center gap-2 type-body-sm">
                    <CheckCircle2
                      className={item.ok ? 'size-4 text-[var(--color-good)]' : 'size-4 text-[var(--color-muted)]'}
                      aria-hidden
                    />
                    <span className={item.ok ? '' : 'text-[var(--color-muted)]'}>{item.label}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>

      <MatchFlowFooter
        label="Iniciar partida"
        onClick={() => {
          startLiveMatch()
          navigate('/match/live')
        }}
      >
        Revise a escalação e confirme para o apito inicial.
      </MatchFlowFooter>
    </>
  )
}
