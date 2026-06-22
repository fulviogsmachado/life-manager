import type { NavArea } from '../navigation'
import type {
  PlayerBreadcrumb,
  PlayerListQuery,
  PlayerNavigationContext,
  PlayerOriginConfig,
  PlayerOriginId,
} from './playerNavigation.types'

export const PLAYER_ORIGINS: Record<PlayerOriginId, PlayerOriginConfig> = {
  squad: {
    id: 'squad',
    areaLabel: 'Clube',
    areaPath: '/squad',
    listLabel: 'Elenco',
    listPath: '/squad',
  },
  transfers: {
    id: 'transfers',
    areaLabel: 'Mercado',
    areaPath: '/transfers',
    listLabel: 'Jogadores',
    listPath: '/transfers',
  },
  youth: {
    id: 'youth',
    areaLabel: 'Base',
    areaPath: '/youth',
    listLabel: 'Prospectos',
    listPath: '/youth',
  },
  scouting: {
    id: 'scouting',
    areaLabel: 'Mercado',
    areaPath: '/transfers',
    listLabel: 'Olheiros',
    listPath: '/scouting',
  },
}

const DEFAULT_ORIGIN: PlayerOriginId = 'squad'

export function parsePlayerListQuery(searchParams: URLSearchParams): PlayerListQuery {
  const pageRaw = Number(searchParams.get('page') ?? '1')
  return {
    q: searchParams.get('q') ?? '',
    pos: searchParams.get('pos') ?? '',
    page: Number.isFinite(pageRaw) && pageRaw > 0 ? Math.floor(pageRaw) : 1,
    tab: searchParams.get('tab') ?? '',
  }
}

export function buildListPath(basePath: string, query: PlayerListQuery): string {
  const params = new URLSearchParams()
  if (query.q.trim()) params.set('q', query.q.trim())
  if (query.pos) params.set('pos', query.pos)
  if (query.page > 1) params.set('page', String(query.page))
  if (query.tab) params.set('tab', query.tab)
  const qs = params.toString()
  return qs ? `${basePath}?${qs}` : basePath
}

export function buildPlayerProfilePath(
  playerId: string,
  origin: PlayerOriginId,
  listQuery: PlayerListQuery,
): string {
  const params = new URLSearchParams()
  params.set('from', origin)
  if (listQuery.q.trim()) params.set('q', listQuery.q.trim())
  if (listQuery.pos) params.set('pos', listQuery.pos)
  if (listQuery.page > 1) params.set('page', String(listQuery.page))
  if (listQuery.tab) params.set('tab', listQuery.tab)
  return `/player/${playerId}?${params.toString()}`
}

export function resolvePlayerOriginId(from: string | null): PlayerOriginId {
  if (from && from in PLAYER_ORIGINS) return from as PlayerOriginId
  return DEFAULT_ORIGIN
}

export function getPlayerOriginArea(search: string): Exclude<NavArea, 'office' | 'inbox'> {
  const from = resolvePlayerOriginId(new URLSearchParams(search).get('from'))
  if (from === 'transfers' || from === 'scouting') return 'market'
  return 'club'
}

export function resolvePlayerNavigation(
  searchParams: URLSearchParams,
  playerName: string,
): PlayerNavigationContext {
  const origin = resolvePlayerOriginId(searchParams.get('from'))
  const config = PLAYER_ORIGINS[origin]
  const listQuery = parsePlayerListQuery(searchParams)
  const returnPath = buildListPath(config.listPath, listQuery)

  const breadcrumbs: PlayerBreadcrumb[] = [
    { label: config.areaLabel, path: config.areaPath },
    { label: config.listLabel, path: returnPath },
    { label: playerName },
  ]

  return {
    origin,
    originLabel: `${config.areaLabel} · ${config.listLabel}`,
    listQuery,
    returnPath,
    returnLabel: `Voltar ao ${config.listLabel}`,
    breadcrumbs,
  }
}

export function paginateItems<T>(items: T[], page: number, pageSize: number) {
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize))
  const safePage = Math.min(Math.max(1, page), totalPages)
  const start = (safePage - 1) * pageSize
  return {
    items: items.slice(start, start + pageSize),
    page: safePage,
    totalPages,
    totalItems: items.length,
  }
}
