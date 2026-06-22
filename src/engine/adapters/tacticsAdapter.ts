import type { LiveTeamTactics } from '../../domain/simulation.types'
import type { Mentality as EngineMentality, PlayStyle as EnginePlayStyle, TeamTactics } from '../types'
import type { FormationId } from '../../data/formations'
import type { MatchTactics } from '../../types/tactics.types'

const UI_PLAY_STYLE: Record<MatchTactics['playStyle'], EnginePlayStyle> = {
  possession: 'tiki_taka',
  counter: 'counter_attack',
  direct: 'vertical_possession',
  balanced: 'vertical_possession',
}

const UI_MENTALITY: Record<MatchTactics['mentality'], EngineMentality> = {
  very_defensive: 'very_defensive',
  defensive: 'defensive',
  balanced: 'balanced',
  offensive: 'attacking',
  very_offensive: 'very_attacking',
}

export function matchTacticsToEngine(tactics: MatchTactics): LiveTeamTactics {
  return {
    playStyle: UI_PLAY_STYLE[tactics.playStyle],
    mentality: UI_MENTALITY[tactics.mentality],
    formationId: tactics.formation,
  }
}

export function liveTacticsToTeamTactics(live: LiveTeamTactics): TeamTactics {
  return { playStyle: live.playStyle, mentality: live.mentality }
}

export function defaultLiveTactics(formation: FormationId = '4-3-3'): LiveTeamTactics {
  return matchTacticsToEngine({
    formation,
    playStyle: 'balanced',
    markingStyle: 'zonal',
    defensiveLine: 'medium',
    mentality: 'balanced',
    sectorInstructions: [],
  })
}
