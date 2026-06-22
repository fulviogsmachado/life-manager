import { clone } from '../utils/id'
import type { WorldState } from '../game/WorldState'

export interface SaveGameMeta {
  id: string
  name: string
  createdAt: string
  updatedAt: string
  coachName: string
  day: number
  season: number
}

export interface SaveGameRecord {
  meta: SaveGameMeta
  world: WorldState
}

export interface SaveRepository {
  list(): Promise<SaveGameMeta[]>
  load(id: string): Promise<SaveGameRecord | null>
  save(record: SaveGameRecord): Promise<void>
  delete(id: string): Promise<void>
}

/** Repositório em memória — MVP; substituir por SQLite/IndexedDB/API. */
export class InMemorySaveRepository implements SaveRepository {
  private store = new Map<string, SaveGameRecord>()

  async list(): Promise<SaveGameMeta[]> {
    return [...this.store.values()].map((r) => r.meta)
  }

  async load(id: string): Promise<SaveGameRecord | null> {
    return this.store.get(id) ?? null
  }

  async save(record: SaveGameRecord): Promise<void> {
    this.store.set(record.meta.id, clone(record))
  }

  async delete(id: string): Promise<void> {
    this.store.delete(id)
  }
}

export function serializeWorld(world: WorldState): string {
  return JSON.stringify(world)
}

export function deserializeWorld(json: string): WorldState {
  return JSON.parse(json) as WorldState
}
