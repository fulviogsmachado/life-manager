import { describe, expect, it } from 'vitest'
import { decisionToInboxMessage } from '../state/decisions.types'
import { createInitialWorldState } from '../state/gameDayInitial'
import { selectAllInboxMessages } from '../state/decisionSelectors'
import {
  filterDecisionsByInboxCategory,
  filterInboxMessages,
  inboxFilterTabs,
} from './inboxFilters'

describe('filtros da Caixa de Entrada', () => {
  const world = createInitialWorldState()
  const messages = selectAllInboxMessages(world)

  it('inclui aba Médico nas categorias disponíveis', () => {
    expect(inboxFilterTabs.some((tab) => tab.value === 'medical' && tab.label === 'Médico')).toBe(true)
  })

  it('filtra mensagens de lesão, recuperação e condicionamento', () => {
    const medical = filterInboxMessages(messages, 'medical')

    expect(medical.length).toBeGreaterThan(0)
    expect(medical.every((message) => message.category === 'medical')).toBe(true)
    expect(
      medical.some(
        (message) =>
          message.subject.toLowerCase().includes('lesão') ||
          message.preview.toLowerCase().includes('lesão'),
      ),
    ).toBe(true)
    expect(medical.some((message) => message.preview.toLowerCase().includes('recuperação'))).toBe(true)
    expect(
      medical.some(
        (message) =>
          message.subject.toLowerCase().includes('condicionamento') ||
          message.preview.toLowerCase().includes('condicionamento'),
      ),
    ).toBe(true)
  })

  it('mantém filtro "Todas" sem restringir categoria', () => {
    expect(filterInboxMessages(messages, 'all').length).toBe(messages.length)
  })

  it('integra DecisionQueue por inboxCategory', () => {
    const medicalDecisions = filterDecisionsByInboxCategory(world.decisions, 'medical')

    expect(medicalDecisions).toHaveLength(1)
    expect(medicalDecisions[0]?.title).toContain('Lesão')

    const derived = decisionToInboxMessage(medicalDecisions[0]!)
    expect(filterInboxMessages([derived], 'medical')).toHaveLength(1)
    expect(filterInboxMessages([derived], 'board')).toHaveLength(0)
  })
})
