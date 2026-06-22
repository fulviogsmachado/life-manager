import { prisma } from '../prisma.js'
import type { Prisma, Player } from '@prisma/client'

export class PlayerRepository {
  async findById(id: string): Promise<Player | null> {
    return prisma.player.findUnique({ where: { id } })
  }

  async create(data: Prisma.PlayerCreateInput): Promise<Player> {
    return prisma.player.create({ data })
  }

  async update(id: string, data: Prisma.PlayerUpdateInput): Promise<Player> {
    return prisma.player.update({ where: { id }, data })
  }
}
