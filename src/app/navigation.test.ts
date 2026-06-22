import { describe, expect, it } from 'vitest'
import {
  clubLegacyRedirects,
  clubTabs,
  getAreaForPath,
  getPageTitle,
  getTabsForArea,
  isPrimaryNavActive,
  primaryNavItems,
} from './navigation'

describe('navegação — Finanças (/finances)', () => {
  it('pertence à área Clube', () => {
    expect(getAreaForPath('/finances')).toBe('club')
  })

  it('exibe tab Finanças ativa entre as tabs do Clube', () => {
    const tabs = getTabsForArea('club')
    const financesTab = tabs.find((tab) => tab.path === '/finances')

    expect(financesTab).toEqual({ id: 'finances', label: 'Finanças', path: '/finances' })
    expect(clubTabs.some((tab) => tab.id === 'finances')).toBe(true)
  })

  it('mantém item lateral Clube ativo em /finances', () => {
    const clubNav = primaryNavItems.find((item) => item.id === 'club')!
    expect(isPrimaryNavActive(clubNav, '/finances')).toBe(true)
  })

  it('define título da página', () => {
    expect(getPageTitle('/finances')).toBe('Finanças')
  })

  it('resolve área do perfil de jogador pela origem', () => {
    expect(getAreaForPath('/player/p1', '?from=transfers')).toBe('market')
    expect(getAreaForPath('/player/p1', '?from=youth')).toBe('club')
  })

  it('mapeia rotas legadas para /finances', () => {
    expect(clubLegacyRedirects['/club/finances']).toBe('/finances')
    expect(clubLegacyRedirects['/financial']).toBe('/finances')
    expect(clubLegacyRedirects['/financials']).toBe('/finances')
  })
})
