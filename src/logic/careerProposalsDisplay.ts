import { salaryForClub } from '../data/contracts'
import { createDefaultAcademyState } from './defaultAcademy'
import { createDefaultClubInfrastructure } from './defaultInfrastructure'
import { getAllClubs, getPlayersByClubId, SAMPLE_LEAGUE } from '../data/sampleData'
import { generateOffers } from './offers'
import { formatMoney } from './progression'
import type { CareerEvent, Club, Coach } from '../types'
import type {
  CareerProposalsOverview,
  JobOfferDetail,
  JobOfferListItem,
  JobOfferTier,
} from '../types/careerProposals.types'
import type { CareerStatus } from './careerFlow'

const OFFER_EXPIRY_DAYS = 14
const MAX_VISIBLE_OFFERS = 3

const COUNTRY_LABELS: Record<string, string> = {
  BR: 'Brasil',
  IT: 'Itália',
  DE: 'Alemanha',
  ES: 'Espanha',
  EN: 'Inglaterra',
}

const CLUB_ACCENTS = [
  'bg-red-600/20 text-red-300 border-red-500/30',
  'bg-sky-600/20 text-sky-300 border-sky-500/30',
  'bg-amber-600/20 text-amber-300 border-amber-500/30',
  'bg-emerald-600/20 text-emerald-300 border-emerald-500/30',
]

function getCountryLabel(countryCode: string): string {
  return COUNTRY_LABELS[countryCode] ?? countryCode
}

function getClubInitials(name: string): string {
  const parts = name.split(/\s+/).filter(Boolean)
  if (parts.length >= 2) {
    return `${parts[0]![0] ?? ''}${parts[1]![0] ?? ''}`.toUpperCase()
  }
  return name.slice(0, 2).toUpperCase()
}

function getAccentClass(index: number): string {
  return CLUB_ACCENTS[index % CLUB_ACCENTS.length]!
}

function contractYearsForClub(club: Club): number {
  if (club.size === 'big') return 3
  if (club.size === 'medium') return 2
  return 1
}

function findOfferEventDay(events: CareerEvent[], clubName: string): number | null {
  const event = events.find(
    (entry) => entry.type === 'offer' && entry.description.includes(clubName),
  )
  return event?.day ?? null
}

function buildExpiresLabel(
  club: Club,
  currentDay: number,
  events: CareerEvent[],
  isPrimaryOffer: boolean,
): string | null {
  if (!isPrimaryOffer) return null

  const offerDay = findOfferEventDay(events, club.name) ?? currentDay
  const daysRemaining = Math.max(0, offerDay + OFFER_EXPIRY_DAYS - currentDay)

  if (daysRemaining === 0) return 'Expira hoje'
  if (daysRemaining === 1) return 'Expira em 1d'
  return `Expira em ${daysRemaining}d`
}

function getOfferTier(club: Club): JobOfferTier {
  if (club.size === 'big' && club.reputation >= 65) return 'elite'
  if (club.size === 'small') return 'development'
  return 'standard'
}

function tierLabel(tier: JobOfferTier): string | null {
  if (tier === 'elite') return 'Oferta elite'
  if (tier === 'development') return 'Projeto'
  return null
}

function buildObjectives(club: Club) {
  if (club.size === 'big') {
    return [
      {
        id: 'league',
        title: 'Conquistar o título',
        description: 'Objetivo obrigatório para a temporada atual',
        icon: 'trophy' as const,
      },
      {
        id: 'youth',
        title: 'Desenvolver jovens',
        description: 'Promover ao menos 3 jogadores ao time principal',
        icon: 'school' as const,
      },
      {
        id: 'wages',
        title: 'Manter estabilidade',
        description: 'Manter folha salarial abaixo do teto acordado',
        icon: 'wallet' as const,
      },
    ]
  }

  if (club.size === 'medium') {
    return [
      {
        id: 'top4',
        title: 'Garantir G4',
        description: 'Terminar entre os quatro primeiros da liga',
        icon: 'trophy' as const,
      },
      {
        id: 'youth',
        title: 'Integrar base',
        description: 'Dar minutos a pelo menos 2 promessas da base',
        icon: 'school' as const,
      },
      {
        id: 'wages',
        title: 'Equilibrar finanças',
        description: 'Evitar déficit acima do limite da diretoria',
        icon: 'wallet' as const,
      },
    ]
  }

  return [
    {
      id: 'survival',
      title: 'Evitar rebaixamento',
      description: 'Manter o clube na divisão principal',
      icon: 'trophy' as const,
    },
    {
      id: 'youth',
      title: 'Revelar talentos',
      description: 'Elevar pelo menos 1 jovem ao elenco profissional',
      icon: 'school' as const,
    },
    {
      id: 'wages',
      title: 'Controlar custos',
      description: 'Respeitar o orçamento mensal aprovado',
      icon: 'wallet' as const,
    },
  ]
}

function buildOfferDetail(
  club: Club,
  index: number,
  currentDay: number,
  pendingOffer: Club | null,
): JobOfferDetail {
  const academy = createDefaultAcademyState(club, currentDay)
  const infrastructure = createDefaultClubInfrastructure(club, academy)
  const squad = getPlayersByClubId(club.id)
  const monthlySalary = salaryForClub(club)
  const tier = getOfferTier(club)
  const isPrimaryOffer = pendingOffer?.id === club.id
  const transferTargets = squad.slice(0, 3).map((player) => ({
    id: player.id,
    name: player.name,
    initials: getClubInitials(player.name),
  }))

  const trainingLevel = infrastructure.trainingCenter.level
  const youthLevel = Math.min(5, Math.max(1, Math.round(academy.level)))

  return {
    clubId: club.id,
    clubName: club.name.toUpperCase(),
    tier,
    tierLabel: tierLabel(tier),
    venueLabel: infrastructure.stadium.name,
    locationLabel: `${SAMPLE_LEAGUE.name} · ${getCountryLabel(SAMPLE_LEAGUE.country)}`,
    stadiumCapacityLabel: `${infrastructure.stadium.capacity.toLocaleString('pt-BR')} lugares`,
    facilitiesLabel: infrastructure.trainingCenter.medicalLabel,
    salaryShortLabel: `${formatProposalSalaryCompact(monthlySalary)}/mês`,
    salaryMonthly: monthlySalary,
    objectives: buildObjectives(club),
    assessment: [
      {
        id: 'training',
        label: 'Nível de treino',
        levelLabel: `Nível ${trainingLevel}/5`,
        percent: Math.round((trainingLevel / 5) * 100),
      },
      {
        id: 'youth',
        label: 'Base juvenil',
        levelLabel: `Nível ${youthLevel}/5`,
        percent: Math.round((youthLevel / 5) * 100),
      },
    ],
    transferTargets,
    extraTransferCount: Math.max(0, squad.length - transferTargets.length),
    initials: getClubInitials(club.name),
    accentClass: getAccentClass(index),
    isPrimaryOffer,
    canReject: isPrimaryOffer,
    canNegotiate: false,
  }
}

function buildOfferListItem(
  club: Club,
  index: number,
  selectedClubId: string | null,
  currentDay: number,
  events: CareerEvent[],
  pendingOffer: Club | null,
): JobOfferListItem {
  const isPrimaryOffer = pendingOffer?.id === club.id

  return {
    clubId: club.id,
    clubName: club.name,
    leagueLabel: SAMPLE_LEAGUE.name,
    countryLabel: getCountryLabel(SAMPLE_LEAGUE.country),
    salaryLabel: `${formatMoney(salaryForClub(club))}/mês`,
    budgetLabel: formatMoney(club.budget),
    contractYearsLabel: `${contractYearsForClub(club)} ${contractYearsForClub(club) === 1 ? 'ano' : 'anos'}`,
    expiresLabel: buildExpiresLabel(club, currentDay, events, isPrimaryOffer),
    isSelected: club.id === selectedClubId,
    isPrimaryOffer,
    initials: getClubInitials(club.name),
    accentClass: getAccentClass(index),
  }
}

function resolveVisibleOffers(coach: Coach, pendingOffer: Club | null): Club[] {
  const compatible = generateOffers(coach, getAllClubs())

  if (pendingOffer && !compatible.some((club) => club.id === pendingOffer.id)) {
    return [pendingOffer, ...compatible].slice(0, MAX_VISIBLE_OFFERS)
  }

  const sorted = [...compatible].sort((a, b) => {
    if (pendingOffer?.id === a.id) return -1
    if (pendingOffer?.id === b.id) return 1
    return b.reputation - a.reputation
  })

  return sorted.slice(0, MAX_VISIBLE_OFFERS)
}

export interface DeriveCareerProposalsInput {
  coach: Coach
  careerStatus: CareerStatus
  currentClubName: string | null
  pendingOffer: Club | null
  currentDay: number
  events: CareerEvent[]
  selectedClubId: string | null
}

export function deriveCareerProposalsOverview(
  input: DeriveCareerProposalsInput,
): CareerProposalsOverview {
  const { coach, careerStatus, currentClubName, pendingOffer, currentDay, events, selectedClubId } =
    input

  if (careerStatus === 'employed') {
    return {
      isEmployed: true,
      currentClubName,
      offers: [],
      selectedOffer: null,
      totalOffers: 0,
      showSideJobs: false,
    }
  }

  const visibleClubs = resolveVisibleOffers(coach, pendingOffer)
  const resolvedSelectedId =
    selectedClubId && visibleClubs.some((club) => club.id === selectedClubId)
      ? selectedClubId
      : (pendingOffer?.id ?? visibleClubs[0]?.id ?? null)

  const offers = visibleClubs.map((club, index) =>
    buildOfferListItem(club, index, resolvedSelectedId, currentDay, events, pendingOffer),
  )

  const selectedClub = visibleClubs.find((club) => club.id === resolvedSelectedId) ?? null
  const selectedIndex = selectedClub ? visibleClubs.indexOf(selectedClub) : -1

  return {
    isEmployed: false,
    currentClubName,
    offers,
    selectedOffer:
      selectedClub && selectedIndex >= 0
        ? buildOfferDetail(selectedClub, selectedIndex, currentDay, pendingOffer)
        : null,
    totalOffers: offers.length,
    showSideJobs: true,
  }
}

export function formatProposalSalary(value: number): string {
  return formatMoney(value)
}

export function formatProposalSalaryCompact(value: number): string {
  if (value >= 1_000_000) {
    return `€${(value / 1_000_000).toFixed(1).replace('.0', '')}M`
  }
  if (value >= 1_000) {
    return `€${Math.round(value / 1_000)}K`
  }
  return formatMoney(value)
}
