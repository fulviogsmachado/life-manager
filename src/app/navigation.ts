/**
 * Plano de migração — navegação lateral (6 itens + tabs horizontais)
 *
 * ESTADO ATUAL → ALVO documentado no cabeçalho deste arquivo.
 * Rotas legadas (/squad, /tactics, …) permanecem; tabs agrupam visualmente.
 */

import {
  Briefcase,
  CalendarDays,
  Home,
  Inbox,
  Shield,
  ShoppingCart,
  type LucideIcon,
} from 'lucide-react'
import { getPlayerOriginArea } from './player/playerNavigation'

export type NavArea = 'office' | 'inbox' | 'club' | 'market' | 'calendar' | 'career'

export interface PrimaryNavItem {
  id: string
  label: string
  path: string
  icon: LucideIcon
  badge?: number
  area: Exclude<NavArea, 'office' | 'inbox'> | null
}

export interface AreaTab {
  id: string
  label: string
  path: string
}

export const primaryNavItems: PrimaryNavItem[] = [
  { id: 'office', label: 'Escritório', path: '/', icon: Home, area: null },
  { id: 'inbox', label: 'Caixa de Entrada', path: '/inbox', icon: Inbox, area: null },
  { id: 'club', label: 'Clube', path: '/squad', icon: Shield, area: 'club' },
  { id: 'market', label: 'Mercado', path: '/transfers', icon: ShoppingCart, area: 'market' },
  { id: 'calendar', label: 'Calendário', path: '/calendar', icon: CalendarDays, area: 'calendar' },
  { id: 'career', label: 'Carreira', path: '/career', icon: Briefcase, area: 'career' },
]

export const clubTabs: AreaTab[] = [
  { id: 'squad', label: 'Elenco', path: '/squad' },
  { id: 'tactics', label: 'Tática', path: '/tactics' },
  { id: 'training', label: 'Treino', path: '/training' },
  { id: 'staff', label: 'Staff', path: '/staff' },
  { id: 'medical', label: 'Médico', path: '/medical' },
  { id: 'youth', label: 'Base', path: '/youth' },
  { id: 'stadium', label: 'Estrutura', path: '/stadium' },
  { id: 'finances', label: 'Finanças', path: '/finances' },
  { id: 'board', label: 'Diretoria', path: '/board' },
]

/** Rotas legadas da área Clube → caminho canônico (sem nova página). */
export const clubLegacyRedirects: Record<string, string> = {
  '/club/finances': '/finances',
  '/financial': '/finances',
  '/financials': '/finances',
}

export const marketTabs: AreaTab[] = [
  { id: 'transfers', label: 'Jogadores', path: '/transfers' },
  { id: 'scouting', label: 'Olheiros', path: '/scouting' },
]

export const calendarTabs: AreaTab[] = [
  { id: 'calendar', label: 'Agenda', path: '/calendar' },
  { id: 'league', label: 'Classificação', path: '/league' },
  { id: 'match-day', label: 'Dia de Jogo', path: '/match-day' },
]

export const careerTabs: AreaTab[] = [
  { id: 'profile', label: 'Perfil Técnico', path: '/career' },
  { id: 'courses', label: 'Cursos', path: '/career/courses' },
  { id: 'licenses', label: 'Licenças', path: '/career/licenses' },
  { id: 'proposals', label: 'Propostas', path: '/career/proposals' },
]

const areaTabMap: Record<Exclude<NavArea, 'office' | 'inbox'>, AreaTab[]> = {
  club: clubTabs,
  market: marketTabs,
  calendar: calendarTabs,
  career: careerTabs,
}

const clubPaths = new Set(clubTabs.map((t) => t.path))
const marketPaths = new Set(marketTabs.map((t) => t.path))
const calendarPaths = new Set(calendarTabs.map((t) => t.path))
const careerPaths = new Set(careerTabs.map((t) => t.path))

export function getAreaForPath(
  pathname: string,
  search = '',
): Exclude<NavArea, 'office' | 'inbox'> | null {
  if (pathname.startsWith('/player/')) return getPlayerOriginArea(search)
  if (clubPaths.has(pathname)) return 'club'
  if (marketPaths.has(pathname)) return 'market'
  if (calendarPaths.has(pathname)) return 'calendar'
  if (careerPaths.has(pathname)) return 'career'
  return null
}

export function getTabsForArea(area: Exclude<NavArea, 'office' | 'inbox'>): AreaTab[] {
  return areaTabMap[area]
}

export function isPrimaryNavActive(item: PrimaryNavItem, pathname: string, search = ''): boolean {
  if (item.area === null) return item.path === pathname
  if (pathname.startsWith('/player/')) return item.area === getPlayerOriginArea(search)
  if (item.area === 'club') return clubPaths.has(pathname)
  if (item.area === 'market') return marketPaths.has(pathname)
  if (item.area === 'calendar') return calendarPaths.has(pathname)
  if (item.area === 'career') return careerPaths.has(pathname)
  return false
}

const titleByPath: Record<string, string> = {
  '/': 'Escritório',
  '/inbox': 'Caixa de Entrada',
  '/squad': 'Elenco',
  '/tactics': 'Tática',
  '/training': 'Treino',
  '/staff': 'Staff',
  '/medical': 'Médico',
  '/youth': 'Base',
  '/stadium': 'Estrutura',
  '/finances': 'Finanças',
  '/board': 'Diretoria',
  '/transfers': 'Mercado — Jogadores',
  '/scouting': 'Mercado — Olheiros',
  '/calendar': 'Calendário',
  '/league': 'Classificação',
  '/match-day': 'Dia de Jogo',
  '/career': 'Perfil Técnico',
  '/career/courses': 'Cursos',
  '/career/licenses': 'Licenças',
  '/career/proposals': 'Propostas',
}

export function getPageTitle(pathname: string, search = ''): string {
  if (pathname.startsWith('/player/')) {
    const from = new URLSearchParams(search).get('from')
    if (from === 'transfers') return 'Mercado — Jogador'
    if (from === 'youth') return 'Base — Jogador'
    if (from === 'scouting') return 'Olheiros — Jogador'
    return 'Perfil do Jogador'
  }
  return titleByPath[pathname] ?? 'Life Manager'
}

export function getAreaLabel(area: Exclude<NavArea, 'office' | 'inbox'>): string {
  const labels = { club: 'Clube', market: 'Mercado', calendar: 'Calendário', career: 'Carreira' }
  return labels[area]
}

/** Compatibilidade temporária */
export const navigationGroups = [{ label: 'Menu', items: primaryNavItems }]
export const allNavItems = primaryNavItems
