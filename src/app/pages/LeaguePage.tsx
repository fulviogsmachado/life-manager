import { PageHeader } from '../components/PagePrimitives'
import { mockClub, mockLeagueTable } from '../../mocks/game'
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/shadcn/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../components/ui/shadcn/table'
import { Badge } from '../../components/ui/shadcn/badge'

export function LeaguePage() {
  return (
    <div>
      <PageHeader title="Classificação" subtitle="Liga Nacional — Divisão 1 · Rodada 22" />

      <div className="p-6 md:p-8">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              Tabela
              <Badge variant="secondary">{mockClub.name}</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0 pb-2">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>#</TableHead>
                  <TableHead>Clube</TableHead>
                  <TableHead>J</TableHead>
                  <TableHead>V</TableHead>
                  <TableHead>E</TableHead>
                  <TableHead>D</TableHead>
                  <TableHead>GP</TableHead>
                  <TableHead>GC</TableHead>
                  <TableHead>SG</TableHead>
                  <TableHead>Pts</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {mockLeagueTable.map((row) => (
                  <TableRow
                    key={row.club}
                    className={row.highlight ? 'bg-[var(--color-brand)]/10' : undefined}
                  >
                    <TableCell className="font-bold">{row.pos}</TableCell>
                    <TableCell className="font-medium">{row.club}</TableCell>
                    <TableCell>{row.played}</TableCell>
                    <TableCell>{row.won}</TableCell>
                    <TableCell>{row.drawn}</TableCell>
                    <TableCell>{row.lost}</TableCell>
                    <TableCell>{row.gf}</TableCell>
                    <TableCell>{row.ga}</TableCell>
                    <TableCell className={row.gd >= 0 ? 'text-[var(--color-good)]' : 'text-[var(--color-bad)]'}>
                      {row.gd > 0 ? '+' : ''}{row.gd}
                    </TableCell>
                    <TableCell className="font-bold text-[var(--color-brand)]">{row.pts}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
