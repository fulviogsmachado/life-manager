import { useNavigate } from 'react-router-dom'
import { mockLiveEvents, mockLiveState, mockMatchFixture } from '../../../mocks/matchFlow'
import { Badge } from '../../../components/ui/shadcn/badge'
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/shadcn/card'
import { ScrollArea } from '../../../components/ui/shadcn/scroll-area'
import { MatchFlowFooter } from '../MatchFlowFooter'
import { useMatchFlowStore } from '../matchFlowStore'

export function LiveMatchFlowPage() {
  const navigate = useNavigate()
  const finishLiveMatch = useMatchFlowStore((s) => s.finishLiveMatch)
  const fixture = mockMatchFixture
  const live = mockLiveState

  return (
    <>
      <div className="flex-1 space-y-6 p-5 md:p-8">
        <Card className="border-[var(--color-brand)]/30 bg-[var(--color-panel-2)]">
          <CardContent className="flex flex-col items-center gap-4 p-8 md:flex-row md:justify-center md:gap-12">
            <div className="text-center">
              <p className="type-club-name">{fixture.homeShort}</p>
              <p className="type-stat-xl mt-2 tabular-nums">{live.homeGoals}</p>
            </div>
            <div className="text-center">
              <Badge variant="destructive" className="animate-pulse">
                AO VIVO · {live.minute}&apos;
              </Badge>
              <p className="type-caption mt-3 text-[var(--color-muted)]">
                Posse {live.possessionHome}% · {live.shotsHome} x {live.shotsAway} finalizações
              </p>
            </div>
            <div className="text-center">
              <p className="type-club-name">{fixture.awayShort}</p>
              <p className="type-stat-xl mt-2 tabular-nums">{live.awayGoals}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Feed da partida</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <ScrollArea className="h-[min(360px,45vh)]">
              <ul className="divide-y divide-[var(--color-edge)] px-4">
                {[...mockLiveEvents].reverse().map((event, index) => (
                  <li key={`${event.minute}-${index}`} className="flex gap-4 py-3">
                    <span className="type-caption w-10 shrink-0 tabular-nums text-[var(--color-brand)]">
                      {event.minute}&apos;
                    </span>
                    <p
                      className={`type-body-sm ${
                        event.type === 'goal'
                          ? 'font-semibold text-[var(--color-ink)]'
                          : 'text-[var(--color-muted-variant)]'
                      }`}
                    >
                      {event.text}
                    </p>
                  </li>
                ))}
              </ul>
            </ScrollArea>
          </CardContent>
        </Card>
      </div>

      <MatchFlowFooter
        label="Encerrar partida"
        onClick={() => {
          finishLiveMatch()
          navigate('/match/post')
        }}
      >
        Simulação mockada — minuto {live.minute}.
      </MatchFlowFooter>
    </>
  )
}
