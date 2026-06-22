import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('Iniciando seed do banco de dados SQLite...')

  // Limpar tabelas existentes para evitar duplicação em execuções repetidas
  await prisma.contract.deleteMany()
  await prisma.player.deleteMany()
  await prisma.staff.deleteMany()
  await prisma.club.deleteMany()

  // 1. Criar Clubes
  const clubA = await prisma.club.create({
    data: {
      name: 'Sporting Capital',
      reputation: 75,
      operationalBalance: 12000000,
      transferBudget: 5000000,
      financialReserve: 2000000,
      debt: 1000000,
      stadiumCapacity: 55000,
      stadiumQuality: 80,
      stadiumMaintenance: 150000,
    }
  })

  const clubB = await prisma.club.create({
    data: {
      name: 'Litoral Clube',
      reputation: 50,
      operationalBalance: 3000000,
      transferBudget: 800000,
      financialReserve: 500000,
      debt: 200000,
      stadiumCapacity: 18000,
      stadiumQuality: 55,
      stadiumMaintenance: 40000,
    }
  })

  // 2. Helper para gerar jogadores de forma repetitiva com contratos embutidos
  async function createPlayer(name: string, age: number, clubId: string, role: string, isStar: boolean) {
    const attrBase = isStar ? 75 : 60
    
    await prisma.player.create({
      data: {
        name,
        age,
        clubId,
        potential: isStar ? 88 : 70,
        energy: 100.0,
        moral: 90.0,
        form: 75.0,
        professionalism: 70,
        reputation: isStar ? 70 : 45,
        
        // Atributos Base
        pace: attrBase + 5,
        acceleration: attrBase + 2,
        stamina: attrBase,
        strength: attrBase,
        balance: attrBase,
        agility: attrBase,
        jumping: attrBase,
        passing: attrBase + 3,
        firstTouch: attrBase,
        dribbling: attrBase,
        finishing: attrBase,
        tackling: attrBase,
        marking: attrBase,
        crossing: attrBase,
        technique: attrBase,
        decisions: attrBase,
        positioning: attrBase,
        offTheBall: attrBase,
        vision: attrBase,
        composure: attrBase,
        anticipation: attrBase,
        teamwork: attrBase,
        workRate: attrBase,
        concentration: attrBase,
        aggression: attrBase,

        // Relacionamento com Contrato criado na mesma transação
        contract: {
          create: {
            salary: isStar ? 120000 : 30000,
            durationMonths: 24,
            bonusAmount: isStar ? 50000 : 5000,
            releaseClause: isStar ? 10000000 : 2000000,
            squadRole: role
          }
        }
      }
    })
  }

  // 3. Popular Jogadores para o Clube A (10 Jogadores)
  for (let i = 1; i <= 10; i++) {
    const isStar = i <= 2
    await createPlayer(`Craque A${i}`, 20 + i, clubA.id, isStar ? 'STAR' : 'ROTATION', isStar)
  }

  // 3. Popular Jogadores para o Clube B (10 Jogadores)
  for (let i = 1; i <= 10; i++) {
    const isStar = i <= 1
    await createPlayer(`Atleta B${i}`, 20 + i, clubB.id, isStar ? 'STAR' : 'ROTATION', isStar)
  }

  // 4. Criar Membros da Comissão Técnica (Staff)
  const staffTypes = ['COACH', 'PHYSIO', 'SCOUT']
  
  for (const role of staffTypes) {
    await prisma.staff.create({
      data: {
        name: `Especialista ${role} (Clube A)`,
        role: role,
        mental: 75,
        technical: 70,
        tactical: 80,
        knowledge: 75,
        clubId: clubA.id,
        contract: {
          create: {
            salary: 80000,
            durationMonths: 12,
            squadRole: 'STAFF'
          }
        }
      }
    })

    await prisma.staff.create({
      data: {
        name: `Especialista ${role} (Clube B)`,
        role: role,
        mental: 65,
        technical: 60,
        tactical: 60,
        knowledge: 65,
        clubId: clubB.id,
        contract: {
          create: {
            salary: 30000,
            durationMonths: 12,
            squadRole: 'STAFF'
          }
        }
      }
    })
  }

  console.log('✅ Seed finalizado. Foram criados Clubes, Jogadores, Staff e seus Contratos associados!')
}

main()
  .catch((e) => {
    console.error('❌ Erro no seed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
