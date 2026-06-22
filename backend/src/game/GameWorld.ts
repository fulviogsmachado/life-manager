import { clone } from '../utils/id'
import type { Club, Coach, Player, Stadium, StaffMember } from '../entities'
import { createEmptyFinancials } from '../systems/finance/FinanceService'
import { processDay } from './DayProcessor'
import { createEmptyWorldState, type WorldState } from './WorldState'

export interface GameWorldConfig {
  coach: Coach
  clubs: Club[]
  players: Player[]
  staff: StaffMember[]
  stadiums: Stadium[]
}

/**
 * Orquestrador central do backend — ponto de entrada para simulação e gestão.
 */
export class GameWorld {
  private state: WorldState

  constructor(config: GameWorldConfig) {
    this.state = createEmptyWorldState(config.coach.id)
    this.state.coaches[config.coach.id] = config.coach
    for (const club of config.clubs) this.state.clubs[club.id] = club
    for (const player of config.players) this.state.players[player.id] = player
    for (const s of config.staff) this.state.staff[s.id] = s
    for (const stadium of config.stadiums) this.state.stadiums[stadium.id] = stadium
    for (const club of config.clubs) {
      this.state.finances[club.id] = createEmptyFinancials(club.id)
    }
  }

  static fromSnapshot(snapshot: WorldState): GameWorld {
    const world = Object.create(GameWorld.prototype) as GameWorld
    world.state = snapshot
    return world
  }

  getState(): Readonly<WorldState> {
    return this.state
  }

  advanceDay(): string[] {
    const { world, logs } = processDay(this.state)
    this.state = world
    return logs
  }

  advanceDays(count: number): string[] {
    const allLogs: string[] = []
    for (let i = 0; i < count; i += 1) {
      allLogs.push(...this.advanceDay())
    }
    return allLogs
  }

  updatePlayer(player: Player): void {
    this.state.players[player.id] = player
  }

  updateClub(club: Club): void {
    this.state.clubs[club.id] = club
  }

  snapshot(): WorldState {
    return clone(this.state)
  }
}
