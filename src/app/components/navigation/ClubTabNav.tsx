import { clubTabs } from '../../navigation'
import { HorizontalTabNav } from './HorizontalTabNav'

/** Tabs internas da área Clube. */
export function ClubTabNav() {
  return <HorizontalTabNav tabs={clubTabs} ariaLabel="Navegação do Clube" />
}
