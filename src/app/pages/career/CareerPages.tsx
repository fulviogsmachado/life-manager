import { PageHeader } from '../../components/PagePrimitives'
import { mockCoach } from '../../../mocks/game'
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/shadcn/card'
import { Badge } from '../../../components/ui/shadcn/badge'

interface CareerStubPageProps {
  title: string
  subtitle: string
  body: string
}

function CareerStubPage({ title, subtitle, body }: CareerStubPageProps) {
  return (
    <div>
      <PageHeader title={title} subtitle={subtitle} />
      <div className="p-6 md:p-8">
        <Card>
          <CardContent className="p-8">
            <p className="type-body-sm text-[var(--color-muted-variant)]">{body}</p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export function CareerProfilePage() {
  return (
    <div>
      <PageHeader title="Perfil Técnico" subtitle={`${mockCoach.name} · ${mockCoach.license}`} />
      <div className="grid gap-6 p-6 md:grid-cols-2 md:p-8">
        <Card>
          <CardHeader><CardTitle>Dados pessoais</CardTitle></CardHeader>
          <CardContent className="space-y-2 type-body-sm">
            <p><span className="text-[var(--color-muted)]">Idade:</span> {mockCoach.age} anos</p>
            <p><span className="text-[var(--color-muted)]">Nacionalidade:</span> {mockCoach.nationality}</p>
            <p><span className="text-[var(--color-muted)]">Reputação:</span> {mockCoach.reputation}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Licença atual</CardTitle></CardHeader>
          <CardContent>
            <Badge variant="default">{mockCoach.license}</Badge>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export function CareerCoursesPage() {
  return (
    <CareerStubPage
      title="Cursos"
      subtitle="Formação contínua do treinador"
      body="Nenhum curso em andamento. Catálogo de cursos disponível em breve."
    />
  )
}

export function CareerLicensesPage() {
  return (
    <CareerStubPage
      title="Licenças"
      subtitle="Qualificações e requisitos de competição"
      body={`Licença ativa: ${mockCoach.license}. Próximo nível: Licença Continental (requisitos não cumpridos).`}
    />
  )
}

export function CareerProposalsPage() {
  return (
    <CareerStubPage
      title="Propostas"
      subtitle="Ofertas de clubes e negociações"
      body="Nenhuma proposta pendente. Empregado no FC Aurora."
    />
  )
}
