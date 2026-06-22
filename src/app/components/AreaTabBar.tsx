import { useLocation } from 'react-router-dom'
import { getAreaForPath, getAreaLabel, getTabsForArea } from '../navigation'
import { HorizontalTabNav } from './navigation/HorizontalTabNav'

export function AreaTabBar() {
  const { pathname, search } = useLocation()
  const area = getAreaForPath(pathname, search)

  if (!area) return null

  const tabs = getTabsForArea(area).map((tab) => ({
    ...tab,
    end: area === 'career' && tab.path === '/career',
  }))

  return (
    <HorizontalTabNav
      tabs={tabs}
      ariaLabel={`Navegação — ${getAreaLabel(area)}`}
    />
  )
}
