import { PageHeader, MoneyText, StatCard } from '../components/PagePrimitives'
import { mockFinances } from '../../mocks/game'
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/shadcn/card'
import { Badge } from '../../components/ui/shadcn/badge'
import { Progress } from '../../components/ui/shadcn/progress'
import { Separator } from '../../components/ui/shadcn/separator'

export function FinancesPage() {
  const wageUsage = Math.round((mockFinances.wageBill / mockFinances.wageBudget) * 100)

  return (
    <div>
      <PageHeader title="Finanças" subtitle="Relatório mensal · Fair Play: Conforme" />

      <div className="space-y-6 p-6 md:p-8">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard label="Caixa" value={<MoneyText value={mockFinances.balance} />} />
          <StatCard label="Orçamento de transferências" value={<MoneyText value={mockFinances.transferBudget} />} variant="success" />
          <StatCard label="Folha salarial" value={<MoneyText value={mockFinances.wageBill} />} hint={`${wageUsage}% do teto`} progress={wageUsage} />
          <StatCard label="Teto salarial" value={<MoneyText value={mockFinances.wageBudget} />} />
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                Receitas
                <Badge variant="success">+€1.875M/mês</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {mockFinances.revenues.map((r) => (
                <div key={r.label} className="flex items-center justify-between">
                  <span className="text-[var(--color-muted)]">{r.label}</span>
                  <MoneyText value={r.value} />
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                Despesas
                <Badge variant="destructive">-€423k/mês</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {mockFinances.expenses.map((e) => (
                <div key={e.label} className="flex items-center justify-between">
                  <span className="text-[var(--color-muted)]">{e.label}</span>
                  <span className="text-[var(--color-bad)]">-{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(e.value)}</span>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader><CardTitle>Fair Play Financeiro</CardTitle></CardHeader>
          <CardContent>
            <div className="flex flex-wrap items-center gap-6">
              <div>
                <p className="type-caption text-[var(--color-muted)]">Relação receita/folha</p>
                <p className="type-stat-lg text-[var(--color-good)]">1.42</p>
              </div>
              <Separator orientation="vertical" className="hidden h-12 md:block" />
              <div className="flex-1">
                <p className="type-caption mb-2 text-[var(--color-muted)]">Margem de segurança</p>
                <Progress value={78} />
              </div>
              <Badge variant="success">Sem sanções</Badge>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
