import { useMemo } from 'react'
import { getClubDisplayName } from '../../logic/opponentTeam'
import { getMatchCoaches, getTeamBench, getTeamStarters } from '../../logic/matchDisplay'
import { useMatchStore } from '../../stores/matchStore'

export function useMatchLayoutData() {
  const session = useMatchStore((state) => state.session)
  const homeLineup = useMatchStore((state) => state.homeLineup)
  const awayLineup = useMatchStore((state) => state.awayLineup)

  return useMemo(() => {
    if (!session) return null

    const coaches = getMatchCoaches({
      coach: session.coach,
      isCoachHome: session.isCoachHome,
      homeClubId: session.homeClubId,
      awayClubId: session.awayClubId,
    })

    return {
      session,
      homeName: getClubDisplayName(session.homeClubId),
      awayName: getClubDisplayName(session.awayClubId),
      homeStarters: getTeamStarters(homeLineup, session.homeSquad),
      awayStarters: getTeamStarters(awayLineup, session.awaySquad),
      homeBench: getTeamBench(homeLineup, session.homeSquad),
      awayBench: getTeamBench(awayLineup, session.awaySquad),
      homeCoach: coaches.home,
      awayCoach: coaches.away,
      coachSide: session.isCoachHome ? ('home' as const) : ('away' as const),
    }
  }, [session, homeLineup, awayLineup])
}
