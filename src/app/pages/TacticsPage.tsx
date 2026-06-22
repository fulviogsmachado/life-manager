import { PageHeader, PitchMini } from '../components/PagePrimitives'
import { getPlayerById, mockFormation } from '../../mocks/game'
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/shadcn/card'
import { Badge } from '../../components/ui/shadcn/badge'
import { Button } from '../../components/ui/shadcn/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../components/ui/shadcn/tabs'

export function TacticsPage() {
  return (
    <div>
      <PageHeader
        title="Táticas"
        subtitle={`Formação: ${mockFormation.name} · ${mockFormation.style}`}
        actions={<Button variant="secondary">Salvar preset</Button>}
      />

      <div className="grid gap-6 p-6 lg:grid-cols-3 md:p-8">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Campo tático</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="relative mx-auto max-w-md">
              <PitchMini className="min-h-[420px]" />
              {mockFormation.slots.map((slot) => {
                const player = slot.playerId ? getPlayerById(slot.playerId) : null
                return (
                  <div
                    key={`${slot.role}-${slot.x}`}
                    className="absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center"
                    style={{ left: `${slot.x}%`, top: `${slot.y}%` }}
                  >
                    <div className="flex size-9 items-center justify-center rounded-full border-2 border-[var(--color-brand)] bg-[var(--color-panel)] text-[10px] font-bold">
                      {slot.role}
                    </div>
                    {player && (
                      <span className="mt-1 max-w-[4.5rem] truncate rounded bg-black/50 px-1 text-[9px]">
                        {player.name.split(' ').pop()}
                      </span>
                    )}
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader><CardTitle>Instruções</CardTitle></CardHeader>
            <CardContent className="space-y-3 type-body-sm">
              <div className="flex justify-between"><span className="text-[var(--color-muted)]">Mentalidade</span><Badge>{mockFormation.mentality}</Badge></div>
              <div className="flex justify-between"><span className="text-[var(--color-muted)]">Estilo</span><Badge variant="secondary">{mockFormation.style}</Badge></div>
              <div className="flex justify-between"><span className="text-[var(--color-muted)]">Linha defensiva</span><Badge variant="outline">{mockFormation.line}</Badge></div>
              <div className="flex justify-between"><span className="text-[var(--color-muted)]">Pressing</span><Badge variant="outline">{mockFormation.pressing}</Badge></div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Presets</CardTitle></CardHeader>
            <CardContent>
              <Tabs defaultValue="home">
                <TabsList className="w-full">
                  <TabsTrigger value="home" className="flex-1">Casa</TabsTrigger>
                  <TabsTrigger value="away" className="flex-1">Fora</TabsTrigger>
                  <TabsTrigger value="big" className="flex-1">Big match</TabsTrigger>
                </TabsList>
                <TabsContent value="home" className="type-body-sm text-[var(--color-muted)]">
                  Posse alta, laterais sobrepostos, meia armador livre.
                </TabsContent>
                <TabsContent value="away" className="type-body-sm text-[var(--color-muted)]">
                  Bloco médio, transição rápida pelos extremos.
                </TabsContent>
                <TabsContent value="big" className="type-body-sm text-[var(--color-muted)]">
                  Pressing intenso, linha alta, risco calculado.
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
