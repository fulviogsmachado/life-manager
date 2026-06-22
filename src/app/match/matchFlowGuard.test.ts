import { describe, expect, it } from 'vitest'
import { parseMatchRoute, validateMatchRoute } from './matchFlowGuard'

describe('parseMatchRoute', () => {
  it('aceita apenas paths exatos das etapas', () => {
    expect(parseMatchRoute('/match/pre')).toBe('pre')
    expect(parseMatchRoute('/match/live')).toBe('live')
    expect(parseMatchRoute('/match/post')).toBe('post')
  })

  it('rejeita segmentos extras', () => {
    expect(parseMatchRoute('/match/live/extra')).toBe('invalid')
    expect(parseMatchRoute('/match/pre/1')).toBe('invalid')
  })

  it('identifica raiz /match', () => {
    expect(parseMatchRoute('/match')).toBe('root')
  })
})

describe('validateMatchRoute', () => {
  it('bloqueia /match/live sem partida ativa', () => {
    const result = validateMatchRoute('/match/live', 'idle', false)

    expect(result.allowed).toBe(false)
    expect(result.redirectTo).toBe('/match/pre')
    expect(result.message).toContain('Não há partida ao vivo')
  })

  it('bloqueia /match/live quando ainda está em preparação', () => {
    const result = validateMatchRoute('/match/live', 'pre', false)

    expect(result.allowed).toBe(false)
    expect(result.redirectTo).toBe('/match/pre')
    expect(result.message).toContain('Inicie a partida')
  })

  it('permite /match/live com sessão ao vivo', () => {
    expect(validateMatchRoute('/match/live', 'live', false).allowed).toBe(true)
  })

  it('bloqueia /match/post sem resultado disponível', () => {
    const fromIdle = validateMatchRoute('/match/post', 'idle', false)
    const fromPre = validateMatchRoute('/match/post', 'pre', false)
    const fromLive = validateMatchRoute('/match/post', 'live', false)

    expect(fromIdle.allowed).toBe(false)
    expect(fromPre.redirectTo).toBe('/match/pre')
    expect(fromLive.redirectTo).toBe('/match/live')
    expect(fromLive.message).toContain('Encerre a partida ao vivo')
  })

  it('permite /match/post após encerrar partida', () => {
    expect(validateMatchRoute('/match/post', 'post', true).allowed).toBe(true)
  })

  it('redireciona pós-jogo se tentar voltar ao vivo após encerrar', () => {
    const result = validateMatchRoute('/match/live', 'post', true)

    expect(result.allowed).toBe(false)
    expect(result.redirectTo).toBe('/match/post')
  })

  it('trata URL inválida em /match/*', () => {
    const result = validateMatchRoute('/match/xyz', 'idle', false)

    expect(result.allowed).toBe(false)
    expect(result.redirectTo).toBe('/match/pre')
    expect(result.message).toContain('inválido')
  })
})
