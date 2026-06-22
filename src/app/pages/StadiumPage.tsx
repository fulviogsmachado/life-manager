import { PageHeader, MoneyText, StatCard } from '../components/PagePrimitives'
import { mockClub } from '../../mocks/game'
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/shadcn/card'
import { Badge } from '../../components/ui/shadcn/badge'
import { Button } from '../../components/ui/shadcn/button'
import { Progress } from '../../components/ui/shadcn/progress'

export function StadiumPage() {
  return (
    <div>
      <PageHeader
        title="Estádio & Infraestrutura"
        subtitle={mockClub.stadium}
        actions={<Button variant="secondary">Planejar expansão</Button>}
      />

      <div className="grid gap-6 p-6 md:grid-cols-3 md:p-8">
        <div className="space-y-4 md:col-span-2">
          <Card>
            <CardHeader><CardTitle>Estádio principal</CardTitle></CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <StatCard label="Capacidade" value={mockClub.capacity.toLocaleString('pt-BR')} />
              <StatCard label="Qualidade" value="4/5" progress={80} />
              <StatCard label="Ocupação média" value="78%" progress={78} variant="success" />
              <StatCard label="Ingresso médio" value="€42" />
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Centro de treinamento</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              {[
                { name: 'Campo principal', level: 4 },
                { name: 'Academia médica', level: 3 },
                { name: 'Análise de vídeo', level: 3 },
                { name: 'Recuperação / SPA', level: 2 },
              ].map((item) => (
                <div key={item.name}>
                  <div className="mb-2 flex justify-between type-body-sm">
                    <span>{item.name}</span>
                    <Badge variant="secondary">Nível {item.level}</Badge>
                  </div>
                  <Progress value={item.level * 20} />
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader><CardTitle>Expansão pendente</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <p className="type-body-sm text-[var(--color-muted)]">
              Ampliar arquibancada norte para 48.000 lugares.
            </p>
            <div className="flex justify-between type-body-sm">
              <span>Custo</span>
              <MoneyText value={8_500_000} />
            </div>
            <div className="flex justify-between type-body-sm">
              <span>Conclusão</span>
              <span>Mar/2027</span>
            </div>
            <Progress value={35} />
            <p className="type-caption text-[var(--color-muted)]">35% concluído</p>
            <Button className="w-full">Ver detalhes</Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
