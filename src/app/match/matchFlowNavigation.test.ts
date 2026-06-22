import { describe, expect, it } from 'vitest'
import {
  canNavigateToMatchStep,
  getLockedStepMessage,
  getMatchFlowResumeAction,
  getMatchStepNavStates,
} from './matchFlowNavigation'

describe('getMatchStepNavStates', () => {
  it('libera etapas concluídas e bloqueia futuras inválidas na preparação', () => {
    const steps = getMatchStepNavStates('pre', false, 'pre')

    expect(steps.find((s) => s.stage === 'pre')?.access).toBe('active')
    expect(steps.find((s) => s.stage === 'live')?.access).toBe('locked')
    expect(steps.find((s) => s.stage === 'post')?.access).toBe('locked')
  })

  it('permite voltar à preparação durante o ao vivo', () => {
    const steps = getMatchStepNavStates('live', false, 'live')

    expect(steps.find((s) => s.stage === 'pre')?.access).toBe('completed')
    expect(steps.find((s) => s.stage === 'live')?.access).toBe('active')
    expect(steps.find((s) => s.stage === 'post')?.access).toBe('locked')
    expect(canNavigateToMatchStep('pre', 'live', false)).toBe(true)
    expect(canNavigateToMatchStep('post', 'live', false)).toBe(false)
  })

  it('bloqueia ao vivo após encerrar a partida', () => {
    const steps = getMatchStepNavStates('post', true, 'post')

    expect(steps.find((s) => s.stage === 'live')?.access).toBe('blocked')
    expect(steps.find((s) => s.stage === 'post')?.access).toBe('active')
    expect(canNavigateToMatchStep('live', 'post', true)).toBe(false)
  })
})

describe('getLockedStepMessage', () => {
  it('explica bloqueio de etapas futuras', () => {
    expect(getLockedStepMessage('live', 'pre')).toContain('Inicie a partida')
    expect(getLockedStepMessage('post', 'live')).toContain('Encerre a partida')
    expect(getLockedStepMessage('live', 'post')).toContain('encerrada')
  })
})

describe('getMatchFlowResumeAction', () => {
  it('retoma na etapa correta conforme progresso salvo', () => {
    expect(getMatchFlowResumeAction('idle', false).label).toBe('Preparar partida')
    expect(getMatchFlowResumeAction('pre', false).path).toBe('/match/pre')
    expect(getMatchFlowResumeAction('live', false).path).toBe('/match/live')
    expect(getMatchFlowResumeAction('post', true).path).toBe('/match/post')
  })
})
