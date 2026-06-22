import { useEffect, useState } from 'react'
import { formatLiveClock, getMatchDayHeader } from '../../logic/matchDayDisplay'
import { computePlayerRatings } from '../../logic/playerRatings'
import { estimateMatchStats } from '../../logic/matchTips'
import { useMatchStore } from '../../stores/matchStore'
import { LiveMatchActionsPanel } from './MatchContextPanels'
import { MatchGameLayout } from './MatchGameLayout'
import { useMatchLayoutData } from './useMatchLayoutData'

const TICK_MS = 800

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

export function LiveMatchScreen() {
  const layout = useMatchLayoutData()
  const liveScore = useMatchStore((state) => state.liveScore)
  const displayMinute = useMatchStore((state) => state.displayMinute)
  const isPlaying = useMatchStore((state) => state.isPlaying)
  const speed = useMatchStore((state) => state.speed)
  const revealedEvents = useMatchStore((state) => state.revealedEvents)
  const currentTactics = useMatchStore((state) => state.currentTactics)
  const substitutionsLeft = useMatchStore((state) => state.substitutionsLeft)
  const fullResult = useMatchStore((state) => state.fullResult)
  const homeLineup = useMatchStore((state) => state.homeLineup)
  const awayLineup = useMatchStore((state) => state.awayLineup)

  const play = useMatchStore((state) => state.play)
  const pause = useMatchStore((state) => state.pause)
  const setSpeed = useMatchStore((state) => state.setSpeed)
  const tick = useMatchStore((state) => state.tick)
  const makeSubstitution = useMatchStore((state) => state.makeSubstitution)
  const changeMentality = useMatchStore((state) => state.changeMentality)
  const setPlayStyle = useMatchStore((state) => state.setPlayStyle)
  const setMarkingStyle = useMatchStore((state) => state.setMarkingStyle)
  const setDefensiveLine = useMatchStore((state) => state.setDefensiveLine)
  const setSectorInstruction = useMatchStore((state) => state.setSectorInstruction)

  const [selectedOutId, setSelectedOutId] = useState<string | null>(null)
  const [liveSeconds, setLiveSeconds] = useState(0)

  const [prevMinute, setPrevMinute] = useState(displayMinute)
  if (displayMinute !== prevMinute) {
    setPrevMinute(displayMinute)
    setLiveSeconds(0)
  }

  useEffect(() => {
    if (!isPlaying) return undefined
    const interval = window.setInterval(() => setLiveSeconds((value) => value + 1), 1000)
    return () => window.clearInterval(interval)
  }, [isPlaying])

  useEffect(() => {
    if (!isPlaying) return undefined
    const interval = window.setInterval(() => tick(), TICK_MS / speed)
    return () => window.clearInterval(interval)
  }, [isPlaying, speed, tick])

  let stats = EMPTY_STATS
  if (layout?.session && fullResult) {
    stats = estimateMatchStats({
      homeStrength: layout.session.baseHomeStrength,
      awayStrength: layout.session.baseAwayStrength,
      events: revealedEvents,
      homeClubId: layout.session.homeClubId,
      awayClubId: layout.session.awayClubId,
    })
  }

  let playerRatings: Map<string, number> | undefined = undefined
  if (layout?.session && fullResult) {
    const partialResult = {
      ...fullResult,
      events: revealedEvents,
      homeGoals: liveScore.home,
      awayGoals: liveScore.away,
    }

    const homeIds = homeLineup.filter((id): id is string => id !== null)
    const awayIds = awayLineup.filter((id): id is string => id !== null)

    const homeRatings = computePlayerRatings({
      result: partialResult,
      lineupPlayerIds: homeIds,
      squad: layout.session.homeSquad,
      clubId: layout.session.homeClubId,
      seed: layout.session.seed,
    })

    const awayRatings = computePlayerRatings({
      result: partialResult,
      lineupPlayerIds: awayIds,
      squad: layout.session.awaySquad,
      clubId: layout.session.awayClubId,
      seed: layout.session.seed + 1,
    })

    playerRatings = new Map<string, number>([...homeRatings, ...awayRatings])
  }

  if (!layout) return null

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
      phaseLabel={formatLiveClock(displayMinute, liveSeconds, true)}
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
      playerRatings={playerRatings}
      substitutionsLeft={substitutionsLeft}
      selectedOutId={selectedOutId}
      onSelectStarter={setSelectedOutId}
      onSelectBench={handleBenchClick}
      isLive
      liveControls={{
        isPlaying,
        speed,
        onPlayPause: () => (isPlaying ? pause() : play()),
        onSpeedChange: setSpeed,
      }}
      contextualPanel={
        <LiveMatchActionsPanel
          tactics={currentTactics}
          substitutionsLeft={substitutionsLeft}
          onMentalityChange={changeMentality}
          onDefensiveLineChange={setDefensiveLine}
          onPlayStyleChange={setPlayStyle}
          onMarkingStyleChange={setMarkingStyle}
          onSectorInstructionChange={setSectorInstruction}
        />
      }
    />
  )
}
