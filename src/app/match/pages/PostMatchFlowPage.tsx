import { useNavigate } from 'react-router-dom'
import { Trophy } from 'lucide-react'
import { mockMatchFixture, mockMatchResult } from '../../../mocks/matchFlow'
import { FormBadge } from '../../components/PagePrimitives'
import { Badge } from '../../../components/ui/shadcn/badge'
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/shadcn/card'
import { MatchFlowFooter } from '../MatchFlowFooter'

export function PostMatchFlowPage() {
  const navigate = useNavigate()
  const fixture = mockMatchFixture
  const result = mockMatchResult
  const won = result.homeGoals > result.awayGoals

  return (
    <>
      <div className="flex-1 space-y-6 p-5 md:p-8">
        <Card
          className={
            won
              ? 'border-[var(--color-good)]/40 bg-[var(--color-good)]/5'
              : 'border-[var(--color-edge)]'
          }
        >
          <CardContent className="p-8 text-center">
            <Badge variant={won ? 'success' : 'secondary'} className="mb-4">
              {won ? 'Vitória' : 'Resultado final'}
            </Badge>
            <p className="type-stat-xl tabular-nums">
              {fixture.homeShort} {result.homeGoals} – {result.awayGoals} {fixture.awayShort}
            </p>
            <p className="type-body-sm mx-auto mt-4 max-w-lg text-[var(--color-muted-variant)]">
              {result.narrative}
            </p>
          </CardContent>
        </Card>

        <div className="grid gap-4 sm:grid-cols-3">
          <Card>
            <CardContent className="p-4 text-center">
              <p className="type-micro-label text-[var(--color-muted)]">Finalizações</p>
              <p className="type-stat-lg mt-1">
                {result.homeShots} – {result.awayShots}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <p className="type-micro-label text-[var(--color-muted)]">Posse</p>
              <p className="type-stat-lg mt-1">{result.possessionHome}%</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <p className="type-micro-label text-[var(--color-muted)]">Destaque</p>
              <p className="mt-1 flex items-center justify-center gap-1 font-semibold">
                <Trophy className="size-4 text-[var(--color-brand)]" />
                {result.manOfTheMatch}
              </p>
              <p className="type-caption text-[var(--color-muted)]">{result.manOfTheMatchRating}</p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Forma recente atualizada</CardTitle>
          </CardHeader>
          <CardContent className="flex gap-2">
            {['V', 'E', 'V', 'V', 'V'].map((r, i) => (
              <FormBadge key={i} result={r} />
            ))}
          </CardContent>
        </Card>
      </div>

      <MatchFlowFooter
        label="Voltar ao Escritório"
        onClick={() => navigate('/')}
      >
        Temporada continua — confira decisões pendentes no Escritório.
      </MatchFlowFooter>
    </>
  )
}
