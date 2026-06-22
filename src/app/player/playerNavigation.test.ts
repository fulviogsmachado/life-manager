import { describe, expect, it } from 'vitest'
import {
  buildListPath,
  buildPlayerProfilePath,
  getPlayerOriginArea,
  paginateItems,
  resolvePlayerNavigation,
} from './playerNavigation'

describe('playerNavigation', () => {
  it('monta breadcrumbs Clube > Elenco > Jogador', () => {
    const params = new URLSearchParams('from=squad&q=henrik&page=2')
    const nav = resolvePlayerNavigation(params, 'Henrik Svendsen')

    expect(nav.breadcrumbs.map((c) => c.label)).toEqual(['Clube', 'Elenco', 'Henrik Svendsen'])
    expect(nav.returnPath).toBe('/squad?q=henrik&page=2')
    expect(nav.returnLabel).toBe('Voltar ao Elenco')
    expect(nav.originLabel).toBe('Clube · Elenco')
  })

  it('monta breadcrumbs Mercado > Jogadores > Jogador', () => {
    const params = new URLSearchParams('from=transfers&tab=targets&q=brandt')
    const nav = resolvePlayerNavigation(params, 'Nicolas Brandt')

    expect(nav.breadcrumbs.map((c) => c.label)).toEqual(['Mercado', 'Jogadores', 'Nicolas Brandt'])
    expect(nav.returnPath).toBe('/transfers?q=brandt&tab=targets')
    expect(getPlayerOriginArea(params.toString())).toBe('market')
  })

  it('monta breadcrumbs Base > Prospectos > Jogador', () => {
    const params = new URLSearchParams('from=youth&page=2')
    const nav = resolvePlayerNavigation(params, 'Bruno Castro')

    expect(nav.breadcrumbs.map((c) => c.label)).toEqual(['Base', 'Prospectos', 'Bruno Castro'])
    expect(nav.returnPath).toBe('/youth?page=2')
    expect(getPlayerOriginArea(params.toString())).toBe('club')
  })

  it('gera link de perfil preservando query da lista', () => {
    expect(
      buildPlayerProfilePath('p7', 'squad', {
        q: 'henrik',
        pos: 'MEI',
        page: 2,
        tab: '',
      }),
    ).toBe('/player/p7?from=squad&q=henrik&pos=MEI&page=2')
  })

  it('reconstrói path da lista a partir da query', () => {
    expect(
      buildListPath('/transfers', {
        q: 'samuel',
        pos: '',
        page: 1,
        tab: 'targets',
      }),
    ).toBe('/transfers?q=samuel&tab=targets')
  })

  it('pagina itens mantendo página válida', () => {
    const items = [1, 2, 3, 4, 5]
    const pageOne = paginateItems(items, 1, 2)
    const pageThree = paginateItems(items, 99, 2)

    expect(pageOne.items).toEqual([1, 2])
    expect(pageThree.page).toBe(3)
    expect(pageThree.items).toEqual([5])
  })
})
