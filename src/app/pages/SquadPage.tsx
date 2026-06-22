import { useMemo, useState } from 'react'
import { PageHeader, MoraleBar, MoneyText } from '../components/PagePrimitives'
import { ListPagination } from '../components/ListPagination'
import { PlayerDrawer } from '../components/PlayerDrawer'
import { paginateItems } from '../player/playerNavigation'
import { useListPageQuery } from '../player/useListPageQuery'
import { mockPlayers, type MockPlayer } from '../../mocks/game'
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/shadcn/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../components/ui/shadcn/table'
import { Badge } from '../../components/ui/shadcn/badge'
import { Input } from '../../components/ui/shadcn/input'
import { cn } from '../../lib/utils'

const POSITIONS = ['', 'GOL', 'ZAG', 'LAT', 'VOL', 'MEI', 'PE', 'PD', 'ATA'] as const

export function SquadPage() {
  const [selectedPlayer, setSelectedPlayer] = useState<MockPlayer | null>(null)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const { query, pageSize, setSearch, setPosition, setPage } = useListPageQuery({
    basePath: '/squad',
    pageSize: 6,
  })

  const filtered = useMemo(() => {
    const term = query.q.trim().toLowerCase()
    return mockPlayers.filter((player) => {
      const matchesSearch =
        !term ||
        player.name.toLowerCase().includes(term) ||
        player.nationality.toLowerCase().includes(term)
      const matchesPos = !query.pos || player.position === query.pos
      return matchesSearch && matchesPos
    })
  }, [query.pos, query.q])

  const pagination = useMemo(
    () => paginateItems(filtered, query.page, pageSize),
    [filtered, query.page, pageSize],
  )

  const openDrawer = (player: MockPlayer) => {
    setSelectedPlayer(player)
    setDrawerOpen(true)
  }

  const handleDrawerOpenChange = (open: boolean) => {
    setDrawerOpen(open)
    if (!open) setSelectedPlayer(null)
  }

  return (
    <div>
      <PageHeader
        title="Elenco"
        subtitle={`${filtered.length} jogadores · plantel principal`}
        actions={
          <>
            <Input
              placeholder="Buscar jogador..."
              className="w-48"
              value={query.q}
              onChange={(event) => setSearch(event.target.value)}
            />
            <select
              value={query.pos}
              onChange={(event) => setPosition(event.target.value)}
              className="h-9 rounded-md border border-[var(--color-edge)] bg-[var(--color-panel)] px-3 text-sm"
              aria-label="Filtrar posição"
            >
              <option value="">Todas posições</option>
              {POSITIONS.filter(Boolean).map((pos) => (
                <option key={pos} value={pos}>
                  {pos}
                </option>
              ))}
            </select>
          </>
        }
      />

      <div className="p-6 md:p-8">
        <Card>
          <CardHeader>
            <CardTitle>Plantel — Temporada 2026/27</CardTitle>
          </CardHeader>
          <CardContent className="p-0 pb-2">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Jogador</TableHead>
                  <TableHead>Pos</TableHead>
                  <TableHead>Idade</TableHead>
                  <TableHead>OVR</TableHead>
                  <TableHead>POT</TableHead>
                  <TableHead>Moral</TableHead>
                  <TableHead>Cond.</TableHead>
                  <TableHead>G/A</TableHead>
                  <TableHead>Valor</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {pagination.items.map((p) => (
                  <TableRow
                    key={p.id}
                    tabIndex={0}
                    role="button"
                    aria-label={`Abrir detalhes de ${p.name}`}
                    data-state={selectedPlayer?.id === p.id && drawerOpen ? 'selected' : undefined}
                    className={cn(
                      'cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-brand)] focus-visible:ring-inset',
                      selectedPlayer?.id === p.id && drawerOpen && 'bg-[var(--color-brand)]/5',
                    )}
                    onClick={() => openDrawer(p)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault()
                        openDrawer(p)
                      }
                    }}
                  >
                    <TableCell>
                      <div>
                        <p className="font-medium">{p.name}</p>
                        <p className="type-caption text-[var(--color-muted)]">{p.nationality}</p>
                      </div>
                    </TableCell>
                    <TableCell><Badge variant="outline">{p.position}</Badge></TableCell>
                    <TableCell>{p.age}</TableCell>
                    <TableCell className="font-bold text-[var(--color-brand)]">{p.overall}</TableCell>
                    <TableCell>{p.potential}</TableCell>
                    <TableCell><MoraleBar value={p.morale} /></TableCell>
                    <TableCell>{p.fitness}%</TableCell>
                    <TableCell className="tabular-nums">{p.goals}/{p.assists}</TableCell>
                    <TableCell><MoneyText value={p.value} /></TableCell>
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
      </div>

      <PlayerDrawer
        player={selectedPlayer}
        open={drawerOpen}
        onOpenChange={handleDrawerOpenChange}
        origin="squad"
        listQuery={query}
      />
    </div>
  )
}
