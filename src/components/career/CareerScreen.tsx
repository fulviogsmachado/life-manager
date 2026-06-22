import { Trophy } from 'lucide-react'
import { CAREER_TABS } from '../../logic/careerCoursesDisplay'
import { useGameStore } from '../../stores/gameStore'
import type { CareerTab } from '../../types/careerProfile.types'
import { CareerCoursesView } from './CareerCoursesView'
import { CareerLicensesView } from './CareerLicensesView'
import { CareerProfileView } from './CareerProfileView'
import { CareerProposalsView } from './CareerProposalsView'

function CareerTabs({
  activeTab,
  onTabChange,
}: {
  activeTab: CareerTab
  onTabChange: (tab: CareerTab) => void
}) {
  return (
    <nav className="overflow-x-auto border-b border-[var(--color-edge)]">
      <ul className="flex min-w-max gap-1">
        {CAREER_TABS.map((tab) => {
          const isActive = activeTab === tab.id

          return (
            <li key={tab.id}>
              <button
                type="button"
                onClick={() => onTabChange(tab.id)}
                className={`border-b-2 px-4 py-3 text-[10px] font-bold uppercase tracking-wide transition ${
                  isActive
                    ? 'border-[var(--color-brand)] text-[var(--color-brand)]'
                    : 'border-transparent text-[var(--color-muted)] hover:text-[var(--color-ink)]'
                }`}
              >
                {tab.label}
              </button>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

export function CareerScreen() {
  const coach = useGameStore((state) => state.coach)
  const activeTab = useGameStore((state) => state.careerActiveTab)
  const setCareerActiveTab = useGameStore((state) => state.setCareerActiveTab)

  if (!coach) return null

  return (
    <div className="px-4 py-5 md:px-6 md:py-6 lg:px-8">
      <header className="mb-5">
        <div className="inline-flex items-center gap-3 text-[var(--color-brand)]">
          <Trophy className="size-6" aria-hidden />
          <h1 className="type-page-title">{coach.name}</h1>
        </div>
        <p className="type-page-subtitle mt-1 font-sans text-[var(--color-muted)]">
          Perfil técnico, cursos, licenças e propostas da carreira
        </p>
      </header>

      <CareerTabs activeTab={activeTab} onTabChange={setCareerActiveTab} />

      <div className="mt-6">
        {activeTab === 'perfil_tecnico' && <CareerProfileView />}
        {activeTab === 'cursos' && <CareerCoursesView />}
        {activeTab === 'licencas' && <CareerLicensesView />}
        {activeTab === 'propostas' && <CareerProposalsView />}
      </div>
    </div>
  )
}
