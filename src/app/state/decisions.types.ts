import type { DecisionItem } from '../components/DecisionQueue'
import type { InboxCategory, InboxMessage } from './gameDay.types'

/** Decisão pendente com metadados da mensagem correspondente na Caixa de Entrada. */
export interface GameDecision extends DecisionItem {
  inboxFrom: string
  inboxCategory: InboxCategory
  messageDate: string
  unread: boolean
}

export function decisionToInboxMessage(decision: GameDecision): InboxMessage {
  return {
    id: `msg-${decision.id}`,
    decisionId: decision.id,
    from: decision.inboxFrom,
    subject: decision.title,
    preview: decision.context,
    date: decision.messageDate,
    unread: decision.unread,
    category: decision.inboxCategory,
  }
}
