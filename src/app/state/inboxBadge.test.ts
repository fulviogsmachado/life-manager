import { describe, expect, it, beforeEach } from 'vitest'
import {
  resolveInboxNavBadgeValue,
  selectInboxBadgeCount,
  selectPendingDecisionCount,
  selectPendingDecisions,
  selectUnreadDecisionMessageCount,
  selectUnreadInboxCount,
  selectUnreadMiscMessageCount,
} from './decisionSelectors'
import { createInitialWorldState } from './gameDayInitial'
import { useGameDayStore } from './gameDayStore'
import type { GameWorldState } from './gameDay.types'

function resetStore(world?: GameWorldState) {
  useGameDayStore.setState({
    world: world ?? createInitialWorldState(),
    isAdvancing: false,
    tickCount: 0,
    lastToast: null,
  })
}

describe('selectores da Caixa de Entrada', () => {
  let world: GameWorldState

  beforeEach(() => {
    world = createInitialWorldState()
  })

  it('estado inicial: 6 decisões pendentes e 6 mensagens não lidas', () => {
    expect(selectPendingDecisionCount(world)).toBe(6)
    expect(selectUnreadDecisionMessageCount(world)).toBe(4)
    expect(selectUnreadMiscMessageCount(world)).toBe(2)
    expect(selectUnreadInboxCount(world)).toBe(6)
  })

  it('badge inicial = decisões pendentes + misc não lidas (sem duplicar decisões)', () => {
    expect(selectInboxBadgeCount(world)).toBe(8)
    expect(selectInboxBadgeCount(world)).toBe(
      selectPendingDecisionCount(world) + selectUnreadMiscMessageCount(world),
    )
  })

  it('badge oculto quando contador é zero', () => {
    expect(resolveInboxNavBadgeValue(0)).toBeUndefined()
    expect(resolveInboxNavBadgeValue(3)).toBe(3)
  })
})

describe('sincronização com DecisionQueue', () => {
  beforeEach(() => resetStore())

  it('contagem de pendentes acompanha world.decisions', () => {
    const { world } = useGameDayStore.getState()
    expect(selectPendingDecisions(world).length).toBe(selectPendingDecisionCount(world))
    expect(selectPendingDecisionCount(world)).toBe(6)
  })

  it('resolver decisão remove da fila e reduz o badge', () => {
    const before = selectInboxBadgeCount(useGameDayStore.getState().world)
    useGameDayStore.getState().resolveDecision('d1')

    const { world } = useGameDayStore.getState()
    expect(selectPendingDecisionCount(world)).toBe(5)
    expect(selectPendingDecisions(world).some((d) => d.id === 'd1')).toBe(false)
    expect(selectInboxBadgeCount(world)).toBe(before - 1)
  })

  it('resolver todas as decisões mantém apenas misc não lidas no badge', () => {
    ;['d1', 'd2', 'd3', 'd4', 'd5', 'd6'].forEach((id) => {
      useGameDayStore.getState().resolveDecision(id)
    })

    const { world } = useGameDayStore.getState()
    expect(selectPendingDecisionCount(world)).toBe(0)
    expect(selectInboxBadgeCount(world)).toBe(selectUnreadMiscMessageCount(world))
    expect(selectInboxBadgeCount(world)).toBe(2)
  })
})

describe('casos de leitura', () => {
  beforeEach(() => resetStore())

  it('marcar decisão como lida reduz mensagens não lidas, mas mantém no badge enquanto pendente', () => {
    const badgeBefore = selectInboxBadgeCount(useGameDayStore.getState().world)
    const unreadBefore = selectUnreadInboxCount(useGameDayStore.getState().world)

    useGameDayStore.getState().markDecisionRead('d1')

    const { world } = useGameDayStore.getState()
    expect(selectUnreadInboxCount(world)).toBe(unreadBefore - 1)
    expect(selectPendingDecisionCount(world)).toBe(6)
    expect(selectInboxBadgeCount(world)).toBe(badgeBefore)
  })

  it('marcar mensagem informativa como lida reduz badge e contador de não lidas', () => {
    const badgeBefore = selectInboxBadgeCount(useGameDayStore.getState().world)

    useGameDayStore.getState().markMiscMessageRead('misc-m1')

    const { world } = useGameDayStore.getState()
    expect(selectUnreadMiscMessageCount(world)).toBe(1)
    expect(selectUnreadInboxCount(world)).toBe(5)
    expect(selectInboxBadgeCount(world)).toBe(badgeBefore - 1)
  })

  it('decisão já lida no mock inicial continua contando no badge', () => {
    const world = createInitialWorldState()
    const d4 = world.decisions.find((d) => d.id === 'd4')

    expect(d4?.unread).toBe(false)
    expect(selectUnreadDecisionMessageCount(world)).toBe(4)
    expect(selectPendingDecisionCount(world)).toBe(6)
    expect(selectInboxBadgeCount(world)).toBe(8)
  })
})

describe('casos de resolução', () => {
  beforeEach(() => resetStore())

  it('resolver remove mensagem derivada da lista agregada', () => {
    useGameDayStore.getState().resolveDecision('d2')

    const { world } = useGameDayStore.getState()
    expect(world.decisions.some((d) => d.id === 'd2')).toBe(false)
    expect(selectUnreadInboxCount(world)).toBe(5)
  })

  it('resolver última pendência com inbox zerada oculta badge', () => {
    useGameDayStore.getState().markMiscMessageRead('misc-m1')
    useGameDayStore.getState().markMiscMessageRead('misc-m5')
    ;['d1', 'd2', 'd3', 'd4', 'd5', 'd6'].forEach((id) => {
      useGameDayStore.getState().resolveDecision(id)
    })

    const { world } = useGameDayStore.getState()
    expect(selectInboxBadgeCount(world)).toBe(0)
    expect(resolveInboxNavBadgeValue(selectInboxBadgeCount(world))).toBeUndefined()
  })
})

describe('arquivamento', () => {
  it('não há fluxo de arquivamento — mensagens informativas permanecem após leitura', () => {
    resetStore()
    useGameDayStore.getState().markMiscMessageRead('misc-m1')

    const { world } = useGameDayStore.getState()
    expect(world.inboxMessages.some((m) => m.id === 'misc-m1')).toBe(true)
    expect(world.inboxMessages.find((m) => m.id === 'misc-m1')?.unread).toBe(false)
  })
})

describe('regras da sidebar (sem badge estático)', () => {
  it('não usa fallback numérico de navigation.ts', () => {
    resetStore()
    useGameDayStore.getState().markMiscMessageRead('misc-m1')
    useGameDayStore.getState().markMiscMessageRead('misc-m5')
    ;['d1', 'd2', 'd3', 'd4', 'd5', 'd6'].forEach((id) => {
      useGameDayStore.getState().resolveDecision(id)
    })

    const badge = resolveInboxNavBadgeValue(selectInboxBadgeCount(useGameDayStore.getState().world))
    expect(badge).toBeUndefined()
  })
})
