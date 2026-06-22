import { create } from 'zustand'
import type { FormationId } from '../data/formations'
import { createDefaultMatchTactics, updateSectorInstruction } from '../logic/defaultTactics'
import {
  deriveScoreFromEvents,
  hashRecalcSeed,
  recalculateMatchFromMinute,
  revealEventsUpToMinute,
  simulateMatch,
} from '../logic/matchEngine'
import {
  getActivePlayersFromLineup,
  getBenchPlayers,
  type PreparedMatchSession,
} from '../logic/matchSession'
import { applyTacticsToStrength } from '../logic/tacticsEffect'
import { teamStrength } from '../logic/teamStrength'
import type { MatchEvent, MatchResult, Player } from '../types'
import type { DefensiveLine, MarkingStyle, MatchTactics, Mentality, PlayStyle } from '../types/tactics.types'

export type MatchPhase = 'pre' | 'live' | 'halftime' | 'post'

export type MatchSpeed = 1 | 2 | 4

const MAX_SUBSTITUTIONS = 5
const HALFTIME_MINUTE = 45

interface MatchStoreState {
  phase: MatchPhase | null
  session: PreparedMatchSession | null
  fullResult: MatchResult | null
  displayMinute: number
  isPlaying: boolean
  speed: MatchSpeed
  revealedEvents: MatchEvent[]
  liveScore: { home: number; away: number }
  substitutionsLeft: number
  currentTactics: MatchTactics
  coachLineup: (string | null)[]
  homeLineup: (string | null)[]
  awayLineup: (string | null)[]
  recalcVersion: number
  secondHalfStarted: boolean

  initSession: (session: PreparedMatchSession, clubTactics?: MatchTactics) => void
  updatePreMatchTactics: (partial: Partial<MatchTactics>) => void
  setPreMatchFormation: (formation: FormationId) => void
  startLive: () => void
  play: () => void
  pause: () => void
  setSpeed: (speed: MatchSpeed) => void
  tick: () => void
  makeSubstitution: (outId: string, inId: string) => boolean
  changeMentality: (mentality: Mentality) => void
  setPlayStyle: (playStyle: PlayStyle) => void
  setMarkingStyle: (markingStyle: MarkingStyle) => void
  setDefensiveLine: (defensiveLine: DefensiveLine) => void
  setSectorInstruction: (sector: 'attack' | 'midfield' | 'defense', instruction: string) => void
  recalcFromMinute: (fromMinute: number) => void
  resumeSecondHalf: () => void
  reset: () => void

  getCoachEffectiveStrength: () => number
  getCoachBench: () => Player[]
  getCoachStarters: () => Player[]
}

function computeCoachBaseStrength(
  session: PreparedMatchSession,
  lineup: (string | null)[],
  formation: FormationId,
): number {
  return teamStrength(lineup, session.squad, formation, session.coach, session.staff)
}

function resolveStrengths(
  session: PreparedMatchSession,
  coachStrength: number,
  tactics: MatchTactics,
): { home: number; away: number } {
  const coachEffective = applyTacticsToStrength(coachStrength, tactics)

  if (session.isCoachHome) {
    return {
      home: coachEffective,
      away: session.baseAwayStrength,
    }
  }

  return {
    home: session.baseHomeStrength,
    away: coachEffective,
  }
}

function syncReveal(state: MatchStoreState, minute: number): Pick<
  MatchStoreState,
  'revealedEvents' | 'liveScore'
> | null {
  if (!state.fullResult || !state.session) {
    return { revealedEvents: [], liveScore: { home: 0, away: 0 } }
  }

  const revealedEvents = revealEventsUpToMinute(state.fullResult.events, minute)
  const liveScore = deriveScoreFromEvents(
    revealedEvents,
    state.session.homeClubId,
    state.session.awayClubId,
  )

  return { revealedEvents, liveScore }
}

function runSimulation(
  session: PreparedMatchSession,
  coachLineup: (string | null)[],
  homeLineup: (string | null)[],
  awayLineup: (string | null)[],
  tactics: MatchTactics,
  seed: number,
  preservedEvents: MatchEvent[],
  fromMinute: number,
): MatchResult {
  const coachStrength = computeCoachBaseStrength(session, coachLineup, tactics.formation)
  const strengths = resolveStrengths(session, coachStrength, tactics)

  return recalculateMatchFromMinute({
    preservedEvents,
    fromMinute,
    homeClubId: session.homeClubId,
    awayClubId: session.awayClubId,
    homeStrength: strengths.home,
    awayStrength: strengths.away,
    homePlayers: getActivePlayersFromLineup(homeLineup, session.homeSquad),
    awayPlayers: getActivePlayersFromLineup(awayLineup, session.awaySquad),
    seed,
    homeTactics: session.isCoachHome ? tactics : undefined,
    awayTactics: session.isCoachHome ? undefined : tactics,
  })
}

const initialState = {
  phase: null as MatchPhase | null,
  session: null as PreparedMatchSession | null,
  fullResult: null as MatchResult | null,
  displayMinute: 0,
  isPlaying: false,
  speed: 1 as MatchSpeed,
  revealedEvents: [] as MatchEvent[],
  liveScore: { home: 0, away: 0 },
  substitutionsLeft: MAX_SUBSTITUTIONS,
  currentTactics: createDefaultMatchTactics('4-3-3'),
  coachLineup: [] as (string | null)[],
  homeLineup: [] as (string | null)[],
  awayLineup: [] as (string | null)[],
  recalcVersion: 0,
  secondHalfStarted: false,
}

export const useMatchStore = create<MatchStoreState>((set, get) => ({
  ...initialState,

  initSession: (session, clubTactics) => {
    const tactics = clubTactics
      ? { ...clubTactics, formation: session.selectedFormation }
      : createDefaultMatchTactics(session.selectedFormation)
    const fullResult = simulateMatch({
      homeClubId: session.homeClubId,
      awayClubId: session.awayClubId,
      homeStrength: session.baseHomeStrength,
      awayStrength: session.baseAwayStrength,
      homePlayers: getActivePlayersFromLineup(session.homeLineup, session.homeSquad),
      awayPlayers: getActivePlayersFromLineup(session.awayLineup, session.awaySquad),
      seed: session.seed,
      homeTactics: session.isCoachHome ? tactics : undefined,
      awayTactics: session.isCoachHome ? undefined : tactics,
    })

    set({
      ...initialState,
      phase: 'pre',
      session,
      fullResult,
      currentTactics: tactics,
      coachLineup: [...session.coachLineup],
      homeLineup: [...session.homeLineup],
      awayLineup: [...session.awayLineup],
    })
  },

  updatePreMatchTactics: (partial) =>
    set((state) => ({
      currentTactics: { ...state.currentTactics, ...partial },
    })),

  setPreMatchFormation: (formation) =>
    set((state) => ({
      currentTactics: { ...state.currentTactics, formation },
    })),

  startLive: () => {
    const state = get()
    if (!state.session || !state.fullResult) return

    const fullResult = runSimulation(
      state.session,
      state.coachLineup,
      state.homeLineup,
      state.awayLineup,
      state.currentTactics,
      state.session.seed,
      [],
      1,
    )

    set({
      phase: 'live',
      fullResult,
      displayMinute: 0,
      isPlaying: true,
      revealedEvents: [],
      liveScore: { home: 0, away: 0 },
      recalcVersion: 0,
      secondHalfStarted: false,
    })
  },

  play: () => set({ isPlaying: true }),

  pause: () => set({ isPlaying: false }),

  setSpeed: (speed) => set({ speed }),

  tick: () => {
    const state = get()
    if (!state.isPlaying || state.phase !== 'live' || !state.session || !state.fullResult) return

    const step = state.speed
    let newMinute = state.displayMinute + step

    if (!state.secondHalfStarted && newMinute >= HALFTIME_MINUTE) {
      const reveal = syncReveal(state, HALFTIME_MINUTE)
      set({
        displayMinute: HALFTIME_MINUTE,
        isPlaying: false,
        phase: 'halftime',
        ...reveal,
      })
      return
    }

    if (state.secondHalfStarted && newMinute >= 90) {
      const reveal = syncReveal(state, 90)
      set({
        displayMinute: 90,
        isPlaying: false,
        phase: 'post',
        ...reveal,
      })
      return
    }

    if (state.secondHalfStarted) {
      newMinute = Math.min(90, Math.max(HALFTIME_MINUTE + 1, newMinute))
    } else {
      newMinute = Math.min(HALFTIME_MINUTE, newMinute)
    }

    const reveal = syncReveal(state, newMinute)
    set({
      displayMinute: newMinute,
      ...reveal,
    })
  },

  makeSubstitution: (outId, inId) => {
    const state = get()
    if (!state.session || state.substitutionsLeft <= 0) return false
    if (state.phase !== 'live' && state.phase !== 'halftime') return false

    const bench = getBenchPlayers(state.coachLineup, state.session.squad)
    if (!bench.some((player) => player.id === inId)) return false

    const slotIndex = state.coachLineup.findIndex((id) => id === outId)
    if (slotIndex === -1) return false

    const coachLineup = [...state.coachLineup]
    coachLineup[slotIndex] = inId

    const homeLineup = [...state.homeLineup]
    const awayLineup = [...state.awayLineup]

    if (state.session.isCoachHome) {
      const homeIndex = homeLineup.findIndex((id) => id === outId)
      if (homeIndex !== -1) homeLineup[homeIndex] = inId
    } else {
      const awayIndex = awayLineup.findIndex((id) => id === outId)
      if (awayIndex !== -1) awayLineup[awayIndex] = inId
    }

    set({
      coachLineup,
      homeLineup,
      awayLineup,
      substitutionsLeft: state.substitutionsLeft - 1,
    })

    get().recalcFromMinute(state.displayMinute)
    return true
  },

  changeMentality: (mentality) => {
    set((state) => ({
      currentTactics: { ...state.currentTactics, mentality },
    }))
    get().recalcFromMinute(get().displayMinute)
  },

  setPlayStyle: (playStyle) => {
    set((state) => ({
      currentTactics: { ...state.currentTactics, playStyle },
    }))
    get().recalcFromMinute(get().displayMinute)
  },

  setMarkingStyle: (markingStyle) => {
    set((state) => ({
      currentTactics: { ...state.currentTactics, markingStyle },
    }))
    get().recalcFromMinute(get().displayMinute)
  },

  setDefensiveLine: (defensiveLine) => {
    set((state) => ({
      currentTactics: { ...state.currentTactics, defensiveLine },
    }))
    get().recalcFromMinute(get().displayMinute)
  },

  setSectorInstruction: (sector, instruction) => {
    set((state) => ({
      currentTactics: updateSectorInstruction(state.currentTactics, sector, instruction),
    }))
    get().recalcFromMinute(get().displayMinute)
  },

  recalcFromMinute: (fromMinute) => {
    const state = get()
    if (!state.session || !state.fullResult) return

    const preserved = state.fullResult.events.filter((event) => event.minute < fromMinute)
    const recalcVersion = state.recalcVersion + 1
    const seed = hashRecalcSeed(state.session.seed, fromMinute, recalcVersion)

    const fullResult = runSimulation(
      state.session,
      state.coachLineup,
      state.homeLineup,
      state.awayLineup,
      state.currentTactics,
      seed,
      preserved,
      fromMinute,
    )

    const reveal = syncReveal({ ...state, fullResult }, state.displayMinute)

    set({
      fullResult,
      recalcVersion,
      ...reveal,
    })
  },

  resumeSecondHalf: () => {
    const state = get()
    if (!state.session) return

    get().recalcFromMinute(HALFTIME_MINUTE + 1)

    set({
      phase: 'live',
      isPlaying: true,
      secondHalfStarted: true,
      displayMinute: HALFTIME_MINUTE,
    })
  },

  reset: () => set(initialState),

  getCoachEffectiveStrength: () => {
    const state = get()
    if (!state.session) return 0
    const base = computeCoachBaseStrength(
      state.session,
      state.coachLineup,
      state.currentTactics.formation,
    )
    return applyTacticsToStrength(base, state.currentTactics)
  },

  getCoachBench: () => {
    const state = get()
    if (!state.session) return []
    return getBenchPlayers(state.coachLineup, state.session.squad)
  },

  getCoachStarters: () => {
    const state = get()
    if (!state.session) return []
    return getActivePlayersFromLineup(state.coachLineup, state.session.squad)
  },
}))
