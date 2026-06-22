import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import type { MatchSessionPhase } from './matchFlow.types'

interface MatchFlowStore {
  phase: MatchSessionPhase
  resultAvailable: boolean
  redirectNotice: string | null
  prepareMatch: () => void
  startLiveMatch: () => void
  finishLiveMatch: () => void
  resetMatchFlow: () => void
  setRedirectNotice: (message: string | null) => void
  clearRedirectNotice: () => void
}

export const useMatchFlowStore = create<MatchFlowStore>()(
  persist(
    (set) => ({
      phase: 'idle',
      resultAvailable: false,
      redirectNotice: null,

      prepareMatch: () =>
        set({
          phase: 'pre',
          resultAvailable: false,
        }),

      startLiveMatch: () =>
        set({
          phase: 'live',
          resultAvailable: false,
        }),

      finishLiveMatch: () =>
        set({
          phase: 'post',
          resultAvailable: true,
        }),

      resetMatchFlow: () =>
        set({
          phase: 'idle',
          resultAvailable: false,
          redirectNotice: null,
        }),

      setRedirectNotice: (message) => set({ redirectNotice: message }),

      clearRedirectNotice: () => set({ redirectNotice: null }),
    }),
    {
      name: 'lm-match-flow',
      storage: createJSONStorage(() => sessionStorage),
      partialize: (state) => ({
        phase: state.phase,
        resultAvailable: state.resultAvailable,
      }),
    },
  ),
)
