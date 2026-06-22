export type ClubSize = 'small' | 'medium' | 'big'

export interface Club {
  id: string
  name: string
  leagueId: string
  size: ClubSize
  /** 0–100 */
  reputation: number
  budget: number
  staffSlots: number
  /** Licença mínima exigida para treinar o clube */
  requiredLicenseId: string
}
