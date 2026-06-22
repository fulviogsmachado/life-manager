import { buildTransferMarketListings } from '../data/marketListings'
import { POSITION_LABELS } from '../data/positionLabels'
import { formatMoney } from './progression'
import { getPositionAbbreviation } from './squadDisplay'
import type {
  MarketAgeFilter,
  MarketFilters,
  MarketTab,
  MarketValueFilter,
  ScoutTip,
  ScoutTipTone,
  TransferListing,
} from '../types/market.types'
import type { Position } from '../types'

export const MARKET_TABS: { id: MarketTab; label: string }[] = [
  { id: 'jogadores', label: 'Jogadores' },
  { id: 'comissao', label: 'Comissão técnica' },
  { id: 'olheiros', label: 'Olheiros' },
  { id: 'status', label: 'Status' },
]

export const MARKET_PAGE_SIZE = 4

export const MARKET_POSITION_OPTIONS: { id: MarketFilters['position']; label: string }[] = [
  { id: 'all', label: 'Todas as posições' },
  ...Object.entries(POSITION_LABELS).map(([id, label]) => ({
    id: id as Position,
    label,
  })),
]

export const MARKET_AGE_OPTIONS: { id: MarketAgeFilter; label: string }[] = [
  { id: 'all', label: 'Todas as idades' },
  { id: 'u21', label: 'Até 21 anos' },
  { id: '21-25', label: '21–25 anos' },
  { id: '26-30', label: '26–30 anos' },
  { id: '31+', label: '31+ anos' },
]

export const MARKET_VALUE_OPTIONS: { id: MarketValueFilter; label: string }[] = [
  { id: 'all', label: 'Qualquer valor' },
  { id: '5m', label: 'Até R$ 5M' },
  { id: '20m', label: 'Até R$ 20M' },
  { id: '50m', label: 'Até R$ 50M' },
  { id: '100m', label: 'Até R$ 100M' },
]

const SCOUT_TIPS: ScoutTip[] = [
  {
    id: 'tip_lukeba',
    tone: 'opportunity',
    title: 'Oportunidade',
    message:
      'Castello Lukeba, zagueiro promissor do Lyon, está disponível por um valor abaixo do potencial estimado.',
  },
  {
    id: 'tip_diaz',
    tone: 'urgent',
    title: 'Urgente',
    message:
      'O Liverpool sinalizou abertura para ouvir propostas por Luis Díaz antes do fechamento da janela.',
  },
  {
    id: 'tip_fullback',
    tone: 'suggested',
    title: 'Sugerido',
    message:
      'A comissão técnica recomenda contratar um lateral-direito reserva para cobrir lesões na temporada.',
  },
  {
    id: 'tip_endrick',
    tone: 'talent',
    title: 'Talento',
    message:
      'Endrick continua atraindo olhares globais. Agir cedo pode evitar uma guerra de lances na próxima janela.',
  },
]

const SCOUT_TIP_TONE_CLASSES: Record<ScoutTipTone, string> = {
  opportunity: 'border-[var(--color-brand)]/30 bg-[var(--color-brand)]/5',
  urgent: 'border-[var(--color-bad)]/30 bg-[var(--color-bad)]/5',
  suggested: 'border-[var(--color-edge)] bg-[var(--color-panel)]/80',
  talent: 'border-[var(--color-warn)]/30 bg-[var(--color-warn)]/5',
}

const SCOUT_TIP_TITLE_CLASSES: Record<ScoutTipTone, string> = {
  opportunity: 'text-[var(--color-brand)]',
  urgent: 'text-[var(--color-bad)]',
  suggested: 'text-[var(--color-muted)]',
  talent: 'text-[var(--color-warn)]',
}

export function getScoutTipToneClasses(tone: ScoutTipTone): string {
  return SCOUT_TIP_TONE_CLASSES[tone]
}

export function getScoutTipTitleClasses(tone: ScoutTipTone): string {
  return SCOUT_TIP_TITLE_CLASSES[tone]
}

export function getScoutTips(): ScoutTip[] {
  return SCOUT_TIPS
}

export function getTransferWindowDaysRemaining(currentDay: number): number {
  const remainder = currentDay % 45
  return remainder === 0 ? 45 : 45 - remainder
}

export function isTransferWindowOpen(currentDay: number): boolean {
  return getTransferWindowDaysRemaining(currentDay) > 0
}

function matchesAgeFilter(age: number, filter: MarketAgeFilter): boolean {
  if (filter === 'all') return true
  if (filter === 'u21') return age <= 21
  if (filter === '21-25') return age >= 21 && age <= 25
  if (filter === '26-30') return age >= 26 && age <= 30
  return age >= 31
}

function getMaxValueLimit(filter: MarketValueFilter): number | null {
  if (filter === 'all') return null
  if (filter === '5m') return 5_000_000
  if (filter === '20m') return 20_000_000
  if (filter === '50m') return 50_000_000
  return 100_000_000
}

export function filterTransferListings(
  listings: TransferListing[],
  filters: MarketFilters,
): TransferListing[] {
  const normalizedQuery = filters.query.trim().toLowerCase()
  const maxValue = getMaxValueLimit(filters.maxValue)

  return listings.filter((listing) => {
    if (normalizedQuery) {
      const haystack = `${listing.name} ${listing.clubName}`.toLowerCase()
      if (!haystack.includes(normalizedQuery)) return false
    }

    if (filters.position !== 'all' && listing.position !== filters.position) {
      return false
    }

    if (!matchesAgeFilter(listing.age, filters.age)) {
      return false
    }

    if (maxValue !== null && listing.marketValue > maxValue) {
      return false
    }

    return true
  })
}

export function paginateListings<T>(items: T[], page: number, pageSize: number): T[] {
  const start = (page - 1) * pageSize
  return items.slice(start, start + pageSize)
}

export function getTotalPages(itemCount: number, pageSize: number): number {
  return Math.max(1, Math.ceil(itemCount / pageSize))
}

export function getMarketListings(excludeClubId: string | null): TransferListing[] {
  return buildTransferMarketListings(excludeClubId)
}

export function formatListingValue(value: number): string {
  if (value >= 1_000_000) {
    const millions = value / 1_000_000
    return `R$ ${millions.toFixed(1).replace('.', ',')}M`
  }
  return formatMoney(value)
}

export function formatListingPosition(position: Position): string {
  return getPositionAbbreviation(position)
}

export function getMarketTabEmptyMessage(tab: MarketTab): string {
  if (tab === 'comissao') {
    return 'Contratações de comissão técnica estarão disponíveis nesta janela em breve.'
  }
  if (tab === 'olheiros') {
    return 'Expansão da rede de olheiros e relatórios avançados chegam na próxima atualização.'
  }
  return 'Acompanhe aqui o status da janela, pendências e histórico de negociações.'
}

export function formatTransferWindowLabel(daysRemaining: number): string {
  return `${daysRemaining} ${daysRemaining === 1 ? 'DIA RESTANTE' : 'DIAS RESTANTES'}`
}
