import { useState } from 'react'
import {
  Building2,
  GraduationCap,
  HeartPulse,
  Landmark,
  Shield,
  Sparkles,
  Users,
  UsersRound,
} from 'lucide-react'
import {
  SQUAD_CLUB_TABS,
  type SquadClubTab,
} from '../../logic/squadDisplay'
import { useGameStore } from '../../stores/gameStore'
import { Button } from '../ui/Button'
import { Card } from '../ui/Card'
import { SquadBoardView } from './SquadBoardView'
import { SquadElencoView } from './SquadElencoView'
import { SquadTacticsView } from './SquadTacticsView'
import { SquadInfrastructureView } from './SquadInfrastructureView'
import { SquadMedicalView } from './SquadMedicalView'
import { SquadStaffView } from './SquadStaffView'
import { SquadTrainingView } from './SquadTrainingView'
import { SquadYouthView } from './SquadYouthView'

const TAB_ICONS = {
  elenco: Users,
  tatica: Shield,
  treino: Sparkles,
  comissao: UsersRound,
  medico: HeartPulse,
  base: GraduationCap,
  estrutura: Building2,
  diretoria: Landmark,
} as const

function SquadClubTabs({
  activeTab,
  onTabChange,
}: {
  activeTab: SquadClubTab
  onTabChange: (tab: SquadClubTab) => void
}) {
  return (
    <nav className="mb-6 overflow-x-auto border-b border-[var(--color-edge)]">
      <ul className="flex min-w-max gap-1">
        {SQUAD_CLUB_TABS.map((tab) => {
          const Icon = TAB_ICONS[tab.id]
          const isActive = activeTab === tab.id

          return (
            <li key={tab.id}>
              <button
                type="button"
                onClick={() => onTabChange(tab.id)}
                className={`flex items-center gap-2 border-b-2 px-4 py-3 transition ${
                  isActive
                    ? 'border-[var(--color-brand)] text-[var(--color-brand)]'
                    : 'border-transparent text-[var(--color-muted)] hover:text-[var(--color-ink)]'
                }`}
              >
                <Icon className="size-4 shrink-0" aria-hidden />
                <span className="type-nav whitespace-nowrap uppercase">{tab.label}</span>
              </button>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

export function SquadScreen() {
  const coach = useGameStore((state) => state.coach)
  const careerStatus = useGameStore((state) => state.careerStatus)
  const currentClub = useGameStore((state) => state.currentClub)
  const setActiveScreen = useGameStore((state) => state.setActiveScreen)

  const [activeTab, setActiveTab] = useState<SquadClubTab>('elenco')

  if (!coach) return null

  if (!currentClub || careerStatus !== 'employed') {
    return (
      <div className="px-4 py-6 md:px-6 md:py-8">
        <div className="mx-auto max-w-lg">
          <Card className="text-center">
            <Users className="mx-auto mb-3 size-10 text-[var(--color-muted)]" aria-hidden />
            <h1 className="type-empty-title">Sem clube no momento</h1>
            <p className="type-body-sm mt-2 font-sans text-[var(--color-muted)]">
              Aceite uma proposta de emprego ou aguarde novas oportunidades ao avançar o tempo.
            </p>
            <Button variant="secondary" className="mt-4" onClick={() => setActiveScreen('career')}>
              Ir para carreira
            </Button>
          </Card>
        </div>
      </div>
    )
  }

  const isTacticsTab = activeTab === 'tatica'
  const isTrainingTab = activeTab === 'treino'
  const isStaffTab = activeTab === 'comissao'
  const isMedicalTab = activeTab === 'medico'
  const isYouthTab = activeTab === 'base'
  const isInfrastructureTab = activeTab === 'estrutura'
  const isBoardTab = activeTab === 'diretoria'
  const pageTitle = isTacticsTab
    ? 'Gestão esportiva'
    : isTrainingTab
      ? 'Planejamento de treinos'
      : isStaffTab
        ? 'Comissão técnica'
        : isMedicalTab
          ? 'Departamento médico'
          : isYouthTab
            ? 'Categoria de base'
            : isInfrastructureTab
              ? 'Estrutura do clube'
              : isBoardTab
                ? 'Conselho da diretoria'
                : 'Gestão do elenco'

  return (
    <div
      className={`flex flex-col px-4 md:px-6 lg:px-8 ${
        isTacticsTab
          ? 'h-[calc(100dvh-5.75rem)] min-h-0 overflow-hidden py-3 md:py-4 md:h-[calc(100dvh-6.5rem)]'
          : 'py-5 md:py-6'
      }`}
    >
      <header className={isTacticsTab ? 'mb-3 shrink-0' : 'mb-5'}>
        <div className="inline-flex items-center gap-3 text-[var(--color-brand)]">
          <Shield className="size-6" aria-hidden />
          <div>
            <h1 className="type-page-title">{pageTitle}</h1>
            <p className="type-page-subtitle mt-1 font-sans text-[var(--color-muted)]">
              {currentClub.name} · Bem-vindo, {coach.name.split(' ')[0]}
            </p>
          </div>
        </div>
      </header>

      <SquadClubTabs activeTab={activeTab} onTabChange={setActiveTab} />

      {activeTab === 'elenco' && <SquadElencoView />}
      {activeTab === 'tatica' && (
        <div className="min-h-0 flex-1 overflow-hidden">
          <SquadTacticsView />
        </div>
      )}
      {activeTab === 'treino' && <SquadTrainingView />}
      {activeTab === 'comissao' && <SquadStaffView />}
      {activeTab === 'medico' && <SquadMedicalView />}
      {activeTab === 'base' && <SquadYouthView />}
      {activeTab === 'estrutura' && <SquadInfrastructureView />}
      {activeTab === 'diretoria' && <SquadBoardView />}
    </div>
  )
}
