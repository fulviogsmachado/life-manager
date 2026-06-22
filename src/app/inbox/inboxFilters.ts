import type { GameDecision } from '../state/decisions.types'
import type { InboxCategory, InboxMessage } from '../state/gameDay.types'

export const inboxCategoryLabels: Record<InboxCategory, string> = {
  board: 'Diretoria',
  scouting: 'Scouting',
  medical: 'Médico',
  match: 'Partida',
  transfer: 'Transferência',
}

export type InboxFilterTab = 'all' | InboxCategory

export const inboxFilterTabs: { value: InboxFilterTab; label: string }[] = [
  { value: 'all', label: 'Todas' },
  { value: 'board', label: 'Diretoria' },
  { value: 'match', label: 'Partida' },
  { value: 'transfer', label: 'Transferências' },
  { value: 'scouting', label: 'Scouting' },
  { value: 'medical', label: 'Médico' },
]

/** Filtra mensagens da Caixa de Entrada por categoria (decisões derivadas + informativas). */
export function filterInboxMessages(messages: InboxMessage[], filter: InboxFilterTab): InboxMessage[] {
  if (filter === 'all') return messages
  return messages.filter((message) => message.category === filter)
}

/** Filtra decisões pendentes pela categoria exibida na Caixa de Entrada. */
export function filterDecisionsByInboxCategory(
  decisions: GameDecision[],
  category: InboxCategory,
): GameDecision[] {
  return decisions.filter((decision) => decision.inboxCategory === category)
}
