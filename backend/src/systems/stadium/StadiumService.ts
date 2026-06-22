import type { Stadium } from '../../entities'

export function matchdayRevenue(stadium: Stadium, attendanceRate: number, homeMatches: number): number {
  const attendees = Math.round(stadium.capacity * attendanceRate)
  return attendees * stadium.averageTicketPrice * homeMatches
}

export function homeMoraleBonus(stadium: Stadium, attendanceRate: number): number {
  const atmosphere = (stadium.quality / 100) * 0.6 + attendanceRate * 0.4
  return Math.round(atmosphere * 8)
}

export function canStartStadiumUpgrade(stadium: Stadium, clubBalance: number, clubReputation: number): boolean {
  if (stadium.pendingUpgrade) return false
  const cost = (stadium.maxCapacity - stadium.capacity) * 1_500
  return clubBalance >= cost && clubReputation >= 40
}

export function startStadiumUpgrade(stadium: Stadium, currentDay: number): Stadium {
  const expansion = Math.min(5_000, stadium.maxCapacity - stadium.capacity)
  return {
    ...stadium,
    pendingUpgrade: {
      targetCapacity: stadium.capacity + expansion,
      cost: expansion * 1_500,
      completionDay: currentDay + 120,
    },
  }
}

export function tickStadiumUpgrade(stadium: Stadium, day: number): Stadium {
  if (!stadium.pendingUpgrade || day < stadium.pendingUpgrade.completionDay) return stadium
  return {
    ...stadium,
    capacity: stadium.pendingUpgrade.targetCapacity,
    pendingUpgrade: null,
  }
}
