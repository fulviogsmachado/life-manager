import { CLUB_SIZE_LABELS, salaryForClub } from '../data/contracts'
import { getLicenseLabel } from './offers'
import { formatMoney } from './progression'
import { formatGameDateHeader, dayToDate, gameYearToCalendarYear } from './time'
import type { CareerEvent, CareerEventType, Club } from '../types'

export type InboxTab = 'diretoria' | 'imprensa' | 'jogadores' | 'cursos' | 'propostas' | 'mercado'

export const INBOX_TABS: { id: InboxTab; label: string }[] = [
  { id: 'diretoria', label: 'Diretoria' },
  { id: 'imprensa', label: 'Imprensa' },
  { id: 'jogadores', label: 'Jogadores' },
  { id: 'cursos', label: 'Cursos' },
  { id: 'propostas', label: 'Propostas' },
  { id: 'mercado', label: 'Mercado' },
]

const TAB_BY_EVENT_TYPE: Record<CareerEventType, InboxTab> = {
  hired: 'diretoria',
  fired: 'diretoria',
  board_meeting: 'diretoria',
  match: 'imprensa',
  course_completed: 'cursos',
  offer: 'propostas',
  side_job: 'mercado',
}

const EVENT_TITLES: Record<CareerEventType, string> = {
  hired: 'Contratação confirmada',
  fired: 'Comunicado de demissão',
  board_meeting: 'Reunião com a diretoria',
  match: 'Resultado da partida',
  course_completed: 'Certificado de formação',
  offer: 'Proposta de emprego',
  side_job: 'Oportunidade de trabalho',
}

export function getInboxTabForEvent(type: CareerEventType): InboxTab {
  return TAB_BY_EVENT_TYPE[type]
}

export function filterEventsByTab(events: CareerEvent[], tab: InboxTab): CareerEvent[] {
  return events.filter((event) => getInboxTabForEvent(event.type) === tab)
}

export function countUnreadInTab(
  events: CareerEvent[],
  tab: InboxTab,
  readEventIds: string[],
): number {
  return filterEventsByTab(events, tab).filter((event) => !readEventIds.includes(event.id)).length
}

export function getInboxEventTitle(event: CareerEvent): string {
  if (event.type === 'offer') return 'Proposta de emprego'
  if (event.type === 'match' && event.description.includes('Partida:')) {
    return 'Resultado recente'
  }
  return EVENT_TITLES[event.type]
}

export function getInboxEventSender(
  event: CareerEvent,
  pendingOffer: Club | null,
  currentClub: Club | null,
): string {
  if (event.type === 'offer' && pendingOffer) return pendingOffer.name.toUpperCase()
  if (event.type === 'match') return 'Imprensa esportiva'
  if (event.type === 'course_completed') return 'Centro de formação'
  if (event.type === 'side_job') return 'Mercado paralelo'
  if (event.type === 'board_meeting') return currentClub?.name.toUpperCase() ?? 'Diretoria'
  if (event.type === 'hired' || event.type === 'fired') {
    const match = event.description.match(/(?:pelo|do)\s+(.+)$/i)
    return match?.[1]?.toUpperCase() ?? 'Clube'
  }
  return 'Life Manager'
}

export function getInboxEventReference(event: CareerEvent): string {
  const { year, month, day } = dayToDate(event.day)
  const calendarYear = gameYearToCalendarYear(year)
  const prefix = event.type.slice(0, 2).toUpperCase()
  return `#${prefix}-${calendarYear}-${String(month).padStart(2, '0')}${String(day).padStart(2, '0')}`
}

export function getInboxEventTimestamp(event: CareerEvent, currentDay: number): string {
  if (event.day === currentDay) {
    return `Hoje · ${formatGameDateHeader(event.day)}`
  }
  if (event.day === currentDay - 1) {
    return `Ontem · ${formatGameDateHeader(event.day)}`
  }
  return formatGameDateHeader(event.day)
}

export interface InboxHighlight {
  label: string
  value: string
}

export function getInboxEventHighlight(
  event: CareerEvent,
  pendingOffer: Club | null,
): InboxHighlight | null {
  if (event.type === 'offer' && pendingOffer) {
    return {
      label: 'Salário mensal proposto',
      value: formatMoney(salaryForClub(pendingOffer)),
    }
  }

  if (event.type === 'side_job') {
    const payMatch = event.description.match(/R\$\s?[\d.,]+/)
    if (payMatch) {
      return {
        label: 'Remuneração do bico',
        value: payMatch[0],
      }
    }
  }

  if (event.type === 'match') {
    const scoreMatch = event.description.match(/(\d+\s*x\s*\d+)/)
    if (scoreMatch) {
      return {
        label: 'Placar final',
        value: scoreMatch[1].replace(/\s/g, ' '),
      }
    }
  }

  return null
}

export function getInboxEventBody(event: CareerEvent, pendingOffer: Club | null): string {
  if (event.type === 'offer' && pendingOffer) {
    const salary = formatMoney(salaryForClub(pendingOffer))
    const license = getLicenseLabel(pendingOffer.requiredLicenseId)
    const size = CLUB_SIZE_LABELS[pendingOffer.size]

    return `Prezado Técnico,

O ${pendingOffer.name} manifesta formalmente o interesse em contar com seus serviços para o comando técnico da equipe principal.

A proposta contempla salário mensal de ${salary}, clube de porte ${size.toLowerCase()}, e exige ${license}.

${event.description}

Aguardamos sua resposta.`
  }

  if (event.type === 'match') {
    return `${event.description}

O departamento de comunicação registrou o resultado oficial e publicou o boletim da partida na imprensa local.`
  }

  if (event.type === 'fired') {
    return `${event.description}

A diretoria agradece o período de trabalho e deseja sucesso na continuidade da carreira.`
  }

  if (event.type === 'hired') {
    return `${event.description}

Bem-vindo ao clube. Revise elenco, escalação e próximos compromissos no painel principal.`
  }

  return event.description
}

export function getInboxListPreview(event: CareerEvent): string {
  return event.description.length > 72 ? `${event.description.slice(0, 72)}…` : event.description
}

export function getDefaultInboxTab(events: CareerEvent[], readEventIds: string[]): InboxTab {
  for (const tab of INBOX_TABS) {
    const tabEvents = filterEventsByTab(events, tab.id)
    if (tabEvents.some((event) => !readEventIds.includes(event.id))) {
      return tab.id
    }
  }

  for (const tab of INBOX_TABS) {
    if (filterEventsByTab(events, tab.id).length > 0) {
      return tab.id
    }
  }

  return 'propostas'
}

export function getInboxTabEmptyMessage(tab: InboxTab): string {
  const messages: Record<InboxTab, string> = {
    diretoria: 'Nenhum comunicado da diretoria.',
    imprensa: 'Nenhuma notícia na imprensa.',
    jogadores: 'Nenhuma mensagem do elenco.',
    cursos: 'Nenhum certificado ou curso.',
    propostas: 'Nenhuma proposta de emprego.',
    mercado: 'Nenhuma oportunidade no mercado.',
  }
  return messages[tab]
}
