import { salaryForClub, weeklySalaryFromMonthly } from '../data/contracts'
import { getSideJobById } from '../data/sideJobs'
import { getAllClubs, getClubById, getPlayersByClubId, getStaffByClubId, getYouthPlayersByClubId } from '../data/sampleData'
import { scheduleInitialMatch } from './matchFlow'
import { formatMoney } from './progression'
import {
  generateOffers,
  OFFER_CHANCE_ON_ADVANCE,
  pickRandomOffer,
} from './offers'
import { INITIAL_BOARD_CONFIDENCE, shouldDismissCoach, updateBoardConfidenceAfterMatch } from './board'
import { REPUTATION_LOSS_ON_DISMISSAL, updateReputationAfterMatch } from './reputation'
import { DAYS_PER_WEEK } from './time'
import type { FormationId } from '../data/formations'
import { createDefaultMatchTactics } from './defaultTactics'
import { createDefaultTrainingPlan } from './defaultTraining'
import { createDefaultAcademyState } from './defaultAcademy'
import { createDefaultClubInfrastructure } from './defaultInfrastructure'
import type {
  CareerEvent,
  Club,
  Coach,
  MatchResult,
  ScheduledEvent,
} from '../types'

export type CareerStatus = 'employed' | 'unemployed'

const EMPTY_LINEUP: (string | null)[] = Array(11).fill(null)

export function createOfferEvent(day: number, club: Club): CareerEvent {
  return {
    id: crypto.randomUUID(),
    type: 'offer',
    day,
    description: `Proposta do ${club.name} para comando técnico`,
  }
}

export function createHiredEvent(day: number, clubName: string): CareerEvent {
  return {
    id: crypto.randomUUID(),
    type: 'hired',
    day,
    description: `Contratado pelo ${clubName}`,
  }
}

export function createFiredEvent(day: number, clubName: string): CareerEvent {
  return {
    id: crypto.randomUUID(),
    type: 'fired',
    day,
    description: `Demitido pelo ${clubName} após maus resultados`,
  }
}

export function createSideJobEvent(day: number, description: string): CareerEvent {
  return {
    id: crypto.randomUUID(),
    type: 'side_job',
    day,
    description,
  }
}

export function applyWeeklySalary(
  coach: Coach,
  fromDay: number,
  toDay: number,
  monthlySalary: number,
  careerStatus: CareerStatus,
): Coach {
  if (careerStatus !== 'employed' || monthlySalary <= 0) return coach

  const weeksPassed = Math.floor((toDay - fromDay) / DAYS_PER_WEEK)
  if (weeksPassed <= 0) return coach

  const weeklyPay = weeklySalaryFromMonthly(monthlySalary)

  return {
    ...coach,
    personalFinances: {
      ...coach.personalFinances,
      balance: coach.personalFinances.balance + weeksPassed * weeklyPay,
    },
  }
}

export function buildEmploymentState(
  state: {
    coach: Coach
    currentDay: number
    events: CareerEvent[]
    initialCoachAge: number | null
  },
  clubId: string,
): {
  currentClub: Club
  squad: ReturnType<typeof getPlayersByClubId>
  staff: ReturnType<typeof getStaffByClubId>
  selectedFormation: FormationId
  clubTactics: ReturnType<typeof createDefaultMatchTactics>
  clubTraining: ReturnType<typeof createDefaultTrainingPlan>
  clubAcademy: ReturnType<typeof createDefaultAcademyState>
  clubInfrastructure: ReturnType<typeof createDefaultClubInfrastructure>
  youthPlayers: ReturnType<typeof getYouthPlayersByClubId>
  lineup: (string | null)[]
  nextMatch: ReturnType<typeof scheduleInitialMatch>['nextMatch']
  scheduledEvents: ScheduledEvent[]
  careerStatus: CareerStatus
  monthlySalary: number
  boardConfidence: number
  coach: Coach
  events: CareerEvent[]
  pendingOffer: null
  showOfferModal: false
} {
  const club = getClubById(clubId)
  if (!club) {
    throw new Error(`Clube não encontrado: ${clubId}`)
  }

  const clubAcademy = createDefaultAcademyState(club, state.currentDay)

  const event = createHiredEvent(state.currentDay, club.name)
  const matchSchedule = scheduleInitialMatch(state.currentDay, clubId)
  const monthlySalary = salaryForClub(club)

  return {
    currentClub: club,
    squad: getPlayersByClubId(clubId),
    staff: getStaffByClubId(clubId),
    selectedFormation: '4-3-3',
    clubTactics: createDefaultMatchTactics('4-3-3'),
    clubTraining: createDefaultTrainingPlan(),
    clubAcademy,
    clubInfrastructure: createDefaultClubInfrastructure(club, clubAcademy),
    youthPlayers: getYouthPlayersByClubId(clubId),
    lineup: [...EMPTY_LINEUP],
    nextMatch: matchSchedule.nextMatch,
    scheduledEvents: matchSchedule.scheduledEvents,
    careerStatus: 'employed',
    monthlySalary,
    boardConfidence: INITIAL_BOARD_CONFIDENCE,
    coach: {
      ...state.coach,
      currentClubId: clubId,
      careerHistory: [...state.coach.careerHistory, event],
    },
    events: [event, ...state.events],
    pendingOffer: null,
    showOfferModal: false,
  }
}

export function buildUnemployedState(
  coach: Coach,
  currentDay: number,
  events: CareerEvent[],
  clubName: string,
): {
  careerStatus: CareerStatus
  currentClub: null
  squad: []
  staff: []
  lineup: (string | null)[]
  nextMatch: null
  scheduledEvents: ScheduledEvent[]
  monthlySalary: number
  boardConfidence: number
  coach: Coach
  events: CareerEvent[]
  showFiredModal: true
} {
  const firedEvent = createFiredEvent(currentDay, clubName)

  return {
    careerStatus: 'unemployed',
    currentClub: null,
    squad: [],
    staff: [],
    lineup: [...EMPTY_LINEUP],
    nextMatch: null,
    scheduledEvents: [],
    monthlySalary: 0,
    boardConfidence: 0,
    coach: {
      ...coach,
      currentClubId: null,
      reputation: Math.max(0, coach.reputation - REPUTATION_LOSS_ON_DISMISSAL),
      careerHistory: [...coach.careerHistory, firedEvent],
    },
    events: [firedEvent, ...events],
    showFiredModal: true,
  }
}

export function processPostMatchCareer(input: {
  boardConfidence: number
  coach: Coach
  currentClub: Club
  currentDay: number
  events: CareerEvent[]
  matchResult: MatchResult
}):
  | {
      dismissed: false
      boardConfidence: number
      coach: Coach
    }
  | {
      dismissed: true
      updates: ReturnType<typeof buildUnemployedState>
    } {
  const boardConfidence = updateBoardConfidenceAfterMatch(
    input.boardConfidence,
    input.matchResult,
    input.currentClub.id,
  )

  const coach = {
    ...input.coach,
    reputation: updateReputationAfterMatch(
      input.coach.reputation,
      input.matchResult,
      input.currentClub.id,
    ),
  }

  if (shouldDismissCoach(boardConfidence)) {
    return {
      dismissed: true,
      updates: buildUnemployedState(
        coach,
        input.currentDay,
        input.events,
        input.currentClub.name,
      ),
    }
  }

  return {
    dismissed: false,
    boardConfidence,
    coach,
  }
}

export function tryGenerateOfferOnAdvance(input: {
  coach: Coach
  currentDay: number
  events: CareerEvent[]
  careerStatus: CareerStatus
  pendingOffer: Club | null
  showOfferModal: boolean
}): {
  pendingOffer: Club | null
  showOfferModal: boolean
  events: CareerEvent[]
} | null {
  if (
    input.careerStatus !== 'unemployed' ||
    input.pendingOffer !== null ||
    input.showOfferModal
  ) {
    return null
  }

  const offers = generateOffers(input.coach, getAllClubs())
  if (offers.length === 0) return null

  if (Math.random() >= OFFER_CHANCE_ON_ADVANCE) return null

  const club = pickRandomOffer(offers)
  if (!club) return null

  const offerEvent = createOfferEvent(input.currentDay, club)

  return {
    pendingOffer: club,
    showOfferModal: true,
    events: [offerEvent, ...input.events],
  }
}

export function completeSideJobActivity(
  coach: Coach,
  sideJobId: string,
  day: number,
): { coach: Coach; event: CareerEvent } {
  const job = getSideJobById(sideJobId)
  if (!job) {
    throw new Error(`Bico não encontrado: ${sideJobId}`)
  }

  const event = createSideJobEvent(
    day,
    `Bico concluído: ${job.name} (${formatMoney(job.pay)})`,
  )

  return {
    coach: {
      ...coach,
      personalFinances: {
        ...coach.personalFinances,
        balance: coach.personalFinances.balance + job.pay,
      },
      careerHistory: [...coach.careerHistory, event],
    },
    event,
  }
}

export function getInitialOffer(coach: Coach): Club | null {
  const offers = generateOffers(coach, getAllClubs())
  return offers[0] ?? null
}
