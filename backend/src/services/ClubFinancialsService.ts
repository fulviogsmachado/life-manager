import type { Club } from '@prisma/client'

export class ClubFinancialsService {
  calculateMonthlyRevenue(club: Club): number {
    // Baseado no GDD: Receita baseia-se na reputação e estádio
    const tvRights = club.reputation * 10000 
    const sponsor = club.reputation * 5000
    // Lógica simplificada: capacidade do estádio * fator de lotação * preço médio
    const tickets = club.stadiumCapacity * 10 * (club.reputation / 100) 
    
    return tvRights + sponsor + tickets
  }

  calculateMonthlyExpenses(club: Club): number {
    // Baseado no GDD: Manutenção do estádio base + Salários
    const stadiumMaintenance = club.stadiumMaintenance
    
    // Salários (neste mockup simplificado, seria somado via relation Contract no GDD real)
    const basePayroll = club.reputation * 2000

    return stadiumMaintenance + basePayroll
  }
}
