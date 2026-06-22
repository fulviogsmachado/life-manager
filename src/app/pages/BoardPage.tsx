import { PageHeader, StatCard } from '../components/PagePrimitives'
import { mockClub, mockDashboardWidgets } from '../../mocks/game'
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/shadcn/card'
import { Badge } from '../../components/ui/shadcn/badge'
import { Progress } from '../../components/ui/shadcn/progress'
import { Button } from '../../components/ui/shadcn/button'

export function BoardPage() {
  return (
    <div>
      <PageHeader title="Diretoria" subtitle="Relacionamento com o board e objetivos da temporada" />

      <div className="grid gap-6 p-6 md:grid-cols-3 md:p-8">
        <Card className="md:col-span-2">
          <CardHeader><CardTitle>Objetivos 2026/27</CardTitle></CardHeader>
          <CardContent className="space-y-5">
            {[
              { label: 'Terminar no G4', status: 'No prazo', progress: 72, variant: 'success' as const },
              { label: 'Chegar à semi da Copa', status: 'Em risco', progress: 40, variant: 'warning' as const },
              { label: 'Desenvolver 2 jovens', status: 'No prazo', progress: 55, variant: 'default' as const },
              { label: 'Manter finanças saudáveis', status: 'Cumprido', progress: 90, variant: 'success' as const },
            ].map((obj) => (
              <div key={obj.label}>
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <span className="font-medium">{obj.label}</span>
                  <Badge variant={obj.variant}>{obj.status}</Badge>
                </div>
                <Progress value={obj.progress} />
              </div>
            ))}
          </CardContent>
        </Card>

        <div className="space-y-4">
          <StatCard
            label="Confiança do board"
            value={`${mockDashboardWidgets.boardConfidence}%`}
            progress={mockDashboardWidgets.boardConfidence}
          />
          <Card>
            <CardHeader><CardTitle>Reunião</CardTitle></CardHeader>
            <CardContent className="space-y-3 type-body-sm">
              <p className="text-[var(--color-muted)]">Próxima reunião trimestral agendada para dezembro.</p>
              <div className="rounded-lg border border-[var(--color-edge)] p-3">
                <p className="font-medium">{mockClub.name}</p>
                <p className="type-caption text-[var(--color-muted)]">Reputação {mockClub.reputation}/100</p>
              </div>
              <Button className="w-full" variant="secondary">Solicitar reunião</Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
