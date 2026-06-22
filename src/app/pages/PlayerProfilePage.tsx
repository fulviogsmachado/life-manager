import { Link, useParams, useSearchParams } from 'react-router-dom'
import { PageHeader, MoraleBar, MoneyText } from '../components/PagePrimitives'
import { PlayerProfileNav } from '../player/PlayerProfileNav'
import { resolvePlayerNavigation } from '../player/playerNavigation'
import { getPlayerProfileById } from '../../mocks/game'
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/shadcn/card'
import { Badge } from '../../components/ui/shadcn/badge'
import { Button } from '../../components/ui/shadcn/button'
import { Progress } from '../../components/ui/shadcn/progress'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../components/ui/shadcn/tabs'

const mockAttributes = [
  { group: 'Físico', attrs: [{ n: 'Velocidade', v: 14 }, { n: 'Resistência', v: 13 }, { n: 'Força', v: 12 }] },
  { group: 'Técnico', attrs: [{ n: 'Passe', v: 15 }, { n: 'Finalização', v: 16 }, { n: 'Drible', v: 14 }] },
  { group: 'Mental', attrs: [{ n: 'Decisão', v: 15 }, { n: 'Compostura', v: 14 }, { n: 'Trabalho de equipe', v: 16 }] },
]

export function PlayerProfilePage() {
  const { playerId } = useParams()
  const [searchParams] = useSearchParams()
  const player = playerId ? getPlayerProfileById(playerId) : undefined
  const navigation = player
    ? resolvePlayerNavigation(searchParams, player.name)
    : resolvePlayerNavigation(searchParams, 'Jogador')

  if (!player) {
    return (
      <div>
        <PlayerProfileNav navigation={navigation} />
        <div className="flex min-h-[40vh] flex-col items-center justify-center gap-4 p-8">
          <p className="text-[var(--color-muted)]">Jogador não encontrado.</p>
          <Button asChild variant="secondary">
            <Link to={navigation.returnPath}>{navigation.returnLabel}</Link>
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div>
      <PlayerProfileNav navigation={navigation} />

      <PageHeader
        title={player.name}
        subtitle={`${player.position} · ${player.age} anos · ${player.nationality}`}
        actions={
          <>
            <Button variant="secondary">Negociar contrato</Button>
            <Button variant="outline">Lista de transferência</Button>
          </>
        }
      />

      <div className="grid gap-6 p-6 lg:grid-cols-3 md:p-8">
        <Card>
          <CardContent className="flex flex-col items-center p-8 text-center">
            <div className="flex size-24 items-center justify-center rounded-full border-2 border-[var(--color-brand)] bg-[var(--color-brand)]/10 text-3xl font-bold text-[var(--color-brand)]">
              {player.overall}
            </div>
            <p className="type-micro-label mt-4 text-[var(--color-muted)]">Overall</p>
            <div className="mt-6 grid w-full grid-cols-2 gap-4 type-body-sm">
              <div><p className="text-[var(--color-muted)]">Potencial</p><p className="font-bold">{player.potential}</p></div>
              <div><p className="text-[var(--color-muted)]">Valor</p><MoneyText value={player.value} /></div>
              <div><p className="text-[var(--color-muted)]">Salário/sem</p><MoneyText value={player.wage} /></div>
              <div><p className="text-[var(--color-muted)]">Contrato</p><p>{player.contractEnds}</p></div>
            </div>
            <div className="mt-6 w-full space-y-3 text-left">
              <div><p className="type-caption text-[var(--color-muted)]">Moral</p><MoraleBar value={player.morale} /></div>
              <div><p className="type-caption text-[var(--color-muted)]">Condicionamento</p><Progress value={player.fitness} /></div>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader><CardTitle>Estatísticas & atributos</CardTitle></CardHeader>
          <CardContent>
            <Tabs defaultValue="stats">
              <TabsList>
                <TabsTrigger value="stats">Estatísticas</TabsTrigger>
                <TabsTrigger value="attrs">Atributos</TabsTrigger>
                <TabsTrigger value="contract">Contrato</TabsTrigger>
              </TabsList>
              <TabsContent value="stats" className="grid grid-cols-3 gap-4 pt-4">
                <div className="rounded-lg border border-[var(--color-edge)] p-4 text-center">
                  <p className="type-stat-lg">{player.apps}</p><p className="type-caption text-[var(--color-muted)]">Jogos</p>
                </div>
                <div className="rounded-lg border border-[var(--color-edge)] p-4 text-center">
                  <p className="type-stat-lg">{player.goals}</p><p className="type-caption text-[var(--color-muted)]">Gols</p>
                </div>
                <div className="rounded-lg border border-[var(--color-edge)] p-4 text-center">
                  <p className="type-stat-lg">{player.assists}</p><p className="type-caption text-[var(--color-muted)]">Assist.</p>
                </div>
              </TabsContent>
              <TabsContent value="attrs" className="space-y-6 pt-4">
                {mockAttributes.map((g) => (
                  <div key={g.group}>
                    <p className="type-section-title mb-3">{g.group}</p>
                    <div className="space-y-2">
                      {g.attrs.map((a) => (
                        <div key={a.n} className="flex items-center gap-3">
                          <span className="w-36 type-body-sm text-[var(--color-muted)]">{a.n}</span>
                          <Progress value={a.v * 6.25} className="flex-1" />
                          <span className="w-6 text-right font-bold">{a.v}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </TabsContent>
              <TabsContent value="contract" className="space-y-3 pt-4 type-body-sm">
                <div className="flex justify-between"><span className="text-[var(--color-muted)]">Salário semanal</span><MoneyText value={player.wage} /></div>
                <div className="flex justify-between"><span className="text-[var(--color-muted)]">Término</span><span>{player.contractEnds}</span></div>
                <div className="flex justify-between"><span className="text-[var(--color-muted)]">Cláusula rescisória</span><Badge variant="secondary">Confidencial</Badge></div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
