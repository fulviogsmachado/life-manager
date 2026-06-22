import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { PageHeader, MoneyText } from '../components/PagePrimitives'
import { ListPagination } from '../components/ListPagination'
import { buildPlayerProfilePath, paginateItems } from '../player/playerNavigation'
import { useListPageQuery } from '../player/useListPageQuery'
import { mockTransferTargets } from '../../mocks/game'
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/shadcn/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../components/ui/shadcn/table'
import { Badge } from '../../components/ui/shadcn/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../components/ui/shadcn/tabs'
import { Button } from '../../components/ui/shadcn/button'
import { Input } from '../../components/ui/shadcn/input'


const interestVariant = (i: string) =>
  i === 'Alta' ? 'success' : i === 'Média' ? 'warning' : ('secondary' as const)

export function TransfersPage() {
  const navigate = useNavigate()
  const { query, pageSize, setSearch, setPage, setTab } = useListPageQuery({
    basePath: '/transfers',
    pageSize: 2,
    defaultTab: 'targets',
  })

  const filteredTargets = useMemo(() => {
    const term = query.q.trim().toLowerCase()
    return mockTransferTargets.filter(
      (target) =>
        !term ||
        target.name.toLowerCase().includes(term) ||
        target.club.toLowerCase().includes(term) ||
        target.position.toLowerCase().includes(term),
    )
  }, [query.q])

  const pagination = useMemo(
    () => paginateItems(filteredTargets, query.page, pageSize),
    [filteredTargets, query.page, pageSize],
  )

  const openPlayer = (playerId: string) => {
    navigate(buildPlayerProfilePath(playerId, 'transfers', query))
  }

  return (
    <div>
      <PageHeader
        title="Transferências"
        subtitle="Janela aberta · Orçamento: €12M"
        actions={
          <>
            <Input
              placeholder="Buscar alvo..."
              className="w-48"
              value={query.q}
              onChange={(event) => setSearch(event.target.value)}
            />
            <Button>Lista de observação</Button>
          </>
        }
      />

      <div className="p-6 md:p-8">
        <Tabs value={query.tab || 'targets'} onValueChange={setTab}>
          <TabsList>
            <TabsTrigger value="targets">Alvos</TabsTrigger>
            <TabsTrigger value="offers">Propostas</TabsTrigger>
            <TabsTrigger value="listed">À venda</TabsTrigger>
            <TabsTrigger value="history">Histórico</TabsTrigger>
          </TabsList>

          <TabsContent value="targets">
            <Card>
              <CardHeader><CardTitle>Jogadores monitorados</CardTitle></CardHeader>
              <CardContent className="p-0 pb-2">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Jogador</TableHead>
                      <TableHead>Clube</TableHead>
                      <TableHead>Pos</TableHead>
                      <TableHead>Valor</TableHead>
                      <TableHead>Salário</TableHead>
                      <TableHead>Interesse</TableHead>
                      <TableHead></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {pagination.items.map((t) => (
                      <TableRow
                        key={t.id}
                        className="cursor-pointer"
                        onClick={() => openPlayer(t.id)}
                      >
                        <TableCell>
                          <p className="font-medium">{t.name}</p>
                          <p className="type-caption text-[var(--color-muted)]">{t.age} anos</p>
                        </TableCell>
                        <TableCell>{t.club}</TableCell>
                        <TableCell><Badge variant="outline">{t.position}</Badge></TableCell>
                        <TableCell><MoneyText value={t.value} /></TableCell>
                        <TableCell><MoneyText value={t.wage} /></TableCell>
                        <TableCell><Badge variant={interestVariant(t.interest)}>{t.interest}</Badge></TableCell>
                        <TableCell>
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={(event) => {
                              event.stopPropagation()
                              openPlayer(t.id)
                            }}
                          >
                            Ver perfil
                          </Button>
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
          </TabsContent>

          <TabsContent value="offers">
            <Card>
              <CardContent className="flex min-h-[200px] items-center justify-center p-8 text-[var(--color-muted)]">
                Nenhuma proposta ativa no momento.
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="listed">
            <Card>
              <CardContent className="flex min-h-[200px] items-center justify-center p-8 text-[var(--color-muted)]">
                Nenhum jogador listado para venda.
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="history">
            <Card>
              <CardContent className="flex min-h-[200px] items-center justify-center p-8 text-[var(--color-muted)]">
                Histórico de transferências da temporada.
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
