import { PageHeader, MoneyText } from '../components/PagePrimitives'
import { mockStaff } from '../../mocks/game'
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/shadcn/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../components/ui/shadcn/table'
import { Badge } from '../../components/ui/shadcn/badge'
import { Button } from '../../components/ui/shadcn/button'

export function StaffPage() {
  return (
    <div>
      <PageHeader
        title="Comissão Técnica"
        subtitle={`${mockStaff.length} membros · folha: €37k/semana`}
        actions={<Button variant="secondary">Mercado de staff</Button>}
      />

      <div className="p-6 md:p-8">
        <Card>
          <CardHeader><CardTitle>Equipe técnica</CardTitle></CardHeader>
          <CardContent className="p-0 pb-2">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nome</TableHead>
                  <TableHead>Função</TableHead>
                  <TableHead>Especialidade</TableHead>
                  <TableHead>Atributo</TableHead>
                  <TableHead>Salário/sem</TableHead>
                  <TableHead></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {mockStaff.map((s) => (
                  <TableRow key={s.id}>
                    <TableCell className="font-medium">{s.name}</TableCell>
                    <TableCell>{s.role}</TableCell>
                    <TableCell><Badge variant="outline">{s.specialty}</Badge></TableCell>
                    <TableCell className="font-bold text-[var(--color-brand)]">{s.rating}/20</TableCell>
                    <TableCell><MoneyText value={s.wage} /></TableCell>
                    <TableCell><Button size="sm" variant="ghost">Contrato</Button></TableCell>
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
