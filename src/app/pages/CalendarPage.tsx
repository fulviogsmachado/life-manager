import { PageHeader } from '../components/PagePrimitives'
import { mockFixtures } from '../../mocks/game'
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/shadcn/card'
import { Badge } from '../../components/ui/shadcn/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../components/ui/shadcn/tabs'

export function CalendarPage() {
  const upcoming = mockFixtures.filter((f) => !f.played)
  const played = mockFixtures.filter((f) => f.played)

  return (
    <div>
      <PageHeader title="Calendário" subtitle="Competições · Liga Nacional e Copa" />

      <div className="p-6 md:p-8">
        <Tabs defaultValue="upcoming">
          <TabsList>
            <TabsTrigger value="upcoming">Próximos</TabsTrigger>
            <TabsTrigger value="played">Resultados</TabsTrigger>
          </TabsList>

          <TabsContent value="upcoming">
            <Card>
              <CardHeader><CardTitle>Próximos jogos</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                {upcoming.map((f) => (
                  <div key={f.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[var(--color-edge)] p-4">
                    <div>
                      <Badge variant="outline" className="mb-2">{f.competition}</Badge>
                      <p className="font-medium">{f.home} vs {f.away}</p>
                      <p className="type-caption text-[var(--color-muted)]">{f.date} · {f.venue}</p>
                    </div>
                    <Badge>{f.venue}</Badge>
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="played">
            <Card>
              <CardHeader><CardTitle>Resultados recentes</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                {played.map((f) => (
                  <div key={f.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[var(--color-edge)] bg-[var(--color-panel-2)] p-4">
                    <div>
                      <p className="font-medium">{f.home} {f.score} {f.away}</p>
                      <p className="type-caption text-[var(--color-muted)]">{f.date} · {f.competition}</p>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
