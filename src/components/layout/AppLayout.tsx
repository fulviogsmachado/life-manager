import { useEffect } from 'react'
import { useGameStore } from '../../stores/gameStore'
import { CalendarScreen } from '../calendar/CalendarScreen'
import { CareerScreen } from '../career/CareerScreen'
import { DevelopmentScreen } from '../development/DevelopmentScreen'
import { InboxScreen } from '../inbox/InboxScreen'
import { MarketScreen } from '../market/MarketScreen'
import { MatchFlowScreen } from '../match/MatchFlowScreen'
import { OfficeScreen } from '../office/OfficeScreen'
import { SquadScreen } from '../squad/SquadScreen'
import { FiredModal } from '../career/FiredModal'
import { OfferModal } from '../career/OfferModal'
import { DesktopSidebar, MobileNav } from './Sidebar'
import { TopBar } from './TopBar'

function ActiveScreenView() {
  const activeScreen = useGameStore((state) => state.activeScreen)

  switch (activeScreen) {
    case 'office':
      return <OfficeScreen />
    case 'development':
      return <DevelopmentScreen />
    case 'squad':
      return <SquadScreen />
    case 'career':
      return <CareerScreen />
    case 'inbox':
      return <InboxScreen />
    case 'market':
      return <MarketScreen />
    case 'calendar':
      return <CalendarScreen />
    default:
      return <OfficeScreen />
  }
}

export function AppLayout() {
  const careerStatus = useGameStore((state) => state.careerStatus)
  const activeScreen = useGameStore((state) => state.activeScreen)
  const matchFlowActive = useGameStore((state) => state.matchFlowActive)
  const setActiveScreen = useGameStore((state) => state.setActiveScreen)
  const showOfferModal = useGameStore((state) => state.showOfferModal)

  useEffect(() => {
    if (careerStatus !== 'employed' && (activeScreen === 'squad' || activeScreen === 'market' || activeScreen === 'calendar')) {
      setActiveScreen('office')
    }
  }, [careerStatus, activeScreen, setActiveScreen])

  if (matchFlowActive) {
    return (
      <div className="min-h-svh bg-[var(--color-app)] text-[var(--color-ink)]">
        <MatchFlowScreen />
      </div>
    )
  }

  return (
    <div className="flex min-h-svh flex-col bg-[var(--color-app)] text-[var(--color-ink)]">
      <TopBar />

      <div className="flex min-h-0 flex-1">
        <DesktopSidebar />

        <div className="flex min-w-0 flex-1 flex-col">
          <MobileNav />
          <main
            className={`flex min-h-0 flex-1 flex-col ${
              activeScreen === 'inbox' ? 'overflow-hidden' : 'overflow-y-auto'
            }`}
          >
            <ActiveScreenView />
          </main>
        </div>
      </div>

      {showOfferModal && <OfferModal />}
      <FiredModal />
    </div>
  )
}
