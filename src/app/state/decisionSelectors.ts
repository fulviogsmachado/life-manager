import { sortDecisionsByPriority } from '../components/DecisionQueue/types'
import { decisionToInboxMessage } from './decisions.types'
import type { GameWorldState } from './gameDay.types'

export function selectPendingDecisions(world: GameWorldState) {
  return sortDecisionsByPriority(world.decisions)
}

export function selectPendingDecisionCount(world: GameWorldState): number {
  return world.decisions.length
}

/** Mensagens informativas não lidas (sem vínculo com decisão). */
export function selectUnreadMiscMessageCount(world: GameWorldState): number {
  return world.inboxMessages.filter((m) => m.unread && !m.decisionId).length
}

/** Mensagens derivadas de decisões marcadas como não lidas. */
export function selectUnreadDecisionMessageCount(world: GameWorldState): number {
  return world.decisions.filter((d) => d.unread).length
}

/** Total de mensagens não lidas (decisões + informativas). */
export function selectUnreadInboxCount(world: GameWorldState): number {
  return selectUnreadDecisionMessageCount(world) + selectUnreadMiscMessageCount(world)
}

/**
 * Contador do badge da sidebar — itens que exigem atenção:
 * todas as decisões pendentes (DecisionQueue) + mensagens informativas não lidas.
 * Decisões não são contadas duas vezes (mensagem derivada ⊂ decisão pendente).
 */
export function selectInboxBadgeCount(world: GameWorldState): number {
  return selectPendingDecisionCount(world) + selectUnreadMiscMessageCount(world)
}

/** Valor exibido no badge da nav; omitido quando zero. */
export function resolveInboxNavBadgeValue(badgeCount: number): number | undefined {
  return badgeCount > 0 ? badgeCount : undefined
}

/** Mensagens derivadas das decisões + informativas sem decisão vinculada. */
export function selectAllInboxMessages(world: GameWorldState) {
  const decisionMessages = world.decisions.map(decisionToInboxMessage)
  return [...decisionMessages, ...world.inboxMessages]
}

export function selectDecisionById(world: GameWorldState, id: string) {
  return world.decisions.find((d) => d.id === id)
}
