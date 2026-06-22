import { UserPlus } from 'lucide-react'
import { ATTRIBUTE_POINTS_POOL, MIN_COACH_AGE, NATIONALITIES } from '../../data/creationConfig'
import { useCreationStore } from '../../stores/creationStore'
import { useGameStore } from '../../stores/gameStore'
import { Button } from '../ui/Button'
import { Card } from '../ui/Card'
import { AttributeAllocator } from './AttributeAllocator'

const inputClassName =
  'w-full rounded-md border border-[var(--color-edge)] bg-[var(--color-panel-2)] px-3 py-2 text-[var(--color-ink)] outline-none transition focus:border-[var(--color-brand)]/60 focus:ring-2 focus:ring-[var(--color-brand)]/30'

export function CreationScreen() {
  const name = useCreationStore((state) => state.name)
  const age = useCreationStore((state) => state.age)
  const nationalityId = useCreationStore((state) => state.nationalityId)
  const setName = useCreationStore((state) => state.setName)
  const setAge = useCreationStore((state) => state.setAge)
  const setNationality = useCreationStore((state) => state.setNationality)
  const canConfirm = useCreationStore((state) => state.canConfirm())
  const buildCoach = useCreationStore((state) => state.buildCoach)
  const startCareer = useGameStore((state) => state.startCareer)

  const handleConfirm = () => {
    if (!canConfirm) return
    startCareer(buildCoach())
  }

  return (
    <div className="min-h-svh bg-[var(--color-app)] px-4 py-8 text-[var(--color-ink)]">
      <div className="mx-auto max-w-2xl">
        <header className="mb-8 text-center">
          <UserPlus className="mx-auto mb-3 size-10 text-[var(--color-brand)]" aria-hidden />
          <h1 className="type-page-title">Criar Técnico</h1>
          <p className="type-page-subtitle mt-2 text-[var(--color-muted)]">
            Defina sua identidade e distribua {ATTRIBUTE_POINTS_POOL} pontos entre os atributos.
          </p>
        </header>

        <div className="space-y-6">
          <Card>
            <h2 className="type-section-title mb-4 text-[var(--color-muted)]">
              Dados pessoais
            </h2>

            <div className="space-y-4">
              <label className="block">
                <span className="mb-1.5 block text-sm">Nome</span>
                <input
                  type="text"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Seu nome como técnico"
                  className={inputClassName}
                />
              </label>

              <label className="block">
                <span className="mb-1.5 block text-sm">Idade</span>
                <input
                  type="number"
                  min={MIN_COACH_AGE}
                  value={age}
                  onChange={(event) => {
                    const parsed = Number.parseInt(event.target.value, 10)
                    if (Number.isNaN(parsed)) return
                    setAge(parsed)
                  }}
                  className={inputClassName}
                />
                <span className="mt-1 block text-xs text-[var(--color-muted)]">
                  Mínimo {MIN_COACH_AGE} anos.
                </span>
              </label>

              <label className="block">
                <span className="mb-1.5 block text-sm">Nacionalidade</span>
                <select
                  value={nationalityId}
                  onChange={(event) => setNationality(event.target.value)}
                  className={inputClassName}
                >
                  <option value="">Selecione...</option>
                  {NATIONALITIES.map((nationality) => (
                    <option key={nationality.id} value={nationality.id}>
                      {nationality.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </Card>

          <section>
            <h2 className="type-section-title mb-3 text-[var(--color-muted)]">
              Atributos
            </h2>
            <AttributeAllocator />
          </section>

          <Button variant="primary" className="w-full" onClick={handleConfirm} disabled={!canConfirm}>
            Concluir
          </Button>
        </div>
      </div>
    </div>
  )
}
