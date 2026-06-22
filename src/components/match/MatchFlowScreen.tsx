import { useMatchStore } from '../../stores/matchStore'
import { HalfTimeScreen } from './HalfTimeScreen'
import { LiveMatchScreen } from './LiveMatchScreen'
import { PostMatchScreen } from './PostMatchScreen'
import { PreMatchScreen } from './PreMatchScreen'

export function MatchFlowScreen() {
  const phase = useMatchStore((state) => state.phase)

  switch (phase) {
    case 'pre':
      return <PreMatchScreen />
    case 'live':
      return <LiveMatchScreen />
    case 'halftime':
      return <HalfTimeScreen />
    case 'post':
      return <PostMatchScreen />
    default:
      return null
  }
}
