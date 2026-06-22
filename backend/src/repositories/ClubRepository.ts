import { prisma } from '../prisma.js'
import type { Prisma, Club } from '@prisma/client'

export class ClubRepository {
  async findById(id: string): Promise<Club | null> {
    return prisma.club.findUnique({ where: { id } })
  }

  async create(data: Prisma.ClubCreateInput): Promise<Club> {
    return prisma.club.create({ data })
  }

  async update(id: string, data: Prisma.ClubUpdateInput): Promise<Club> {
    return prisma.club.update({ where: { id }, data })
  }
}
