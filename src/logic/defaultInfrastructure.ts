import {
  MAINTENANCE_COSTS_BY_SIZE,
  STADIUM_CAPACITY_BY_SIZE,
  STADIUM_RANK_BY_SIZE,
  YOUTH_LODGING_BY_SIZE,
} from '../data/infrastructureConfig'
import { ACADEMY_LEVEL_BY_SIZE } from '../data/youthConfig'
import type { Club } from '../types/club.types'
import type { ClubAcademyState } from '../types/youth.types'
import type { ClubInfrastructure } from '../types/infrastructure.types'

export function createDefaultClubInfrastructure(
  club: Club,
  academy: ClubAcademyState,
): ClubInfrastructure {
  const capacity = STADIUM_CAPACITY_BY_SIZE[club.size]
  const maintenance = MAINTENANCE_COSTS_BY_SIZE[club.size]
  const academyLevel = academy.level || ACADEMY_LEVEL_BY_SIZE[club.size]
  const installationLevel = Math.min(5, Math.max(1, Math.round(academyLevel)))
  const trainingStars = Math.min(5, Math.max(1, Math.round(academyLevel)))

  return {
    stadium: {
      name: 'Estádio Municipal',
      rank: STADIUM_RANK_BY_SIZE[club.size],
      capacity: capacity.current,
      maxCapacity: capacity.max,
      averageTicketPrice: club.size === 'big' ? 120 : club.size === 'medium' ? 85 : 45,
      securityLevel: club.size === 'big' ? 5 : club.size === 'medium' ? 4 : 2,
      concessionsRating: club.size === 'small' ? 'Regular' : 'Excelente',
      pitchCondition: 95,
    },
    trainingCenter: {
      name: 'Centro de Treinamento Elite',
      stars: trainingStars,
      equipmentQuality: club.size === 'big' ? 92 : club.size === 'medium' ? 82 : 65,
      equipmentLabel: club.size === 'small' ? 'Padrão' : 'Alta qualidade',
      medicalFacilities: club.size === 'big' ? 95 : club.size === 'medium' ? 91 : 70,
      medicalLabel: club.size === 'small' ? 'Adequado' : 'Estado da arte',
      level: trainingStars,
    },
    youthFacilities: {
      installationLevel,
      lodgingCapacity: YOUTH_LODGING_BY_SIZE[club.size],
      canteenStatus: installationLevel >= 4 ? 'good' : 'needs_renovation',
    },
    administrative: {
      scoutingLevel: club.size === 'big' ? 3 : club.size === 'medium' ? 2 : 1,
      marketingLevel: 1,
      dataCenterUnlocked: club.size === 'big',
    },
    maintenanceCosts: maintenance,
  }
}
