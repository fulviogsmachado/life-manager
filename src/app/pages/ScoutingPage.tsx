import { PageHeader, MoneyText } from '../components/PagePrimitives'
import { mockScoutReports } from '../../mocks/game'
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/shadcn/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../components/ui/shadcn/table'
import { Badge } from '../../components/ui/shadcn/badge'
import { Progress } from '../../components/ui/shadcn/progress'
import { Button } from '../../components/ui/shadcn/button'

export function ScoutingPage() {
  return (
    <div>
      <PageHeader
        title="Scouting"
        subtitle="3 relatórios concluídos · 1 missão em andamento"
        actions={<Button>Nova missão</Button>}
      />

      <div className="grid gap-6 p-6 md:grid-cols-3 md:p-8">
        <Card className="md:col-span-2">
          <CardHeader><CardTitle>Relatórios recentes</CardTitle></CardHeader>
          <CardContent className="p-0 pb-2">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Jogador</TableHead>
                  <TableHead>Clube</TableHead>
                  <TableHead>Pos</TableHead>
                  <TableHead>OVR</TableHead>
                  <TableHead>POT</TableHead>
                  <TableHead>Precisão</TableHead>
                  <TableHead>Custo</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {mockScoutReports.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell>
                      <p className="font-medium">{r.player}</p>
                      <p className="type-caption text-[var(--color-muted)]">{r.age} anos</p>
                    </TableCell>
                    <TableCell>{r.club}</TableCell>
                    <TableCell><Badge variant="outline">{r.position}</Badge></TableCell>
                    <TableCell>{r.overall}</TableCell>
                    <TableCell className="text-[var(--color-brand)]">{r.potential}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Progress value={r.accuracy} className="w-16" />
                        <span className="type-caption">{r.accuracy}%</span>
                      </div>
                    </TableCell>
                    <TableCell><MoneyText value={r.cost} /></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Rede de scouts</CardTitle></CardHeader>
          <CardContent className="space-y-4 type-body-sm">
            <div className="rounded-lg border border-[var(--color-edge)] p-3">
              <p className="font-medium">Victor Lang</p>
              <p className="type-caption text-[var(--color-muted)]">Chefe · América do Sul</p>
              <Badge className="mt-2" variant="secondary">Disponível</Badge>
            </div>
            <div className="rounded-lg border border-[var(--color-edge)] p-3 opacity-70">
              <p className="font-medium">Missão ativa</p>
              <p className="type-caption text-[var(--color-muted)]">Extremos · Europa · 4 dias restantes</p>
              <Progress value={45} className="mt-3" />
            </div>
            <Button className="w-full" variant="secondary">Contratar scout</Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
