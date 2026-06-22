export interface StadiumInfrastructure {
  name: string
  rank: string
  capacity: number
  maxCapacity: number
  averageTicketPrice: number
  securityLevel: number
  concessionsRating: string
  pitchCondition: number
}

export interface TrainingCenterInfrastructure {
  name: string
  stars: number
  equipmentQuality: number
  equipmentLabel: string
  medicalFacilities: number
  medicalLabel: string
  level: number
}

export interface YouthFacilitiesInfrastructure {
  installationLevel: number
  lodgingCapacity: number
  canteenStatus: 'good' | 'needs_renovation'
}

export interface AdministrativeInfrastructure {
  scoutingLevel: number
  marketingLevel: number
  dataCenterUnlocked: boolean
}

export interface MaintenanceCosts {
  stadium: number
  trainingCenter: number
  other: number
}

export interface ClubInfrastructure {
  stadium: StadiumInfrastructure
  trainingCenter: TrainingCenterInfrastructure
  youthFacilities: YouthFacilitiesInfrastructure
  administrative: AdministrativeInfrastructure
  maintenanceCosts: MaintenanceCosts
}
