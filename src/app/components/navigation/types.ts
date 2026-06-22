export interface TabNavItem {
  id: string
  label: string
  path: string
  /** NavLink `end` — útil para rotas prefixo como /career */
  end?: boolean
}

export interface HorizontalTabNavProps {
  tabs: TabNavItem[]
  ariaLabel: string
  className?: string
}
