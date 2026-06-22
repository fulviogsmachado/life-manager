import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { buildListPath, parsePlayerListQuery } from './playerNavigation'
import type { PlayerListQuery } from './playerNavigation.types'

interface UseListPageQueryOptions {
  basePath: string
  pageSize?: number
  defaultTab?: string
}

export function useListPageQuery({ basePath, pageSize = 8, defaultTab = '' }: UseListPageQueryOptions) {
  const [searchParams, setSearchParams] = useSearchParams()

  const query = useMemo(() => {
    const parsed = parsePlayerListQuery(searchParams)
    return {
      ...parsed,
      tab: parsed.tab || defaultTab,
    }
  }, [searchParams, defaultTab])

  const patchQuery = useCallback(
    (patch: Partial<PlayerListQuery>, replace = false) => {
      setSearchParams(
        (prev) => {
          const current = parsePlayerListQuery(prev)
          const merged: PlayerListQuery = {
            q: patch.q ?? current.q,
            pos: patch.pos ?? current.pos,
            page: patch.page ?? current.page,
            tab: patch.tab ?? (current.tab || defaultTab),
          }

          const next = new URLSearchParams(prev)

          if (merged.q.trim()) next.set('q', merged.q.trim())
          else next.delete('q')

          if (merged.pos) next.set('pos', merged.pos)
          else next.delete('pos')

          if (merged.page > 1) next.set('page', String(merged.page))
          else next.delete('page')

          if (merged.tab) next.set('tab', merged.tab)
          else next.delete('tab')

          return next
        },
        { replace },
      )
    },
    [defaultTab, setSearchParams],
  )

  const setSearch = useCallback((q: string) => patchQuery({ q, page: 1 }), [patchQuery])
  const setPosition = useCallback((pos: string) => patchQuery({ pos, page: 1 }), [patchQuery])
  const setPage = useCallback((page: number) => patchQuery({ page }), [patchQuery])
  const setTab = useCallback((tab: string) => patchQuery({ tab, page: 1 }), [patchQuery])

  const listPath = useMemo(() => buildListPath(basePath, query), [basePath, query])

  return {
    query,
    pageSize,
    listPath,
    setSearch,
    setPosition,
    setPage,
    setTab,
    patchQuery,
  }
}
