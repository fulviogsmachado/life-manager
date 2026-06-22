import { useState } from 'react'
import { getMatchDayHeader } from '../../logic/matchDayDisplay'
import { estimateMatchStats } from '../../logic/matchTips'
import { computePlayerRatings } from '../../logic/playerRatings'
import { useMatchStore } from '../../stores/matchStore'
import { Button } from '../ui/Button'
import { HalfTimeContextPanel } from './MatchContextPanels'
import { MatchGameLayout } from './MatchGameLayout'
import { useMatchLayoutData } from './useMatchLayoutData'

const EMPTY_STATS = {
  homePossession: 50,
  awayPossession: 50,
  homeShots: 0,
  awayShots: 0,
  homeShotsOnTarget: 0,
  awayShotsOnTarget: 0,
  homePassAccuracy: 74,
  awayPassAccuracy: 74,
}

export function HalfTimeScreen() {
  const layout = useMatchLayoutData()
  const liveScore = useMatchStore((state) => state.liveScore)
  const displayMinute = useMatchStore((state) => state.displayMinute)
  const currentTactics = useMatchStore((state) => state.currentTactics)
  const fullResult = useMatchStore((state) => state.fullResult)
  const coachLineup = useMatchStore((state) => state.coachLineup)
  const substitutionsLeft = useMatchStore((state) => state.substitutionsLeft)
  const revealedEvents = useMatchStore((state) => state.revealedEvents)

  const changeMentality = useMatchStore((state) => state.changeMentality)
  const setDefensiveLine = useMatchStore((state) => state.setDefensiveLine)
  const setSectorInstruction = useMatchStore((state) => state.setSectorInstruction)
  const makeSubstitution = useMatchStore((state) => state.makeSubstitution)
  const resumeSecondHalf = useMatchStore((state) => state.resumeSecondHalf)
  const getCoachBench = useMatchStore((state) => state.getCoachBench)
  const getCoachStarters = useMatchStore((state) => state.getCoachStarters)

  const [selectedOutId, setSelectedOutId] = useState<string | null>(null)

  let stats = EMPTY_STATS
  if (layout?.session) {
    stats = estimateMatchStats({
      homeStrength: layout.session.baseHomeStrength,
      awayStrength: layout.session.baseAwayStrength,
      events: revealedEvents,
      homeClubId: layout.session.homeClubId,
      awayClubId: layout.session.awayClubId,
    })
  }

  if (!layout || !fullResult) return null

  const firstHalfEvents = fullResult.events.filter((event) => event.minute <= 45)
  const ratings = computePlayerRatings({
    result: {
      ...fullResult,
      events: firstHalfEvents,
      homeGoals: liveScore.home,
      awayGoals: liveScore.away,
    },
    lineupPlayerIds: coachLineup.filter((id): id is string => id !== null),
    squad: layout.session.squad,
    clubId: layout.session.playerClubId,
    seed: layout.session.seed,
  })

  let bestPlayerId: string | null = null
  let bestRating = -1
  for (const [playerId, rating] of ratings) {
    if (rating > bestRating) {
      bestRating = rating
      bestPlayerId = playerId
    }
  }

  const bestPlayer = bestPlayerId
    ? layout.session.squad.find((player) => player.id === bestPlayerId)
    : null

  const coachStarters = getCoachStarters()
  const coachBench = getCoachBench()

  const handleBenchClick = (inId: string) => {
    if (!selectedOutId) return
    if (makeSubstitution(selectedOutId, inId)) {
      setSelectedOutId(null)
    }
  }

  return (
    <MatchGameLayout
      headerMeta={{
        screenTitle: 'Match Day',
        ...getMatchDayHeader(layout.session),
      }}
      screenTitle="Intervalo"
      phaseLabel={`${displayMinute}' · 1º tempo`}
      homeName={layout.homeName}
      awayName={layout.awayName}
      homeGoals={liveScore.home}
      awayGoals={liveScore.away}
      homeCoach={layout.homeCoach}
      awayCoach={layout.awayCoach}
      homeStarters={layout.homeStarters}
      awayStarters={layout.awayStarters}
      homeBench={layout.homeBench}
      awayBench={layout.awayBench}
      homeFormation={currentTactics.formation}
      awayFormation="4-4-2"
      events={revealedEvents}
      stats={stats}
      coachSide={layout.coachSide}
      playerRatings={ratings}
      substitutionsLeft={substitutionsLeft}
      selectedOutId={selectedOutId}
      onSelectStarter={setSelectedOutId}
      onSelectBench={handleBenchClick}
      contextualPanel={
        <HalfTimeContextPanel
          bestPlayer={bestPlayer}
          bestRating={bestRating}
          tactics={currentTactics}
          starters={coachStarters}
          bench={coachBench}
          onMentalityChange={changeMentality}
          onDefensiveLineChange={setDefensiveLine}
          onSectorInstructionChange={setSectorInstruction}
          onSubstitute={makeSubstitution}
        />
      }
      footer={
        <Button variant="primary" className="w-full" onClick={() => resumeSecondHalf()}>
          Iniciar segundo tempo
        </Button>
      }
    />
  )
}
