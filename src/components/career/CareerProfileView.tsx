import { useMemo, type ReactNode } from 'react'
import {
  BadgeCheck,
  Brain,
  Search,
  Star,
  Trophy,
  Users,
  Medal,
  Lock,
  History,
} from 'lucide-react'
import { deriveCareerProfileOverview } from '../../logic/careerProfileDisplay'
import { useGameStore } from '../../stores/gameStore'
import type { CareerAttributeMission, CareerMissionTone } from '../../types/careerProfile.types'
import { CareerEmploymentSummary } from './CareerEmploymentSummary'
import { CareerHistoryView } from './CareerHistoryView'

function BentoCard({
  title,
  action,
  children,
  className = '',
}: {
  title: string
  action?: ReactNode
  children: ReactNode
  className?: string
}) {
  return (
    <section
      className={`overflow-hidden rounded-xl border border-[var(--color-edge)]/50 bg-[var(--color-panel-2)] shadow-[0_0_15px_rgba(245,158,11,0.1)] ${className}`}
    >
      <header className="flex items-center justify-between border-b border-[var(--color-edge)] bg-[var(--color-panel)] px-4 py-2.5">
        <h3 className="type-panel-title tracking-widest text-[var(--color-brand)]">{title}</h3>
        {action}
      </header>
      <div className="p-4">{children}</div>
    </section>
  )
}

function WinRateGauge({ winRate }: { winRate: number }) {
  const radius = 60
  const circumference = 2 * Math.PI * radius
  const offset = circumference * (1 - winRate / 100)

  return (
    <div className="relative mx-auto mb-4 flex size-32 items-center justify-center">
      <svg className="size-full -rotate-90" viewBox="0 0 128 128" aria-hidden>
        <circle
          cx="64"
          cy="64"
          r={radius}
          fill="transparent"
          stroke="currentColor"
          strokeWidth="4"
          className="text-[var(--color-panel-high)]"
        />
        <circle
          cx="64"
          cy="64"
          r={radius}
          fill="transparent"
          stroke="currentColor"
          strokeWidth="6"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="text-[var(--color-brand)]"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-3xl font-bold leading-none text-[var(--color-ink)]">{winRate}%</span>
        <span className="text-[10px] font-semibold uppercase text-[var(--color-muted)]">
          Vitórias
        </span>
      </div>
    </div>
  )
}

function MissionIcon({ tone }: { tone: CareerMissionTone }) {
  const className =
    tone === 'brand'
      ? 'text-[var(--color-brand)]'
      : tone === 'warn'
        ? 'text-[var(--color-warn,#fbbf24)]'
        : 'text-[var(--color-warn,#ea580c)]'

  if (tone === 'warn') return <Search className={className} aria-hidden />
  if (tone === 'secondary') return <Users className={className} aria-hidden />
  return <Brain className={className} aria-hidden />
}

function missionBorderClass(tone: CareerMissionTone): string {
  if (tone === 'brand') return 'border-l-[var(--color-brand)]'
  if (tone === 'warn') return 'border-l-[var(--color-warn,#fbbf24)]'
  return 'border-l-[var(--color-warn,#ea580c)]'
}

function missionFillClass(tone: CareerMissionTone): string {
  if (tone === 'brand') return 'bg-[var(--color-brand)]'
  if (tone === 'warn') return 'bg-[var(--color-warn,#fbbf24)]'
  return 'bg-[var(--color-warn,#ea580c)]'
}

function MissionCard({ mission }: { mission: CareerAttributeMission }) {
  return (
    <article
      className={`rounded-r-lg border-l-4 bg-[var(--color-panel)] p-4 transition hover:bg-[var(--color-panel-high)]/40 ${missionBorderClass(mission.tone)}`}
    >
      <div className="mb-2 flex items-start justify-between gap-3">
        <div>
          <h4 className="text-base font-bold text-[var(--color-ink)]">{mission.title}</h4>
          <p className="mt-1 text-sm text-[var(--color-muted)]">{mission.description}</p>
        </div>
        <MissionIcon tone={mission.tone} />
      </div>
      <div className="flex items-center gap-3">
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-[var(--color-panel-high)]">
          <div
            className={`h-full rounded-full transition-all ${missionFillClass(mission.tone)}`}
            style={{ width: `${mission.percent}%` }}
          />
        </div>
        <span className="text-[10px] font-bold uppercase tracking-wide text-[var(--color-ink)]">
          {mission.progressLabel}
        </span>
      </div>
    </article>
  )
}

function TrophyIcon({ id, unlocked }: { id: string; unlocked: boolean }) {
  const className = unlocked ? 'text-[var(--color-brand)]' : 'text-[var(--color-muted)]'

  if (id === 'elite_league') return <Medal className={className} aria-hidden />
  if (id === 'super_cup') return <Star className={className} aria-hidden />
  if (id === 'continental') return <Trophy className={className} aria-hidden />
  return <Trophy className={className} aria-hidden />
}

export function CareerProfileView() {
  const coach = useGameStore((state) => state.coach)
  const careerStatus = useGameStore((state) => state.careerStatus)
  const currentClub = useGameStore((state) => state.currentClub)
  const currentDay = useGameStore((state) => state.currentDay)
  const squad = useGameStore((state) => state.squad)
  const clubTactics = useGameStore((state) => state.clubTactics)
  const hiredMarketScoutIds = useGameStore((state) => state.hiredMarketScoutIds)

  const overview = useMemo(() => {
    if (!coach) return null

    return deriveCareerProfileOverview({
      coach,
      club: currentClub,
      currentDay,
      squad,
      clubTactics,
      hiredMarketScoutIds,
      careerStatus,
    })
  }, [
    coach,
    currentClub,
    currentDay,
    squad,
    clubTactics,
    hiredMarketScoutIds,
    careerStatus,
  ])

  if (!coach || !overview) return null

  const { clubSnapshot, activeMissions, technicalAttributes, trophies, lastTitleLabel } = overview

  return (
    <div className="space-y-6">
      <CareerEmploymentSummary />

      <div className="grid gap-4 lg:grid-cols-12">
        {clubSnapshot && (
          <section className="flex flex-col gap-4 lg:col-span-3">
        <BentoCard
          title="Clube atual"
          action={<BadgeCheck className="size-4 text-[var(--color-brand)]" aria-hidden />}
        >
          <div className="border-b border-[var(--color-edge)]/30 pb-4 text-center">
            <WinRateGauge winRate={clubSnapshot.winRate} />
            <h4 className="text-lg font-semibold text-[var(--color-ink)]">{clubSnapshot.clubName}</h4>
            <p className="text-[10px] font-bold uppercase tracking-wide text-[var(--color-muted)]">
              {clubSnapshot.leagueLabel}
            </p>
          </div>
          <div className="mt-4 grid grid-cols-3 gap-2">
            <div className="rounded bg-[var(--color-panel)] py-2 text-center">
              <span className="block text-lg font-semibold text-[var(--color-brand)]">
                {clubSnapshot.wins}
              </span>
              <span className="text-[10px] font-semibold uppercase text-[var(--color-muted)]">
                Vitórias
              </span>
            </div>
            <div className="rounded bg-[var(--color-panel)] py-2 text-center">
              <span className="block text-lg font-semibold text-[var(--color-muted)]">
                {clubSnapshot.draws}
              </span>
              <span className="text-[10px] font-semibold uppercase text-[var(--color-muted)]">
                Empates
              </span>
            </div>
            <div className="rounded bg-[var(--color-panel)] py-2 text-center">
              <span className="block text-lg font-semibold text-[var(--color-bad,#f87171)]">
                {clubSnapshot.losses}
              </span>
              <span className="text-[10px] font-semibold uppercase text-[var(--color-muted)]">
                Derrotas
              </span>
            </div>
          </div>
        </BentoCard>

        <BentoCard title="Foco tático">
          <div className="flex min-h-[12rem] flex-col items-center justify-center rounded-lg border border-[var(--color-edge)]/40 bg-[var(--color-panel)]/60 p-4 text-center">
            <div className="mb-4 grid size-24 place-items-center rounded-lg border border-[var(--color-brand)]/20 bg-[var(--color-brand)]/5">
              <div className="relative size-16 rounded-sm border border-[var(--color-good,#22c55e)]/30 bg-[var(--color-good,#22c55e)]/10">
                <span className="absolute left-1 top-1 size-2 rounded-full bg-[var(--color-brand)]" />
                <span className="absolute right-1 top-3 size-2 rounded-full bg-[var(--color-brand)]" />
                <span className="absolute bottom-2 left-3 size-2 rounded-full bg-[var(--color-brand)]" />
                <span className="absolute bottom-1 right-2 size-2 rounded-full bg-[var(--color-brand)]" />
              </div>
            </div>
            <p className="text-[10px] font-bold uppercase tracking-wide text-[var(--color-brand)]">
              Foco tático
            </p>
            <p className="mt-1 text-sm text-[var(--color-muted)]">{clubSnapshot.tacticalFocus}</p>
          </div>
        </BentoCard>
          </section>
        )}

      <section className={clubSnapshot ? 'lg:col-span-5' : 'lg:col-span-7'}>
        <BentoCard
          title="Missões de atributos"
          action={
            <span className="rounded border border-[var(--color-brand)]/20 bg-[var(--color-brand)]/10 px-2 py-0.5 text-[10px] font-bold uppercase text-[var(--color-brand)]">
              {activeMissions.length} ativas
            </span>
          }
          className="h-full"
        >
          <div className="space-y-3">
            {activeMissions.map((mission) => (
              <MissionCard key={mission.id} mission={mission} />
            ))}
            <div className="flex items-center justify-center gap-2 rounded-lg border border-dashed border-[var(--color-edge)] bg-[var(--color-panel)]/40 p-4 opacity-60">
              <Lock className="size-4 text-[var(--color-muted)]" aria-hidden />
              <span className="text-[10px] font-bold uppercase tracking-wide text-[var(--color-muted)]">
                Novas missões em breve
              </span>
            </div>
          </div>
        </BentoCard>
      </section>

      <section className={`flex flex-col gap-4 ${clubSnapshot ? 'lg:col-span-4' : 'lg:col-span-5'}`}>
        <BentoCard title="Perfil técnico completo">
          <div className="space-y-4">
            {technicalAttributes.map((attribute) => (
              <div key={attribute.id}>
                <div className="mb-1 flex justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wide text-[var(--color-ink)]">
                    {attribute.label}
                  </span>
                  <span className="text-[10px] font-bold uppercase text-[var(--color-brand)]">
                    {attribute.value} / {attribute.max}
                  </span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-[var(--color-bg,#060e20)]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[var(--color-warn,#ea580c)] to-[var(--color-brand)]"
                    style={{ width: `${attribute.percent}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </BentoCard>

        <BentoCard title="Títulos na carreira" className="flex-1">
          <div className="grid grid-cols-4 gap-3">
            {trophies.map((trophy) => (
              <div
                key={trophy.id}
                className={`flex flex-col items-center gap-2 ${trophy.unlocked ? '' : 'opacity-40'}`}
              >
                <div
                  className={`flex size-12 items-center justify-center rounded border ${
                    trophy.unlocked
                      ? 'border-[var(--color-brand)]/20 bg-[var(--color-panel-high)]'
                      : 'border-[var(--color-edge)] bg-[var(--color-panel)]'
                  }`}
                >
                  <TrophyIcon id={trophy.id} unlocked={trophy.unlocked} />
                </div>
                <span className="text-center text-[10px] font-bold uppercase leading-tight">
                  {trophy.label}
                </span>
              </div>
            ))}
          </div>

          {lastTitleLabel && (
            <div className="mt-6 flex items-center gap-3 rounded border border-[var(--color-edge)]/30 bg-[var(--color-panel)] p-3">
              <History className="size-5 text-[var(--color-brand)]" aria-hidden />
              <div>
                <p className="text-[10px] font-semibold uppercase text-[var(--color-muted)]">
                  Último título
                </p>
                <p className="text-sm font-bold text-[var(--color-ink)]">{lastTitleLabel}</p>
              </div>
            </div>
          )}
        </BentoCard>
      </section>
      </div>

      <BentoCard title="Histórico da carreira">
        <CareerHistoryView embedded />
      </BentoCard>
    </div>
  )
}
