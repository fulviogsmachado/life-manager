export type PlayerOriginId = 'squad' | 'transfers' | 'youth' | 'scouting'

/** Estado serializável da lista de origem (URL query). */
export interface PlayerListQuery {
  q: string
  pos: string
  page: number
  tab: string
}

export interface PlayerOriginConfig {
  id: PlayerOriginId
  areaLabel: string
  areaPath: string
  listLabel: string
  listPath: string
}

export interface PlayerBreadcrumb {
  label: string
  path?: string
}

export interface PlayerNavigationContext {
  origin: PlayerOriginId
  originLabel: string
  listQuery: PlayerListQuery
  returnPath: string
  returnLabel: string
  breadcrumbs: PlayerBreadcrumb[]
}
