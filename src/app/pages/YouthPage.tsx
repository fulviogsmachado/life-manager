import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { PageHeader } from '../components/PagePrimitives'
import { ListPagination } from '../components/ListPagination'
import { buildPlayerProfilePath, paginateItems } from '../player/playerNavigation'
import { useListPageQuery } from '../player/useListPageQuery'
import { mockYouthPlayers } from '../../mocks/game'
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/shadcn/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../components/ui/shadcn/table'
import { Badge } from '../../components/ui/shadcn/badge'
import { Progress } from '../../components/ui/shadcn/progress'
import { Button } from '../../components/ui/shadcn/button'
import { Input } from '../../components/ui/shadcn/input'

export function YouthPage() {
  const navigate = useNavigate()
  const { query, pageSize, setSearch, setPage } = useListPageQuery({
    basePath: '/youth',
    pageSize: 2,
  })

  const filtered = useMemo(() => {
    const term = query.q.trim().toLowerCase()
    return mockYouthPlayers.filter(
      (player) =>
        !term ||
        player.name.toLowerCase().includes(term) ||
        player.position.toLowerCase().includes(term),
    )
  }, [query.q])

  const pagination = useMemo(
    () => paginateItems(filtered, query.page, pageSize),
    [filtered, query.page, pageSize],
  )

  const openPlayer = (playerId: string) => {
    navigate(buildPlayerProfilePath(playerId, 'youth', query))
  }

  return (
    <div>
      <PageHeader
        title="Base / Juvenil"
        subtitle={`${filtered.length} prospectos · Sub-20`}
        actions={
          <>
            <Input
              placeholder="Buscar prospecto..."
              className="w-48"
              value={query.q}
              onChange={(event) => setSearch(event.target.value)}
            />
            <Button variant="secondary">Recrutamento</Button>
          </>
        }
      />

      <div className="grid gap-6 p-6 md:grid-cols-3 md:p-8">
        <Card className="md:col-span-2">
          <CardHeader><CardTitle>Promessas do clube</CardTitle></CardHeader>
          <CardContent className="p-0 pb-2">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nome</TableHead>
                  <TableHead>Idade</TableHead>
                  <TableHead>Pos</TableHead>
                  <TableHead>Potencial</TableHead>
                  <TableHead>Prontidão</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {pagination.items.map((y) => (
                  <TableRow
                    key={y.id}
                    className="cursor-pointer"
                    onClick={() => openPlayer(y.id)}
                  >
                    <TableCell className="font-medium">{y.name}</TableCell>
                    <TableCell>{y.age}</TableCell>
                    <TableCell><Badge variant="outline">{y.position}</Badge></TableCell>
                    <TableCell className="text-[var(--color-brand)]">{y.potential}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Progress value={y.readiness} className="w-20" />
                        <span className="type-caption">{y.readiness}%</span>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            <ListPagination
              page={pagination.page}
              totalPages={pagination.totalPages}
              totalItems={pagination.totalItems}
              onPageChange={setPage}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Instalações</CardTitle></CardHeader>
          <CardContent className="space-y-3 type-body-sm">
            <div className="flex justify-between"><span className="text-[var(--color-muted)]">Centro de formação</span><Badge variant="success">Nível 3</Badge></div>
            <div className="flex justify-between"><span className="text-[var(--color-muted)]">Rede de olheiros</span><Badge variant="secondary">Regional</Badge></div>
            <div className="flex justify-between"><span className="text-[var(--color-muted)]">Jovens no plantel</span><span>3</span></div>
            <Button className="mt-4 w-full" variant="secondary">Melhorar instalações</Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
