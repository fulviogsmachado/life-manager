import { PageHeader } from '../components/PagePrimitives'
import { Card, CardContent } from '../../components/ui/shadcn/card'

export function MedicalPage() {
  return (
    <div>
      <PageHeader title="Departamento Médico" subtitle="Lesões, recuperação e prevenção — dados mockados" />
      <div className="p-6 md:p-8">
        <Card>
          <CardContent className="flex min-h-[240px] items-center justify-center p-8 text-center">
            <div>
              <p className="type-empty-title">1 jogador em recuperação</p>
              <p className="type-body-sm mt-2 text-[var(--color-muted)]">
                Marco Silva · LE · retorno previsto em 4 dias · Risco de lesão do elenco: baixo
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
