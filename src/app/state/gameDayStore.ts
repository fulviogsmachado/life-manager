import { create } from 'zustand'
import { advanceDaySimulation } from './advanceDay'
import {
  selectPendingDecisionCount,
  selectPendingDecisions,
} from './decisionSelectors'
import { createInitialWorldState } from './gameDayInitial'
import type { GameWorldState } from './gameDay.types'

const SIMULATION_MS = 900

interface GameDayStore {
  world: GameWorldState
  isAdvancing: boolean
  tickCount: number
  lastToast: string | null
  continueDay: () => Promise<void>
  clearToast: () => void
  resolveDecision: (decisionId: string) => void
  markDecisionRead: (decisionId: string) => void
  markMiscMessageRead: (messageId: string) => void
}

export const useGameDayStore = create<GameDayStore>((set, get) => ({
  world: createInitialWorldState(),
  isAdvancing: false,
  tickCount: 0,
  lastToast: null,

  continueDay: async () => {
    if (get().isAdvancing) return

    set({ isAdvancing: true, lastToast: null })

    await new Promise((resolve) => setTimeout(resolve, SIMULATION_MS))

    const { world, tickCount } = get()
    const result = advanceDaySimulation(world, tickCount + 1)

    set({
      world: result.world,
      tickCount: tickCount + 1,
      isAdvancing: false,
      lastToast: result.toastMessage,
    })
  },

  clearToast: () => set({ lastToast: null }),

  resolveDecision: (decisionId) => {
    set((state) => ({
      world: {
        ...state.world,
        decisions: state.world.decisions.filter((d) => d.id !== decisionId),
      },
    }))
  },

  markDecisionRead: (decisionId) => {
    set((state) => ({
      world: {
        ...state.world,
        decisions: state.world.decisions.map((d) =>
          d.id === decisionId ? { ...d, unread: false } : d,
        ),
      },
    }))
  },

  markMiscMessageRead: (messageId) => {
    set((state) => ({
      world: {
        ...state.world,
        inboxMessages: state.world.inboxMessages.map((m) =>
          m.id === messageId ? { ...m, unread: false } : m,
        ),
      },
    }))
  },
}))

export {
  selectPendingDecisions,
  selectPendingDecisionCount,
  selectUnreadInboxCount,
  selectInboxBadgeCount,
  resolveInboxNavBadgeValue,
} from './decisionSelectors'
export { selectAllInboxMessages, selectDecisionById } from './decisionSelectors'

/** @deprecated Use selectPendingDecisionCount */
export function selectUrgentDecisionCount(world: GameWorldState): number {
  return selectPendingDecisionCount(world)
}

/** @deprecated Decisões e inbox compartilham a mesma fonte — use selectPendingDecisions */
export function selectInboxDecisions(world: GameWorldState) {
  return selectPendingDecisions(world)
}
