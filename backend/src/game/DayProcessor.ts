import type { Club, Player } from '../entities'
import { applyMonthlyFinanceTick, applyFairPlaySanctions, createEmptyFinancials, type FinanceContext } from '../systems/finance/FinanceService'
import { tickStadiumUpgrade } from '../systems/stadium/StadiumService'
import { applyWeeklyTrainingTick } from '../systems/training/TrainingService'
import type { WorldState } from './WorldState'

export interface DayTickResult {
  world: WorldState
  logs: string[]
}

/**
 * Processa um dia in-game: finanças (mensal), estádio, treino (semanal), etc.
 */
export function processDay(world: WorldState): DayTickResult {
  const logs: string[] = []
  let next = { ...world, currentDay: world.currentDay + 1 }

  if (next.currentDay % 30 === 0) {
    next = processMonthlyFinances(next, logs)
  }

  if (next.currentDay % 7 === 0) {
    next = processWeeklyTraining(next, logs)
  }

  next = processStadiumUpgrades(next, logs)

  return { world: next, logs }
}

function processMonthlyFinances(world: WorldState, logs: string[]): WorldState {
  const finances = { ...world.finances }
  for (const clubId of Object.keys(world.clubs)) {
    const club = world.clubs[clubId]
    const stadium = Object.values(world.stadiums).find((s) => s.clubId === clubId)
    if (!stadium) continue
    const fin = finances[clubId] ?? createEmptyFinancials(clubId)
    const ctx: FinanceContext = {
      club,
      stadium,
      finances: fin,
      attendanceRate: 0.65 + club.reputation / 300,
      seasonPerformanceIndex: 0.5,
    }
    const { finances: updated, report } = applyMonthlyFinanceTick(ctx)
    finances[clubId] = applyFairPlaySanctions(updated)
    logs.push(`[Finanças] ${club.name}: resultado mensal ${report.netResult}`)
  }
  return { ...world, finances }
}

function processWeeklyTraining(world: WorldState, logs: string[]): WorldState {
  const players = { ...world.players }
  for (const clubId of Object.keys(world.clubs)) {
    const schedule = world.trainingSchedules[clubId]
    if (!schedule) continue
    const clubStaff = Object.values(world.staff).filter((s) => s.clubId === clubId)
    const sessionIndex = (world.currentDay / 7) % schedule.weeklySessions.length
    const sessionType = schedule.weeklySessions[Math.floor(sessionIndex)]
    for (const playerId of world.clubs[clubId].playerIds) {
      const player = players[playerId]
      if (!player) continue
      const tick = applyWeeklyTrainingTick({
        player,
        schedule,
        staff: clubStaff,
        sessionType,
        infrastructureBonus: 0.05,
      })
      const attr = Object.entries(tick.attributeDeltas)[0]
      if (attr) {
        const [key, delta] = attr
        players[playerId] = {
          ...player,
          attributes: { ...player.attributes, [key]: Math.max(1, Math.min(100, player.attributes[key as keyof typeof player.attributes] + delta)) },
        }
      }
    }
    logs.push(`[Treino] ${world.clubs[clubId].name}: sessão ${sessionType}`)
  }
  return { ...world, players }
}

function processStadiumUpgrades(world: WorldState, logs: string[]): WorldState {
  const stadiums = { ...world.stadiums }
  for (const [id, stadium] of Object.entries(stadiums)) {
    const updated = tickStadiumUpgrade(stadium, world.currentDay)
    if (updated.capacity !== stadium.capacity) {
      logs.push(`[Estádio] ${stadium.name} expandido para ${updated.capacity}`)
    }
    stadiums[id] = updated
  }
  return { ...world, stadiums }
}

export function getCoachClub(world: WorldState): Club | null {
  const coach = world.coaches[world.activeCoachId]
  if (!coach?.currentClubId) return null
  return world.clubs[coach.currentClubId] ?? null
}

export function getClubPlayers(world: WorldState, clubId: string): Player[] {
  const club = world.clubs[clubId]
  if (!club) return []
  return club.playerIds.map((id) => world.players[id]).filter(Boolean)
}
