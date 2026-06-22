import {
  Search,
  ShoppingCart,
  UserRound,
  UsersRound,
} from 'lucide-react'
import {
  getScoutTips,
  MARKET_TABS,
} from '../../logic/marketDisplay'
import { formatMoney } from '../../logic/progression'
import { useGameStore } from '../../stores/gameStore'
import type { MarketTab } from '../../types/market.types'
import { Button } from '../ui/Button'
import { Card } from '../ui/Card'
import { MarketPlayersView } from './MarketPlayersView'
import { MarketScoutsView } from './MarketScoutsView'
import { MarketStaffSidebar } from './MarketStaffSidebar'
import { MarketStaffView } from './MarketStaffView'
import { MarketStatusView } from './MarketStatusView'
import { MarketPanel, ScoutTipCard } from './MarketWidgets'

const TAB_ICONS = {
  jogadores: UserRound,
  comissao: UsersRound,
  olheiros: Search,
  status: ShoppingCart,
} as const

function MarketScoutSidebar() {
  const tips = getScoutTips()

  return (
    <aside className="space-y-4">
      <MarketPanel
        title="Dicas de olheiros"
        action={<Search className="size-4 text-[var(--color-muted)]" aria-hidden />}
      >
        <div className="space-y-3 p-3">
          {tips.map((tip) => (
            <ScoutTipCard key={tip.id} tone={tip.tone} title={tip.title} message={tip.message} />
          ))}

          <button
            type="button"
            title="Disponível em versão futura"
            className="w-full rounded border border-[var(--color-edge)] bg-[var(--color-panel)] px-3 py-2 text-[10px] font-bold uppercase tracking-wide text-[var(--color-brand)] transition hover:border-[var(--color-brand)]/40"
          >
            Ver relatório completo
          </button>
        </div>
      </MarketPanel>

      <div className="overflow-hidden rounded-lg border border-[var(--color-edge)] bg-gradient-to-br from-[var(--color-panel-high)] to-[var(--color-panel-2)] p-4">
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--color-brand)]">
          Especialista
        </p>
        <h3 className="mt-2 text-lg font-bold text-[var(--color-ink)]">Recrutamento Elite</h3>
        <p className="mt-2 text-xs leading-relaxed text-[var(--color-muted)]">
          Desbloqueie relatórios avançados, comparativos de atributos e alertas de oportunidade em
          tempo real.
        </p>
      </div>
    </aside>
  )
}

function MarketTabs({
  activeTab,
  onTabChange,
}: {
  activeTab: MarketTab
  onTabChange: (tab: MarketTab) => void
}) {
  return (
    <nav className="overflow-x-auto border-b border-[var(--color-edge)]">
      <ul className="flex min-w-max gap-1">
        {MARKET_TABS.map((tab) => {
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

export function MarketScreen() {
  const coach = useGameStore((state) => state.coach)
  const careerStatus = useGameStore((state) => state.careerStatus)
  const currentClub = useGameStore((state) => state.currentClub)
  const setActiveScreen = useGameStore((state) => state.setActiveScreen)
  const activeTab = useGameStore((state) => state.marketActiveTab)
  const setMarketActiveTab = useGameStore((state) => state.setMarketActiveTab)

  if (!coach) return null

  if (!currentClub || careerStatus !== 'employed') {
    return (
      <div className="px-4 py-6 md:px-6 md:py-8">
        <div className="mx-auto max-w-lg">
          <Card className="text-center">
            <ShoppingCart className="mx-auto mb-3 size-10 text-[var(--color-muted)]" aria-hidden />
            <h1 className="type-empty-title">Mercado indisponível</h1>
            <p className="type-body-sm mt-2 font-sans text-[var(--color-muted)]">
              Aceite uma proposta de emprego para acessar transferências e negociações.
            </p>
            <Button variant="secondary" className="mt-4" onClick={() => setActiveScreen('career')}>
              Ir para carreira
            </Button>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="px-4 py-5 md:px-6 md:py-6 lg:px-8">
      <header className="mb-5 flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-3 text-[var(--color-brand)]">
            <ShoppingCart className="size-6" aria-hidden />
            <h1 className="type-page-title">Mercado de transferências</h1>
          </div>
          <p className="type-page-subtitle mt-1 font-sans text-[var(--color-muted)]">
            {currentClub.name} · Negocie reforços para a temporada
          </p>
        </div>

        <div className="rounded-lg border border-[var(--color-edge)] bg-[var(--color-panel-2)] px-4 py-3 text-right">
          <p className="text-[10px] font-bold uppercase tracking-wide text-[var(--color-muted)]">
            Saldo atual
          </p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-[var(--color-warn)]">
            {formatMoney(currentClub.budget)}
          </p>
        </div>
      </header>

      <MarketTabs activeTab={activeTab} onTabChange={setMarketActiveTab} />

      {activeTab === 'olheiros' || activeTab === 'status' ? (
        <div className="mt-6">
          {activeTab === 'olheiros' && <MarketScoutsView />}
          {activeTab === 'status' && <MarketStatusView />}
        </div>
      ) : (
        <div className="mt-6 grid gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(280px,320px)]">
          <div>
            {activeTab === 'jogadores' && <MarketPlayersView />}
            {activeTab === 'comissao' && <MarketStaffView />}
          </div>

          {activeTab === 'jogadores' && <MarketScoutSidebar />}
          {activeTab === 'comissao' && <MarketStaffSidebar />}
        </div>
      )}
    </div>
  )
}
