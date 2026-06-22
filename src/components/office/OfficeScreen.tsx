import { Info, TrendingUp } from 'lucide-react'
import { getOpponentIdFromMatch } from '../../data/schedule'
import { getActivityLabel } from '../../logic/activity'
import { getClubDisplayName } from '../../logic/opponentTeam'
import {
  getLeagueDisplayName,
  getManagementAttributes,
  getOfficeNewsFeed,
  getPlayerLeaguePosition,
  getSampleLeagueTable,
} from '../../logic/officeDisplay'
import { formatGameDate } from '../../logic/time'
import type { ActiveScreen } from '../../stores/gameStore'
import { useGameStore } from '../../stores/gameStore'
import {
  ClubCrest,
  DashboardProgressBar,
  NewsCard,
  OfficePanel,
} from './OfficeWidgets'

export function OfficeScreen() {
  const coach = useGameStore((state) => state.coach)
  const careerStatus = useGameStore((state) => state.careerStatus)
  const currentClub = useGameStore((state) => state.currentClub)
  const nextMatch = useGameStore((state) => state.nextMatch)
  const pendingActivity = useGameStore((state) => state.pendingActivity)
  const busyUntilDay = useGameStore((state) => state.busyUntilDay)
  const events = useGameStore((state) => state.events)
  const setActiveScreen = useGameStore((state) => state.setActiveScreen)

  if (!coach) return null

  const opponentId =
    currentClub && nextMatch ? getOpponentIdFromMatch(nextMatch, currentClub.id) : null
  const leagueTable = getSampleLeagueTable(currentClub?.id ?? null)
  const playerPosition = getPlayerLeaguePosition(currentClub?.id ?? null)
  const newsItems = getOfficeNewsFeed(events, careerStatus)
  const managementAttributes = getManagementAttributes(coach)

  const navigate = (screen: ActiveScreen) => () => setActiveScreen(screen)

  const isAway = currentClub && nextMatch ? nextMatch.awayClubId === currentClub.id : false
  const hasMatch =
    careerStatus === 'employed' && nextMatch && opponentId && !pendingActivity
  const hasActivity = pendingActivity && busyUntilDay !== null

  return (
    <div className="px-5 py-6 md:px-8 md:py-8 lg:px-10 lg:py-10">
      <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_minmax(380px,440px)] 2xl:grid-cols-[minmax(0,1fr)_480px]">
        <div className="space-y-8">
          <OfficePanel
            title="Próximo compromisso"
            action={<Info className="size-5 text-[var(--color-muted)]" aria-hidden />}
            contentClassName="py-2"
            onClick={
              hasMatch
                ? navigate('squad')
                : hasActivity
                  ? navigate('development')
                  : navigate('inbox')
            }
          >
            {hasMatch ? (
              <div className="grid items-center gap-8 md:grid-cols-[1fr_auto_1fr]">
                <div className="flex flex-col items-center gap-3 md:items-start">
                  <span className="type-micro-label text-[var(--color-muted)]">
                    Seu time
                  </span>
                  <ClubCrest label={currentClub!.name} size="xl" />
                  <p className="type-club-name max-w-[12rem] text-center md:text-left">
                    {currentClub!.name}
                    {isAway ? ' (F)' : ''}
                  </p>
                </div>

                <div className="text-center">
                  <p className="type-micro-label text-[var(--color-muted)]">
                    {getLeagueDisplayName()}
                  </p>
                  <p className="type-stat-xl my-3 text-[var(--color-brand)]">
                    VS
                  </p>
                  <p className="type-body-sm text-[var(--color-muted-variant)]">
                    {formatGameDate(nextMatch!.day)}
                  </p>
                  <p className="type-caption mt-1 text-[var(--color-muted)]">
                    {isAway ? 'Fora' : 'Em casa'}
                  </p>
                </div>

                <div className="flex flex-col items-center gap-3 md:items-end">
                  <span className="type-micro-label text-[var(--color-muted)]">
                    Adversário
                  </span>
                  <ClubCrest label={getClubDisplayName(opponentId!)} size="xl" />
                  <p className="type-club-name max-w-[12rem] text-center md:text-right">
                    {getClubDisplayName(opponentId!)}
                    {!isAway ? ' (F)' : ''}
                  </p>
                </div>
              </div>
            ) : hasActivity ? (
              <div className="py-8 text-center">
                <p className="type-empty-title">Em curso</p>
                <p className="type-body mt-2 text-[var(--color-brand)]">
                  {getActivityLabel(pendingActivity!)} até {formatGameDate(busyUntilDay!)}
                </p>
              </div>
            ) : careerStatus === 'unemployed' ? (
              <div className="py-8 text-center">
                <p className="type-empty-title">Aguardando propostas</p>
                <p className="type-body-sm mt-2 text-[var(--color-muted)]">
                  Avance o tempo ou confira a Caixa de Entrada.
                </p>
              </div>
            ) : (
              <div className="py-8 text-center">
                <p className="type-empty-title">Sem jogo agendado</p>
                <p className="type-body-sm mt-2 text-[var(--color-muted)]">
                  Revise elenco e táticas enquanto aguarda.
                </p>
              </div>
            )}
          </OfficePanel>

          <div className="grid gap-6 lg:grid-cols-2">
            {newsItems.map((item, index) => (
              <NewsCard
                key={item.id}
                badge={item.badge}
                title={item.title}
                description={item.description}
                gradientClass={
                  index === 0
                    ? 'bg-gradient-to-br from-[#1e293b] via-[#0f172a] to-[#f59e0b]/20'
                    : 'bg-gradient-to-br from-[#172554] via-[#0b1326] to-[#ea580c]/15'
                }
                onClick={navigate(item.target)}
              />
            ))}
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <OfficePanel
              title="Team Dynamics"
              action={<TrendingUp className="size-5 text-[var(--color-brand)]" aria-hidden />}
              onClick={navigate('squad')}
            >
              <div className="space-y-4">
                <DashboardProgressBar label="Moral do Elenco" percent={85} />
                <DashboardProgressBar label="Condição Física" percent={92} />
                <DashboardProgressBar label="Coesão Tática" percent={78} />
              </div>
            </OfficePanel>

            <OfficePanel
              title="Finanças (Resumo)"
              onClick={navigate('finances')}
            >
              <div className="flex flex-col justify-between h-full space-y-4">
                <div>
                  <p className="type-micro-label text-[var(--color-muted)]">Caixa Operacional</p>
                  <p className="type-stat-xl text-[var(--color-good)]">R$ 12.5M</p>
                </div>
                <div>
                  <p className="type-micro-label text-[var(--color-muted)]">Orçamento de Transf.</p>
                  <p className="type-stat-lg text-[var(--color-ink)]">R$ 5.0M</p>
                </div>
                {/* Sparkline placeholder for glassmorphism layout */}
                <div className="h-10 mt-2 w-full rounded-md bg-gradient-to-r from-[var(--color-app)] to-[var(--color-good)]/20 border border-[var(--color-good)]/10" />
              </div>
            </OfficePanel>
          </div>
        </div>

        <OfficePanel
          title="Tabela do campeonato"
          className="flex flex-col xl:min-h-[640px]"
          contentClassName="flex flex-1 flex-col"
        >
          <div className="flex-1 overflow-x-auto">
            <table className="type-body-sm w-full">
              <thead>
                <tr className="border-b border-[var(--color-edge)] text-left">
                  <th className="type-section-title pb-3 pr-3 text-[var(--color-muted)]">Pos</th>
                  <th className="type-section-title pb-3 text-[var(--color-muted)]">Clube</th>
                  <th className="type-section-title pb-3 text-right text-[var(--color-muted)]">Pts</th>
                  <th className="type-section-title pb-3 pl-3 text-right text-[var(--color-muted)]">J</th>
                </tr>
              </thead>
              <tbody>
                {leagueTable.map((row) => (
                  <tr
                    key={row.clubId}
                    className={`border-b border-[var(--color-edge)]/50 transition hover:bg-white/[0.02] ${
                      row.isPlayerClub ? 'border-l-2 border-l-[var(--color-brand)] bg-[var(--color-brand)]/5' : ''
                    }`}
                  >
                    <td className="py-3.5 pr-3 tabular-nums text-[var(--color-muted)]">
                      {row.isPlayerClub && (
                        <span
                          className="mr-1.5 inline-block size-2 rounded-full bg-[var(--color-brand)]"
                          aria-hidden
                        />
                      )}
                      {row.position}
                    </td>
                    <td
                      className={`py-3.5 ${row.isPlayerClub ? 'type-body-medium text-[var(--color-brand)]' : ''}`}
                    >
                      {row.clubName}
                    </td>
                    <td className="py-3.5 text-right tabular-nums">{row.points}</td>
                    <td className="py-3.5 pl-3 text-right tabular-nums text-[var(--color-muted)]">
                      {row.played}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {playerPosition !== null && (
            <p className="type-body-sm mt-6 border-t border-[var(--color-edge)] pt-4 text-[var(--color-muted-variant)]">
              Sua equipe ocupa o {playerPosition}º lugar. Há trabalho pela frente.
            </p>
          )}
        </OfficePanel>
      </div>
    </div>
  )
}
