import type { ClubInfrastructure } from '../types/infrastructure.types'

export const EMPTY_INFRASTRUCTURE: ClubInfrastructure = {
  stadium: {
    name: 'Estádio',
    rank: '-',
    capacity: 0,
    maxCapacity: 0,
    averageTicketPrice: 0,
    securityLevel: 0,
    concessionsRating: '-',
    pitchCondition: 0,
  },
  trainingCenter: {
    name: 'Centro de treinamento',
    stars: 0,
    equipmentQuality: 0,
    equipmentLabel: '-',
    medicalFacilities: 0,
    medicalLabel: '-',
    level: 0,
  },
  youthFacilities: {
    installationLevel: 0,
    lodgingCapacity: 0,
    canteenStatus: 'good',
  },
  administrative: {
    scoutingLevel: 0,
    marketingLevel: 0,
    dataCenterUnlocked: false,
  },
  maintenanceCosts: {
    stadium: 0,
    trainingCenter: 0,
    other: 0,
  },
}
