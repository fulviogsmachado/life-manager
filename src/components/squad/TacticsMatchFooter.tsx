import { formatGameDateLong } from '../../logic/time'
import { getClubDisplayName } from '../../logic/opponentTeam'
import { getOpponentIdFromMatch } from '../../data/schedule'

interface TacticsMatchFooterProps {
  currentDay: number
  currentClubId: string
  nextMatch: { day: number; homeClubId: string; awayClubId: string } | null
}

export function TacticsMatchFooter({ currentDay, currentClubId, nextMatch }: TacticsMatchFooterProps) {
  const opponentId =
    nextMatch && currentClubId ? getOpponentIdFromMatch(nextMatch, currentClubId) : null
  const isHome = nextMatch ? nextMatch.homeClubId === currentClubId : false

  return (
    <footer className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-[var(--color-edge)]/50 px-1 py-2 text-[10px] text-[var(--color-muted)] font-sans">
      <p>
        {nextMatch && opponentId ? (
          <>
            Próximo jogo:{' '}
            <span className="text-[var(--color-ink)]">
              {isHome ? 'vs' : 'v'} {getClubDisplayName(opponentId)} ({isHome ? 'C' : 'F'})
            </span>
          </>
        ) : (
          'Sem partida agendada'
        )}
      </p>
      <p>{formatGameDateLong(currentDay)}</p>
    </footer>
  )
}
