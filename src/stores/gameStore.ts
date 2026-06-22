import { create } from 'zustand'
import { ATTRIBUTE_STUDY_WEEKS, attributeStudyCost } from '../data/studyConfig'
import type { FormationId } from '../data/formations'
import { getSideJobById } from '../data/sideJobs'
import { getClubById } from '../data/sampleData'
import { createMatchScheduleEvent, createFollowingNextMatch } from '../data/schedule'
import { buildCourseCompletedDescription } from '../logic/activity'
import {
  applyWeeklySalary,
  buildEmploymentState,
  completeSideJobActivity,
  createOfferEvent,
  getInitialOffer,
  processPostMatchCareer,
  tryGenerateOfferOnAdvance,
  type CareerStatus,
} from '../logic/careerFlow'
import { buildAutoLineup, isLineupFilled } from '../logic/lineup'
import { createDefaultMatchTactics } from '../logic/defaultTactics'
import { createDefaultTrainingPlan } from '../logic/defaultTraining'
import { EMPTY_INFRASTRUCTURE } from '../logic/emptyInfrastructure'
import { getStaffMarketListingById } from '../data/marketStaffListings'
import { getStaffRoleLabel } from '../data/staffLabels'
import {
  canHireScoutListing,
  canStartScoutSearch,
  createScoutSearchCompleteEvent,
  createScoutSearchMission,
  EMPTY_SCOUT_CONTINENT_COUNTS,
  getScoutListingById,
  hireScoutListingAsStaff,
  incrementContinentCount,
} from '../logic/marketScoutDisplay'
import {
  canHireStaffListing,
  listingToStaffMember,
} from '../logic/marketStaffDisplay'
import {
  createMatchResultEvent,
  prepareMatchSession,
} from '../logic/matchSession'
import {
  stripMatchScheduledEvents,
  type MatchStrengthSummary,
} from '../logic/matchFlow'
import {
  canStudyAttribute,
  canUnlockSkill,
  getSkillById,
} from '../logic/progression'
import { ageAt, DAYS_PER_WEEK, yearsElapsedBetween } from '../logic/time'
import type {
  CareerEvent,
  Club,
  Coach,
  CoachAttributes,
  MatchResult,
  PendingActivity,
  Player,
  ScheduledEvent,
  StaffMember,
} from '../types'
import type { MatchTactics } from '../types/tactics.types'
import type {
  ClubTrainingPlan,
  IndividualTrainingFocus,
  TrainingIntensity,
  TrainingSessionType,
} from '../types/training.types'
import type { ClubAcademyState, RecruitmentFocus, YouthPlayer } from '../types/youth.types'
import type { ClubInfrastructure } from '../types/infrastructure.types'
import type {
  ScoutContinent,
  ScoutContinentCounts,
  ScoutSearchMission,
  ScoutSearchParams,
  MarketTab,
} from '../types/market.types'
import type { CareerTab } from '../types/careerProfile.types'
import { useMatchStore } from './matchStore'

export type GamePhase = 'creation' | 'playing'

/** Navegação leve entre telas da fase playing (sem router externo). */
export type ActiveScreen = 'office' | 'development' | 'squad' | 'career' | 'inbox' | 'market' | 'calendar'

export const MAX_TIME_JUMP_DAYS = 14
const EMPTY_LINEUP: (string | null)[] = Array(11).fill(null)

interface GameState {
  coach: Coach | null
  phase: GamePhase
  currentDay: number
  initialCoachAge: number | null
  busyUntilDay: number | null
  pendingActivity: PendingActivity | null
  events: CareerEvent[]
  scheduledEvents: ScheduledEvent[]
  careerStatus: CareerStatus
  boardConfidence: number
  monthlySalary: number
  pendingOffer: Club | null
  showOfferModal: boolean
  showFiredModal: boolean
  currentClub: Club | null
  squad: Player[]
  staff: StaffMember[]
  selectedFormation: FormationId
  clubTactics: MatchTactics
  clubTraining: ClubTrainingPlan
  clubAcademy: ClubAcademyState
  clubInfrastructure: ClubInfrastructure
  youthPlayers: YouthPlayer[]
  lineup: (string | null)[]
  nextMatch: { day: number; homeClubId: string; awayClubId: string } | null
  lastMatchResult: MatchResult | null
  lastMatchStrengths: MatchStrengthSummary | null
  showMatchResult: boolean
  matchFlowActive: boolean
  activeScreen: ActiveScreen
  readEventIds: string[]
  marketShortlist: string[]
  hiredMarketStaffIds: string[]
  hiredMarketScoutIds: string[]
  scoutContinentCounts: ScoutContinentCounts
  scoutSearchMission: ScoutSearchMission | null
  marketActiveTab: MarketTab
  careerActiveTab: CareerTab
  startCareer: (coach: Coach) => void
  resetGame: () => void
  studyAttribute: (key: keyof CoachAttributes) => void
  unlockSkill: (skillId: string) => void
  advanceToNextEvent: () => void
  acceptOffer: (clubId: string) => void
  declineOffer: () => void
  acceptSideJob: (sideJobId: string) => void
  setFormation: (formationId: FormationId) => void
  updateClubTactics: (partial: Partial<MatchTactics>) => void
  setTrainingDay: (dayIndex: number, session: TrainingSessionType) => void
  setTrainingIntensity: (intensity: TrainingIntensity) => void
  setPlayerTrainingFocus: (playerId: string, focus: IndividualTrainingFocus) => void
  setAcademyRecruitmentFocus: (focus: RecruitmentFocus) => void
  assignPlayerToSlot: (slotIndex: number, playerId: string) => void
  swapLineupSlots: (fromIndex: number, toIndex: number) => void
  clearSlot: (slotIndex: number) => void
  isLineupComplete: () => boolean
  autoFill: () => void
  dismissMatchResult: () => void
  dismissFiredModal: () => void
  setActiveScreen: (screen: ActiveScreen) => void
  toggleMarketShortlist: (listingId: string) => void
  hireStaffFromMarket: (listingId: string) => { success: boolean; message: string }
  hireScoutFromMarket: (
    listingId: string,
    continent: ScoutContinent,
  ) => { success: boolean; message: string }
  startScoutSearch: (
    input: ScoutSearchParams & { scoutListingId: string | null },
  ) => { success: boolean; message: string }
  setMarketActiveTab: (tab: MarketTab) => void
  setCareerActiveTab: (tab: CareerTab) => void
  markEventRead: (eventId: string) => void
  markAllEventsRead: () => void
  openOfferModal: () => void
  completeMatchFlow: () => void
}

function createCourseCompletedEvent(day: number, description: string): CareerEvent {
  return {
    id: crypto.randomUUID(),
    type: 'course_completed',
    day,
    description,
  }
}

function resolveInitialCoachAge(state: GameState): number | null {
  if (state.initialCoachAge !== null) return state.initialCoachAge
  return state.coach?.age ?? null
}

function applyWeeklyExpenses(coach: Coach, fromDay: number, toDay: number): Coach {
  const weeksPassed = Math.floor((toDay - fromDay) / DAYS_PER_WEEK)
  if (weeksPassed <= 0) return coach

  return {
    ...coach,
    personalFinances: {
      ...coach.personalFinances,
      balance: coach.personalFinances.balance - weeksPassed * coach.personalFinances.weeklyExpenses,
    },
  }
}

function applyAgeProgress(coach: Coach, initialAge: number, fromDay: number, toDay: number): Coach {
  const yearsPassed = yearsElapsedBetween(fromDay, toDay)
  if (yearsPassed <= 0) return coach

  return {
    ...coach,
    age: ageAt(initialAge, toDay),
  }
}

function completePendingActivity(
  coach: Coach,
  activity: PendingActivity,
  day: number,
): { coach: Coach; event: CareerEvent } {
  if (activity.kind === 'side_job') {
    return completeSideJobActivity(coach, activity.payload.sideJobId, day)
  }

  const description = buildCourseCompletedDescription(activity)
  const event = createCourseCompletedEvent(day, description)

  if (activity.kind === 'study_attribute') {
    const key = activity.payload.attributeKey
    return {
      coach: {
        ...coach,
        attributes: {
          ...coach.attributes,
          [key]: coach.attributes[key] + 1,
        },
        careerHistory: [...coach.careerHistory, event],
      },
      event,
    }
  }

  return {
    coach: {
      ...coach,
      unlockedSkills: [...coach.unlockedSkills, activity.payload.skillId],
      careerHistory: [...coach.careerHistory, event],
    },
    event,
  }
}

function advanceDays(
  state: GameState,
  targetDay: number,
): Pick<GameState, 'coach' | 'currentDay'> {
  const initialAge = resolveInitialCoachAge(state)

  if (!state.coach || initialAge === null || targetDay <= state.currentDay) {
    return { coach: state.coach, currentDay: state.currentDay }
  }

  let coach = applyWeeklyExpenses(state.coach, state.currentDay, targetDay)
  coach = applyWeeklySalary(
    coach,
    state.currentDay,
    targetDay,
    state.monthlySalary,
    state.careerStatus,
  )
  coach = applyAgeProgress(coach, initialAge, state.currentDay, targetDay)

  return {
    coach,
    currentDay: targetDay,
  }
}

function getAdvanceStopReason(state: GameState, targetDay: number): string {
  const reasons: string[] = []

  if (state.pendingActivity?.finishesOnDay === targetDay) {
    reasons.push('fim da atividade')
  }
  if (state.nextMatch?.day === targetDay) {
    reasons.push('partida')
  }

  const nextScheduledDay = stripMatchScheduledEvents(state.scheduledEvents)
    .filter((entry) => entry.day > state.currentDay)
    .map((entry) => entry.day)
    .sort((a, b) => a - b)[0]

  if (nextScheduledDay === targetDay) {
    reasons.push('evento agendado')
  }
  if (targetDay === state.currentDay + MAX_TIME_JUMP_DAYS) {
    reasons.push('teto de salto (+14 dias)')
  }

  return reasons.join(', ') || 'desconhecido'
}

function getNextStopDay(state: GameState): number {
  const candidates = [state.currentDay + MAX_TIME_JUMP_DAYS]

  if (state.pendingActivity && state.pendingActivity.finishesOnDay > state.currentDay) {
    candidates.push(state.pendingActivity.finishesOnDay)
  }

  if (state.nextMatch && state.nextMatch.day > state.currentDay) {
    candidates.push(state.nextMatch.day)
  }

  if (state.scoutSearchMission && state.scoutSearchMission.endDay > state.currentDay) {
    candidates.push(state.scoutSearchMission.endDay)
  }

  const nextScheduledDay = stripMatchScheduledEvents(state.scheduledEvents)
    .filter((entry) => entry.day > state.currentDay)
    .map((entry) => entry.day)
    .sort((a, b) => a - b)[0]

  if (nextScheduledDay !== undefined) {
    candidates.push(nextScheduledDay)
  }

  return Math.min(...candidates)
}

function resolveTimeAdvance(state: GameState, targetDay: number): Partial<GameState> {
  const advanced = advanceDays(state, targetDay)
  let coach = advanced.coach
  const currentDay = advanced.currentDay
  let pendingActivity = state.pendingActivity
  let busyUntilDay = state.busyUntilDay
  let events = state.events
  let scheduledEvents = state.scheduledEvents
  const lineup = state.lineup
  const nextMatch = state.nextMatch
  const boardConfidence = state.boardConfidence
  const careerStatus = state.careerStatus
  const monthlySalary = state.monthlySalary
  const pendingOffer = state.pendingOffer
  const showOfferModal = state.showOfferModal
  const showFiredModal = state.showFiredModal
  const currentClub = state.currentClub
  const squad = state.squad
  const staff = state.staff
  let scoutSearchMission = state.scoutSearchMission
  let scoutContinentCounts = state.scoutContinentCounts
  const hiredMarketScoutIds = state.hiredMarketScoutIds

  if (pendingActivity && currentDay >= pendingActivity.finishesOnDay && coach) {
    const result = completePendingActivity(coach, pendingActivity, currentDay)
    coach = result.coach
    events = [result.event, ...events]
    pendingActivity = null
    busyUntilDay = null
  }

  if (scoutSearchMission && currentDay >= scoutSearchMission.endDay) {
    events = [createScoutSearchCompleteEvent(currentDay, scoutSearchMission), ...events]
    scoutContinentCounts = incrementContinentCount(
      scoutContinentCounts,
      scoutSearchMission.params.continent,
    )
    scoutSearchMission = null
  }

  if (nextMatch && currentDay >= nextMatch.day && coach && currentClub && careerStatus === 'employed') {
    const session = prepareMatchSession({
      currentDay,
      currentClub,
      coach,
      squad,
      staff,
      selectedFormation: state.selectedFormation,
      lineup,
      nextMatch,
      events,
    })

    useMatchStore.getState().initSession(session, state.clubTactics)

    return {
      coach,
      currentDay,
      pendingActivity,
      busyUntilDay,
      events: session.events,
      scheduledEvents,
      lineup: session.coachLineup,
      nextMatch,
      boardConfidence,
      careerStatus,
      monthlySalary,
      pendingOffer,
      showOfferModal,
      showFiredModal,
      currentClub,
      squad,
      staff,
      scoutSearchMission,
      scoutContinentCounts,
      hiredMarketScoutIds,
      matchFlowActive: true,
    }
  }

  const dueScheduled = stripMatchScheduledEvents(scheduledEvents).filter(
    (entry) => entry.day <= currentDay,
  )
  if (dueScheduled.length > 0) {
    events = [...dueScheduled.map((entry) => entry.event).reverse(), ...events]
    scheduledEvents = stripMatchScheduledEvents(scheduledEvents).filter(
      (entry) => entry.day > currentDay,
    )
  }

  const base: Partial<GameState> = {
    coach,
    currentDay,
    pendingActivity,
    busyUntilDay,
    events,
    scheduledEvents,
    lineup,
    nextMatch,
    boardConfidence,
    careerStatus,
    monthlySalary,
    pendingOffer,
    showOfferModal,
    showFiredModal,
    currentClub,
    squad,
    staff,
    scoutSearchMission,
    scoutContinentCounts,
    hiredMarketScoutIds,
  }

  if (coach && careerStatus === 'unemployed') {
    const offerUpdate = tryGenerateOfferOnAdvance({
      coach,
      currentDay,
      events,
      careerStatus,
      pendingOffer,
      showOfferModal,
    })

    if (offerUpdate) {
      return {
        ...base,
        ...offerUpdate,
      }
    }
  }

  return base
}

const initialTimeState = {
  currentDay: 0,
  initialCoachAge: null as number | null,
  busyUntilDay: null as number | null,
  pendingActivity: null as PendingActivity | null,
  events: [] as CareerEvent[],
  scheduledEvents: [] as ScheduledEvent[],
}

const initialCareerState = {
  careerStatus: 'unemployed' as CareerStatus,
  boardConfidence: 0,
  monthlySalary: 0,
  pendingOffer: null as Club | null,
  showOfferModal: false,
  showFiredModal: false,
}

const EMPTY_ACADEMY: ClubAcademyState = {
  level: 0,
  recruitmentFocus: 'attack',
  nextTrialDay: 0,
  annualBudget: 0,
}

const initialClubState = {
  currentClub: null as Club | null,
  squad: [] as Player[],
  staff: [] as StaffMember[],
  selectedFormation: '4-3-3' as FormationId,
  clubTactics: createDefaultMatchTactics('4-3-3'),
  clubTraining: createDefaultTrainingPlan(),
  clubAcademy: EMPTY_ACADEMY,
  clubInfrastructure: EMPTY_INFRASTRUCTURE,
  youthPlayers: [] as YouthPlayer[],
  lineup: [...EMPTY_LINEUP],
  nextMatch: null as GameState['nextMatch'],
  lastMatchResult: null as MatchResult | null,
  lastMatchStrengths: null as MatchStrengthSummary | null,
  showMatchResult: false,
  matchFlowActive: false,
}

const initialNavigationState = {
  activeScreen: 'office' as ActiveScreen,
  readEventIds: [] as string[],
  marketShortlist: [] as string[],
  hiredMarketStaffIds: [] as string[],
  hiredMarketScoutIds: [] as string[],
  scoutContinentCounts: EMPTY_SCOUT_CONTINENT_COUNTS,
  scoutSearchMission: null as ScoutSearchMission | null,
  marketActiveTab: 'jogadores' as MarketTab,
  careerActiveTab: 'perfil_tecnico' as CareerTab,
}

// TODO: persistência local — serializar gameStore (coach, tempo, carreira, elenco) em localStorage.

export const useGameStore = create<GameState>((set, get) => ({
  coach: null,
  phase: 'creation',
  ...initialTimeState,
  ...initialCareerState,
  ...initialClubState,
  ...initialNavigationState,

  startCareer: (coach) =>
    set(() => {
      const initialOffer = getInitialOffer(coach)
      const events =
        initialOffer !== null ? [createOfferEvent(0, initialOffer)] : []

      return {
        coach,
        phase: 'playing',
        ...initialTimeState,
        ...initialCareerState,
        ...initialClubState,
        initialCoachAge: coach.age,
        pendingOffer: initialOffer,
        showOfferModal: initialOffer !== null,
        events,
        ...initialNavigationState,
      }
    }),

  resetGame: () =>
    set({
      coach: null,
      phase: 'creation',
      ...initialTimeState,
      ...initialCareerState,
      ...initialClubState,
      ...initialNavigationState,
    }),

  studyAttribute: (key) =>
    set((state) => {
      if (!state.coach || state.pendingActivity !== null) return state

      const check = canStudyAttribute(state.coach, key)
      if (!check.ok) return state

      const currentValue = state.coach.attributes[key]
      const cost = attributeStudyCost(currentValue)
      const finishesOnDay = state.currentDay + ATTRIBUTE_STUDY_WEEKS * DAYS_PER_WEEK

      return {
        coach: {
          ...state.coach,
          personalFinances: {
            ...state.coach.personalFinances,
            balance: state.coach.personalFinances.balance - cost,
          },
        },
        pendingActivity: {
          kind: 'study_attribute',
          payload: { attributeKey: key },
          finishesOnDay,
        },
        busyUntilDay: finishesOnDay,
      }
    }),

  unlockSkill: (skillId) =>
    set((state) => {
      if (!state.coach || state.pendingActivity !== null) return state

      const skill = getSkillById(skillId)
      if (!skill || !canUnlockSkill(state.coach, skill)) return state

      const cost = skill.requirements.money ?? 0
      const weeks = skill.requirements.timeWeeks ?? 0
      const finishesOnDay = state.currentDay + weeks * DAYS_PER_WEEK

      return {
        coach: {
          ...state.coach,
          personalFinances: {
            ...state.coach.personalFinances,
            balance: state.coach.personalFinances.balance - cost,
          },
        },
        pendingActivity: {
          kind: 'unlock_skill',
          payload: { skillId },
          finishesOnDay,
        },
        busyUntilDay: finishesOnDay,
      }
    }),

  advanceToNextEvent: () => {
    set((state) => {
      if (!state.coach || state.phase !== 'playing') return state
      if (state.matchFlowActive || state.showOfferModal || state.showFiredModal) return state

      const dayBefore = state.currentDay
      const targetDay = getNextStopDay(state)
      const stopReason = getAdvanceStopReason(state, targetDay)
      const updates = resolveTimeAdvance(state, targetDay)

      console.log(
        `[Time] currentDay ${dayBefore} → ${updates.currentDay ?? dayBefore}, alvo dia ${targetDay}, parada: ${stopReason}`,
      )

      return updates
    })
  },

  acceptOffer: (clubId) =>
    set((state) => {
      if (!state.coach) return state

      const club = getClubById(clubId)
      if (!club) return state

      return buildEmploymentState(
        {
          coach: state.coach,
          currentDay: state.currentDay,
          events: state.events,
          initialCoachAge: state.initialCoachAge,
        },
        clubId,
      )
    }),

  declineOffer: () =>
    set({
      pendingOffer: null,
      showOfferModal: false,
    }),

  acceptSideJob: (sideJobId) =>
    set((state) => {
      if (state.careerStatus !== 'unemployed' || state.pendingActivity !== null) return state

      const job = getSideJobById(sideJobId)
      if (!job) return state

      const finishesOnDay = state.currentDay + job.timeWeeks * DAYS_PER_WEEK

      return {
        pendingActivity: {
          kind: 'side_job',
          payload: { sideJobId },
          finishesOnDay,
        },
        busyUntilDay: finishesOnDay,
      }
    }),

  setFormation: (formationId) =>
    set((state) => {
      if (state.careerStatus !== 'employed') return state

      return {
        selectedFormation: formationId,
        clubTactics: { ...state.clubTactics, formation: formationId },
        lineup: [...EMPTY_LINEUP],
      }
    }),

  updateClubTactics: (partial) =>
    set((state) => {
      if (state.careerStatus !== 'employed') return state

      const clubTactics = { ...state.clubTactics, ...partial }
      const updates: Pick<GameState, 'clubTactics' | 'selectedFormation' | 'lineup'> = {
        clubTactics,
        selectedFormation: state.selectedFormation,
        lineup: state.lineup,
      }

      if (partial.formation && partial.formation !== state.selectedFormation) {
        updates.selectedFormation = partial.formation
        updates.lineup = [...EMPTY_LINEUP]
      }

      return updates
    }),

  setTrainingDay: (dayIndex, session) =>
    set((state) => {
      if (state.careerStatus !== 'employed') return state
      if (dayIndex < 0 || dayIndex > 6) return state

      const weeklySchedule = [...state.clubTraining.weeklySchedule]
      weeklySchedule[dayIndex] = session

      return {
        clubTraining: {
          ...state.clubTraining,
          weeklySchedule,
        },
      }
    }),

  setTrainingIntensity: (intensity) =>
    set((state) => {
      if (state.careerStatus !== 'employed') return state

      return {
        clubTraining: {
          ...state.clubTraining,
          intensity,
        },
      }
    }),

  setPlayerTrainingFocus: (playerId, focus) =>
    set((state) => {
      if (state.careerStatus !== 'employed') return state

      const individualFocus = { ...state.clubTraining.individualFocus }
      if (focus === 'none') {
        delete individualFocus[playerId]
      } else {
        individualFocus[playerId] = focus
      }

      return {
        clubTraining: {
          ...state.clubTraining,
          individualFocus,
        },
      }
    }),

  setAcademyRecruitmentFocus: (focus) =>
    set((state) => {
      if (state.careerStatus !== 'employed') return state

      return {
        clubAcademy: {
          ...state.clubAcademy,
          recruitmentFocus: focus,
        },
      }
    }),

  assignPlayerToSlot: (slotIndex, playerId) =>
    set((state) => {
      if (state.careerStatus !== 'employed') return state

      const lineup = [...state.lineup]
      const existingIndex = lineup.findIndex((id) => id === playerId)
      if (existingIndex !== -1) lineup[existingIndex] = null
      lineup[slotIndex] = playerId
      return { lineup }
    }),

  swapLineupSlots: (fromIndex, toIndex) =>
    set((state) => {
      if (state.careerStatus !== 'employed' || fromIndex === toIndex) return state

      const lineup = [...state.lineup]
      const temp = lineup[fromIndex]
      lineup[fromIndex] = lineup[toIndex]
      lineup[toIndex] = temp
      return { lineup }
    }),

  clearSlot: (slotIndex) =>
    set((state) => {
      if (state.careerStatus !== 'employed') return state

      const lineup = [...state.lineup]
      lineup[slotIndex] = null
      return { lineup }
    }),

  isLineupComplete: () => {
    const { lineup, careerStatus } = get()
    if (careerStatus !== 'employed') return false
    return isLineupFilled(lineup)
  },

  autoFill: () =>
    set((state) => {
      if (state.careerStatus !== 'employed') return state

      return {
        lineup: buildAutoLineup(state.squad, state.selectedFormation),
      }
    }),

  dismissMatchResult: () =>
    set({
      showMatchResult: false,
    }),

  dismissFiredModal: () =>
    set({
      showFiredModal: false,
    }),

  setActiveScreen: (screen) => set({ activeScreen: screen }),

  toggleMarketShortlist: (listingId) =>
    set((state) => ({
      marketShortlist: state.marketShortlist.includes(listingId)
        ? state.marketShortlist.filter((id) => id !== listingId)
        : [...state.marketShortlist, listingId],
    })),

  hireStaffFromMarket: (listingId) => {
    const state = get()
    if (!state.currentClub) {
      return { success: false, message: 'Você precisa estar empregado para contratar staff.' }
    }

    const listing = getStaffMarketListingById(listingId, state.hiredMarketStaffIds)
    if (!listing) {
      return { success: false, message: 'Profissional não está mais disponível no mercado.' }
    }

    const hireCheck = canHireStaffListing(state.staff, listing, state.currentClub.size)
    if (!hireCheck.allowed) {
      return { success: false, message: hireCheck.reason ?? 'Contratação não autorizada.' }
    }

    const newMember = listingToStaffMember(listing, state.currentClub.id, state.currentDay)

    set({
      staff: [...state.staff, newMember],
      hiredMarketStaffIds: [...state.hiredMarketStaffIds, listingId],
    })

    return {
      success: true,
      message: `${listing.name} foi contratado(a) como ${getStaffRoleLabel(listing.role)}.`,
    }
  },

  hireScoutFromMarket: (listingId, continent) => {
    const state = get()
    if (!state.currentClub) {
      return { success: false, message: 'Você precisa estar empregado para contratar olheiros.' }
    }

    const listing = getScoutListingById(listingId, state.hiredMarketScoutIds)
    if (!listing) {
      return { success: false, message: 'Olheiro não está mais disponível no mercado.' }
    }

    const hireCheck = canHireScoutListing(state.staff, listing, state.currentClub.size)
    if (!hireCheck.allowed) {
      return { success: false, message: hireCheck.reason ?? 'Contratação não autorizada.' }
    }

    const newMember = hireScoutListingAsStaff(listing, state.currentClub.id, state.currentDay)

    set({
      staff: [...state.staff, newMember],
      hiredMarketScoutIds: [...state.hiredMarketScoutIds, listingId],
      scoutContinentCounts: incrementContinentCount(state.scoutContinentCounts, continent),
    })

    return {
      success: true,
      message: `${listing.name} foi contratado(a) e alocado na região selecionada.`,
    }
  },

  startScoutSearch: (input) => {
    const state = get()
    if (!state.currentClub) {
      return { success: false, message: 'Você precisa estar empregado para iniciar buscas.' }
    }

    const params: ScoutSearchParams = {
      continent: input.continent,
      positionGroup: input.positionGroup,
      ageMin: input.ageMin,
      ageMax: input.ageMax,
      minPotential: input.minPotential,
      valueCap: input.valueCap,
    }

    const searchCheck = canStartScoutSearch(
      state.staff,
      state.currentClub.size,
      state.scoutSearchMission,
      params,
    )

    if (!searchCheck.allowed) {
      return { success: false, message: searchCheck.reason ?? 'Busca não autorizada.' }
    }

    const listing = input.scoutListingId
      ? getScoutListingById(input.scoutListingId, state.hiredMarketScoutIds) ?? null
      : null

    const mission = createScoutSearchMission(
      params,
      state.currentDay,
      input.scoutListingId,
      listing,
    )

    set({
      scoutSearchMission: mission,
      scoutContinentCounts: incrementContinentCount(state.scoutContinentCounts, params.continent),
    })

    return {
      success: true,
      message: `Busca iniciada na região selecionada. Previsão de conclusão em ${mission.endDay - mission.startDay} dias.`,
    }
  },

  setMarketActiveTab: (tab) => set({ marketActiveTab: tab }),

  setCareerActiveTab: (tab) => set({ careerActiveTab: tab }),

  markEventRead: (eventId) =>
    set((state) =>
      state.readEventIds.includes(eventId)
        ? state
        : { readEventIds: [...state.readEventIds, eventId] },
    ),

  markAllEventsRead: () =>
    set((state) => ({
      readEventIds: state.events.map((event) => event.id),
    })),

  openOfferModal: () => set({ showOfferModal: true }),

  completeMatchFlow: () => {
    set((state) => {
      const matchState = useMatchStore.getState()
      const session = matchState.session
      const result = matchState.fullResult

      if (!state.coach || !state.currentClub || !session || !result) return state

      const matchEvent = createMatchResultEvent(state.currentDay, result, session.autoFilled)
      const events = [matchEvent, ...session.events]
      const coachWithHistory: Coach = {
        ...state.coach,
        careerHistory: [...state.coach.careerHistory, matchEvent],
      }

      const careerImpact = processPostMatchCareer({
        boardConfidence: state.boardConfidence,
        coach: coachWithHistory,
        currentClub: state.currentClub,
        currentDay: state.currentDay,
        events,
        matchResult: result,
      })

      const nextScheduledMatch = createFollowingNextMatch(
        state.currentDay,
        session.playerClubId,
        session.nextMatch,
      )
      const scheduledEvents: ScheduledEvent[] = [
        {
          day: nextScheduledMatch.day,
          event: createMatchScheduleEvent(nextScheduledMatch),
        },
      ]

      useMatchStore.getState().reset()

      if (careerImpact.dismissed) {
        return {
          ...careerImpact.updates,
          matchFlowActive: false,
          activeScreen: 'office' as ActiveScreen,
          lineup: matchState.coachLineup,
          nextMatch: nextScheduledMatch,
          scheduledEvents,
          lastMatchResult: null,
          showMatchResult: false,
        }
      }

      return {
        coach: careerImpact.coach,
        events,
        boardConfidence: careerImpact.boardConfidence,
        matchFlowActive: false,
        activeScreen: 'office' as ActiveScreen,
        lineup: matchState.coachLineup,
        nextMatch: nextScheduledMatch,
        scheduledEvents,
        lastMatchResult: null,
        showMatchResult: false,
      }
    })
  },
}))
