import { PageHeader } from '../components/PagePrimitives'
import { mockTrainingWeek } from '../../mocks/game'
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/shadcn/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../components/ui/shadcn/table'
import { Badge } from '../../components/ui/shadcn/badge'
import { Progress } from '../../components/ui/shadcn/progress'
import { Button } from '../../components/ui/shadcn/button'

const loadVariant = (load: string) => {
  if (load.includes('Intenso')) return 'warning' as const
  if (load.includes('leve') || load === '—') return 'secondary' as const
  return 'default' as const
}

export function TrainingPage() {
  return (
    <div>
      <PageHeader
        title="Treinamento"
        subtitle="Semana 22 · Carga geral: Normal"
        actions={<Button variant="secondary">Editar plano</Button>}
      />

      <div className="grid gap-6 p-6 md:grid-cols-3 md:p-8">
        <Card className="md:col-span-2">
          <CardHeader><CardTitle>Calendário semanal</CardTitle></CardHeader>
          <CardContent className="p-0 pb-2">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Dia</TableHead>
                  <TableHead>Sessão</TableHead>
                  <TableHead>Carga</TableHead>
                  <TableHead>Foco</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {mockTrainingWeek.map((row) => (
                  <TableRow key={row.day}>
                    <TableCell className="font-medium">{row.day}</TableCell>
                    <TableCell>{row.session}</TableCell>
                    <TableCell><Badge variant={loadVariant(row.load)}>{row.load}</Badge></TableCell>
                    <TableCell className="text-[var(--color-muted)]">{row.focus}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader><CardTitle>Intensidade</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div>
                <div className="mb-2 flex justify-between type-caption"><span>Físico</span><span>72%</span></div>
                <Progress value={72} />
              </div>
              <div>
                <div className="mb-2 flex justify-between type-caption"><span>Técnico</span><span>58%</span></div>
                <Progress value={58} />
              </div>
              <div>
                <div className="mb-2 flex justify-between type-caption"><span>Tático</span><span>81%</span></div>
                <Progress value={81} />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>Risco de lesão</CardTitle></CardHeader>
            <CardContent>
              <p className="type-stat-lg text-[var(--color-good)]">Baixo</p>
              <p className="type-caption mt-2 text-[var(--color-muted)]">Elenco bem distribuído. 1 jogador em recuperação.</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
