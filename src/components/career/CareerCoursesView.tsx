import { useMemo, useState, type ReactNode } from 'react'
import {
  CirclePlus,
  Clock,
  Coins,
  GraduationCap,
  Megaphone,
  Search,
  Timer,
  Wallet,
} from 'lucide-react'
import { deriveCareerCoursesOverview } from '../../logic/careerCoursesDisplay'
import { formatMoney } from '../../logic/progression'
import { useGameStore } from '../../stores/gameStore'
import type { CareerMasterclassDisplay, CareerMasterclassTone } from '../../types/careerCourses.types'
import { Button } from '../ui/Button'

function GlassPanel({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={`rounded-xl border border-[var(--color-edge)]/50 bg-[var(--color-panel)]/70 ${className}`}
    >
      {children}
    </div>
  )
}

function MasterclassIcon({ course }: { course: CareerMasterclassDisplay }) {
  const className = 'size-10 text-[var(--color-brand)]'

  if (course.category === 'development') return <GraduationCap className={className} aria-hidden />
  if (course.category === 'mental') return <Megaphone className={className} aria-hidden />
  return <Timer className={className} aria-hidden />
}

function borderToneClass(tone: CareerMasterclassTone, enrolled: boolean): string {
  if (enrolled) return 'border-l-[var(--color-good,#22c55e)]'
  if (tone === 'brand') return 'border-l-[var(--color-brand)]'
  if (tone === 'warn') return 'border-l-[var(--color-warn,#ea580c)]'
  return 'border-l-[var(--color-edge)]'
}

export function CareerCoursesView() {
  const coach = useGameStore((state) => state.coach)
  const pendingActivity = useGameStore((state) => state.pendingActivity)
  const busyUntilDay = useGameStore((state) => state.busyUntilDay)
  const currentDay = useGameStore((state) => state.currentDay)
  const studyAttribute = useGameStore((state) => state.studyAttribute)
  const unlockSkill = useGameStore((state) => state.unlockSkill)

  const [query, setQuery] = useState('')

  const overview = useMemo(() => {
    if (!coach) return null
    return deriveCareerCoursesOverview({
      coach,
      pendingActivity,
    })
  }, [coach, pendingActivity])

  if (!coach || !overview) return null

  const filteredCourses = overview.masterclasses.filter((course) => {
    if (!query.trim()) return true
    const normalized = query.trim().toLowerCase()
    return (
      course.title.toLowerCase().includes(normalized) ||
      course.categoryLabel.toLowerCase().includes(normalized)
    )
  })

  const activeStudyProgress =
    pendingActivity && busyUntilDay !== null && busyUntilDay > currentDay
      ? Math.min(
          95,
          Math.max(
            10,
            Math.round(((currentDay % 7) / Math.max(1, busyUntilDay - currentDay)) * 100) + 25,
          ),
        )
      : null

  return (
    <div className="relative pb-24">
      <div className="mb-4 flex flex-wrap items-center justify-end gap-3">
        <label className="relative min-w-[220px] flex-1 sm:max-w-xs">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[var(--color-muted)]"
            aria-hidden
          />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Buscar masterclasses..."
            className="w-full rounded border border-[var(--color-edge)] bg-[var(--color-panel-2)] py-2 pl-9 pr-3 text-sm text-[var(--color-ink)] outline-none transition focus:border-[var(--color-brand)]/50"
          />
        </label>
      </div>

      <div className="grid gap-6 xl:grid-cols-12">
        <section className="space-y-4 xl:col-span-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-semibold uppercase tracking-tight text-[var(--color-ink)]">
              Compra de atributos
            </h2>
            <div className="flex items-center gap-2 rounded border border-[var(--color-edge)] bg-[var(--color-panel-high)] px-3 py-1">
              <Coins className="size-4 text-[var(--color-brand)]" aria-hidden />
              <span className="text-[10px] font-bold uppercase text-[var(--color-brand)]">
                Pontos: {overview.careerPoints.toLocaleString('pt-BR')}
              </span>
            </div>
          </div>

          <GlassPanel className="space-y-4 p-4">
            {overview.attributeRows.map((row) => (
              <div key={row.key}>
                <div className="mb-1 flex items-end justify-between gap-2">
                  <span className="text-[10px] font-bold uppercase text-[var(--color-muted)]">
                    {row.label}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold uppercase text-[var(--color-ink)]">
                      Nível {row.level}
                    </span>
                    <span className="text-[10px] font-semibold text-[var(--color-brand)]">
                      +1 ({row.upgradeCostPoints} P)
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[var(--color-bg,#060e20)]">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[var(--color-warn,#ea580c)] to-[var(--color-brand)]"
                      style={{ width: `${row.percent}%` }}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => studyAttribute(row.key)}
                    disabled={!row.canUpgrade}
                    title={row.disabledReason}
                    className="text-[var(--color-brand)] transition hover:scale-110 disabled:opacity-40"
                  >
                    <CirclePlus className="size-5" aria-hidden />
                  </button>
                </div>
              </div>
            ))}
          </GlassPanel>

          <GlassPanel className="relative overflow-hidden p-5">
            <div className="absolute inset-0 bg-gradient-to-t from-[var(--color-panel)] via-[var(--color-panel)]/80 to-transparent" />
            <div className="relative">
              <p className="text-lg font-semibold text-[var(--color-ink)]">
                Eleve o potencial base
              </p>
              <p className="mt-2 text-sm text-[var(--color-muted)]">
                Invista em liderança e tática para desbloquear cursos de alto nível.
              </p>
            </div>
          </GlassPanel>
        </section>

        <section className="space-y-4 xl:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-semibold uppercase tracking-tight text-[var(--color-ink)]">
              Compra de nível sobre uma formação
            </h2>
            <span className="rounded bg-[var(--color-panel-high)] px-3 py-1 text-[10px] font-bold uppercase text-[var(--color-muted)]">
              {overview.availableSpecializations} especializações disponíveis
            </span>
          </div>

          <div className="max-h-[calc(100vh-20rem)] space-y-3 overflow-y-auto pr-1">
            {filteredCourses.map((course) => (
              <article
                key={course.id}
                className={`flex flex-col overflow-hidden rounded-xl border border-[var(--color-edge)]/50 bg-[var(--color-panel)]/70 transition hover:border-[var(--color-brand)]/30 md:flex-row ${borderToneClass(course.tone, course.enrolled)} border-l-4 ${course.enrolled ? 'opacity-80' : ''}`}
              >
                <div className="relative flex min-h-[8rem] w-full items-center justify-center bg-[var(--color-panel-high)] md:w-44">
                  <MasterclassIcon course={course} />
                </div>

                <div className="flex flex-1 flex-col p-4">
                  <div className="mb-3 flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-semibold text-[var(--color-brand)]">
                        {course.title}
                      </h3>
                      <div className="mt-2 flex flex-wrap gap-2">
                        <span className="rounded bg-[var(--color-panel-high)] px-2 py-0.5 text-[10px] font-bold uppercase text-[var(--color-ink)]">
                          Tier: {course.tierLabel}
                        </span>
                        <span className="rounded bg-[var(--color-panel-high)] px-2 py-0.5 text-[10px] font-bold uppercase text-[var(--color-ink)]">
                          {course.categoryLabel}
                        </span>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-semibold text-[var(--color-ink)]">
                        {formatMoney(course.cost)}
                      </p>
                      <p className="text-[10px] font-bold uppercase text-[var(--color-muted)]">
                        Investimento
                      </p>
                    </div>
                  </div>

                  <p className="mb-4 text-sm text-[var(--color-muted)]">{course.description}</p>

                  <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-[var(--color-edge)] pt-3">
                    <div className="flex flex-wrap gap-4">
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase text-[var(--color-ink)]">
                        <Clock className="size-3.5 text-[var(--color-muted)]" aria-hidden />
                        {course.weeks} sem.
                      </span>
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase text-[var(--color-ink)]">
                        <GraduationCap className="size-3.5 text-[var(--color-muted)]" aria-hidden />
                        {course.bonusLabel}
                      </span>
                    </div>

                    {course.enrolled ? (
                      <span className="rounded bg-[var(--color-good,#22c55e)]/10 px-4 py-2 text-[10px] font-bold uppercase text-[var(--color-good,#22c55e)]">
                        Concluído
                      </span>
                    ) : (
                      <Button
                        variant={course.canEnroll ? 'primary' : 'secondary'}
                        onClick={() => course.skillId && unlockSkill(course.skillId)}
                        disabled={!course.canEnroll}
                        title={course.disabledReason}
                        className="text-[10px] uppercase"
                      >
                        Inscrever-se
                      </Button>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>

      <div className="fixed bottom-6 right-6 z-40 flex flex-wrap items-center gap-6 rounded-full border border-[var(--color-brand)]/20 bg-[var(--color-panel)]/90 px-6 py-3 shadow-2xl backdrop-blur-sm">
        {overview.activeStudyLabel && (
          <>
            <div className="flex items-center gap-3">
              <span className="size-2 animate-pulse rounded-full bg-[var(--color-brand)]" />
              <div>
                <p className="text-[10px] font-semibold uppercase leading-none text-[var(--color-muted)]">
                  Estudo ativo
                </p>
                <p className="text-[10px] font-bold uppercase text-[var(--color-ink)]">
                  {overview.activeStudyLabel}
                  {activeStudyProgress !== null ? ` (+${activeStudyProgress}%)` : ''}
                </p>
              </div>
            </div>
            <span className="hidden h-8 w-px bg-[var(--color-edge)] sm:block" />
          </>
        )}
        <div className="flex items-center gap-3">
          <Wallet className="size-5 text-[var(--color-brand)]" aria-hidden />
          <div>
            <p className="text-[10px] font-semibold uppercase leading-none text-[var(--color-muted)]">
              Fundo de carreira
            </p>
            <p className="text-[10px] font-bold uppercase text-[var(--color-ink)]">
              {formatMoney(overview.careerFund)}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
