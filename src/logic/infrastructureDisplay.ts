import { formatMoney } from './progression'
import type { ClubInfrastructure } from '../types/infrastructure.types'

export function formatCapacity(current: number, max: number): string {
  return `${current.toLocaleString('pt-BR')} / ${max.toLocaleString('pt-BR')}`
}

export function formatTicketPrice(value: number): string {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

export function getMaintenanceTotal(costs: ClubInfrastructure['maintenanceCosts']): number {
  return costs.stadium + costs.trainingCenter + costs.other
}

export function getTrainingCenterDescription(level: number): string {
  if (level >= 5) {
    return 'O centro reduz o risco de lesões em 15% e acelera o desenvolvimento físico em 22%. O Laboratório de Biometria Avançada está operacional.'
  }
  if (level >= 4) {
    return 'O centro reduz o risco de lesões em 15% e acelera o desenvolvimento de atributos físicos em 22%. A modernização para o Nível 5 desbloqueará o Laboratório de Biometria Avançada.'
  }
  return 'Instalações funcionais, mas abaixo do padrão elite. Investir em equipamentos melhora recuperação e evolução da base.'
}

export function getCanteenStatusLabel(status: 'good' | 'needs_renovation'): string {
  return status === 'good' ? 'Operacional' : 'Reforma necessária'
}

export function getInstallationDots(level: number): boolean[] {
  return Array.from({ length: 5 }, (_, index) => index < level)
}

export function getTrainingStarStates(stars: number): boolean[] {
  return Array.from({ length: 5 }, (_, index) => index < stars)
}

export function formatConstructionBalance(budget: number): string {
  return formatMoney(budget)
}
