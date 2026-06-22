import { useMemo, type ReactNode } from 'react'
import {
  Award,
  BookOpen,
  CheckCircle2,
  CirclePlus,
  Languages,
  Lock,
  Medal,
  Star,
  Wallet,
} from 'lucide-react'
import {
  deriveCareerLicensesOverview,
  formatLicenseMoney,
  getNextEnrollableLanguageSkillId,
} from '../../logic/careerLicensesDisplay'
import { formatMoney } from '../../logic/progression'
import { useGameStore } from '../../stores/gameStore'
import type {
  CoachLanguageDisplay,
  CoachLicenseDisplay,
  CoachLicenseStatus,
} from '../../types/careerLicenses.types'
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

const LANGUAGE_FLAGS: Record<string, string> = {
  pt: '🇵🇹',
  en: '🇬🇧',
  es: '🇪🇸',
  de: '🇩🇪',
}

function licenseBorderClass(status: CoachLicenseStatus): string {
  if (status === 'completed') return 'border-l-[var(--color-good,#22c55e)]'
  if (status === 'studying') return 'border-l-[var(--color-brand)] shadow-[0_0_8px_rgba(245,158,11,0.15)]'
  if (status === 'available') return 'border-l-[var(--color-brand)]/60'
  return 'border-l-transparent'
}

function licenseOpacityClass(license: CoachLicenseDisplay): string {
  if (license.levelRequiredLabel) return 'opacity-40'
  if (license.status === 'locked') return 'opacity-60 grayscale hover:grayscale-0 hover:opacity-100'
  return ''
}

function LicenseIcon({ license }: { license: CoachLicenseDisplay }) {
  const iconClass = 'size-6'

  if (license.status === 'completed') {
    return <CheckCircle2 className={`${iconClass} text-[var(--color-good,#22c55e)]`} aria-hidden />
  }
  if (license.status === 'studying') {
    return <BookOpen className={`${iconClass} text-[var(--color-brand)]`} aria-hidden />
  }
  if (license.id === 'license_pro') {
    return <Medal className={`${iconClass} text-[var(--color-muted)]`} aria-hidden />
  }
  return <Lock className={`${iconClass} text-[var(--color-muted)]`} aria-hidden />
}

function LicenseStatusBadge({ license }: { license: CoachLicenseDisplay }) {
  if (license.status === 'completed') {
    return (
      <span className="text-xs font-bold uppercase tracking-wide text-[var(--color-good,#22c55e)]">
        Concluído
      </span>
    )
  }

  if (license.status === 'studying') {
    return (
      <div className="text-right">
        <span className="block text-xs font-bold uppercase tracking-wide text-[var(--color-brand)]">
          Em estudo
        </span>
        {license.daysRemaining !== null && (
          <span className="text-[10px] text-[var(--color-muted)]">
            Termina em: {license.daysRemaining} {license.daysRemaining === 1 ? 'dia' : 'dias'}
          </span>
        )}
      </div>
    )
  }

  if (license.levelRequiredLabel) {
    return (
      <span className="text-[10px] font-semibold uppercase text-[var(--color-muted)]">
        {license.levelRequiredLabel}
      </span>
    )
  }

  return (
    <span className="rounded border border-[var(--color-edge)] px-3 py-1.5 text-[10px] font-bold uppercase text-[var(--color-muted)]">
      Bloqueado
    </span>
  )
}

function StarRating({ stars }: { stars: number }) {
  return (
    <div className="flex gap-0.5" aria-label={`${stars} de 5 estrelas`}>
      {Array.from({ length: 5 }, (_, index) => (
        <Star
          key={index}
          className={`size-3.5 ${
            index < stars
              ? 'fill-[var(--color-brand)] text-[var(--color-brand)]'
              : 'text-[var(--color-muted)]/30'
          }`}
          aria-hidden
        />
      ))}
    </div>
  )
}

function LanguageCard({ language }: { language: CoachLanguageDisplay }) {
  const isLearning = language.state === 'learning'

  return (
    <GlassPanel
      className={`p-4 transition-colors ${
        isLearning
          ? 'border-[var(--color-brand)]/20 shadow-[0_0_8px_rgba(245,158,11,0.15)]'
          : 'hover:bg-[var(--color-panel-high)]'
      }`}
    >
      <div className={`flex items-center justify-between ${isLearning ? 'mb-3' : ''}`}>
        <div className="flex items-center gap-3">
          <div
            className={`flex size-10 items-center justify-center overflow-hidden rounded-full border text-lg ${
              isLearning ? 'border-[var(--color-brand)]/30' : 'border-[var(--color-edge)]/40'
            }`}
          >
            {LANGUAGE_FLAGS[language.id] ?? '🌐'}
          </div>
          <div>
            <h4
              className={`text-xs font-bold uppercase tracking-wider ${
                isLearning ? 'text-[var(--color-brand)]' : 'text-[var(--color-ink)]'
              }`}
            >
              {language.label}
            </h4>
            <span
              className={`text-xs ${
                language.state === 'native' || isLearning
                  ? 'font-bold text-[var(--color-brand)]'
                  : 'text-[var(--color-muted)]'
              } ${isLearning ? 'animate-pulse uppercase' : ''}`}
            >
              {language.levelLabel}
            </span>
          </div>
        </div>

        {isLearning && language.targetLevelLabel ? (
          <span className="text-[10px] font-semibold uppercase text-[var(--color-muted)]">
            {language.targetLevelLabel}
          </span>
        ) : (
          <StarRating stars={language.stars} />
        )}
      </div>

      {isLearning && language.progressPercent !== null && (
        <>
          <div className="h-1 overflow-hidden bg-[var(--color-panel-high)]">
            <div
              className="h-full bg-[var(--color-brand)] transition-all"
              style={{ width: `${language.progressPercent}%` }}
            />
          </div>
          <div className="mt-1 flex justify-between text-[9px] text-[var(--color-muted)]">
            {language.monthlyInvestment !== null && (
              <span>Investimento: {formatLicenseMoney(language.monthlyInvestment)}/mês</span>
            )}
            {language.completionLabel && <span>Conclusão: {language.completionLabel}</span>}
          </div>
        </>
      )}
    </GlassPanel>
  )
}

export function CareerLicensesView() {
  const coach = useGameStore((state) => state.coach)
  const pendingActivity = useGameStore((state) => state.pendingActivity)
  const currentDay = useGameStore((state) => state.currentDay)
  const unlockSkill = useGameStore((state) => state.unlockSkill)

  const overview = useMemo(() => {
    if (!coach) return null
    return deriveCareerLicensesOverview({ coach, pendingActivity, currentDay })
  }, [coach, pendingActivity, currentDay])

  if (!coach || !overview) return null

  const nextLanguageSkillId = getNextEnrollableLanguageSkillId(coach, pendingActivity)
  const isBusy = pendingActivity !== null

  const handleEnrollLicense = (license: CoachLicenseDisplay) => {
    if (license.canEnroll) unlockSkill(license.id)
  }

  const handleLearnLanguage = () => {
    if (nextLanguageSkillId) unlockSkill(nextLanguageSkillId)
  }

  return (
    <div className="flex min-h-[640px] flex-col pb-16">
      <div className="grid flex-1 gap-6 xl:grid-cols-12">
        <section className="flex flex-col gap-4 xl:col-span-7">
          <div className="flex items-center justify-between border-b border-[var(--color-edge)]/40 pb-2">
            <h2 className="flex items-center gap-2 text-xl font-semibold uppercase tracking-tight text-[var(--color-ink)]">
              <Award className="size-5 fill-[var(--color-brand)] text-[var(--color-brand)]" aria-hidden />
              Licenças de treinador
            </h2>
          </div>

          <div className="flex flex-col gap-4">
            {overview.licenses.map((license) => (
              <GlassPanel
                key={license.id}
                className={`group flex flex-col gap-4 border-l-4 p-4 transition-all hover:border-[var(--color-brand)]/30 sm:flex-row sm:items-center sm:justify-between ${licenseBorderClass(license.status)} ${licenseOpacityClass(license)}`}
              >
                <div className="flex items-start gap-4">
                  <div
                    className={`flex size-12 shrink-0 items-center justify-center rounded-full border ${
                      license.status === 'studying'
                        ? 'animate-pulse border-[var(--color-brand)]/50 bg-[var(--color-brand)]/20'
                        : 'border-[var(--color-edge)]/40 bg-[var(--color-panel-high)]'
                    }`}
                  >
                    <LicenseIcon license={license} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3
                      className={`text-lg font-semibold leading-tight ${
                        license.status === 'studying' ? 'text-[var(--color-brand)]' : 'text-[var(--color-ink)]'
                      }`}
                    >
                      {license.name}
                    </h3>
                    <p className="mt-1 text-sm text-[var(--color-muted)]">{license.description}</p>

                    {license.status === 'completed' && license.perks.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {license.perks.map((perk) => (
                          <span
                            key={perk.label}
                            className="rounded bg-[var(--color-panel-high)] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[var(--color-brand)]"
                          >
                            {perk.label}
                          </span>
                        ))}
                      </div>
                    )}

                    {license.status === 'studying' && license.progressPercent !== null && (
                      <div className="mt-3 max-w-xs">
                        <div className="mb-1 flex items-center justify-between">
                          <span className="text-[10px] font-semibold uppercase text-[var(--color-muted)]">
                            Progresso do curso
                          </span>
                          <span className="text-[10px] font-semibold text-[var(--color-brand)]">
                            {license.progressPercent}%
                          </span>
                        </div>
                        <div className="h-1.5 overflow-hidden bg-[var(--color-panel-high)]">
                          <div
                            className="h-full bg-[var(--color-brand)] transition-all"
                            style={{ width: `${license.progressPercent}%` }}
                          />
                        </div>
                      </div>
                    )}

                    {license.status === 'locked' && license.requirementLabel && !license.levelRequiredLabel && (
                      <p className="mt-2 text-[10px] font-semibold uppercase text-[var(--color-bad,#ef4444)]">
                        {license.requirementLabel}
                      </p>
                    )}
                  </div>
                </div>

                <div className="shrink-0 sm:text-right">
                  {license.status === 'available' ? (
                    <Button
                      variant="primary"
                      className="text-[10px] uppercase"
                      onClick={() => handleEnrollLicense(license)}
                      disabled={!license.canEnroll || isBusy}
                      title={license.disabledReason}
                    >
                      Iniciar curso
                      {license.cost !== null ? ` — ${formatMoney(license.cost)}` : ''}
                    </Button>
                  ) : (
                    <LicenseStatusBadge license={license} />
                  )}
                </div>
              </GlassPanel>
            ))}
          </div>
        </section>

        <section className="flex flex-col gap-4 xl:col-span-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-edge)]/40 pb-2">
            <h2 className="flex items-center gap-2 text-xl font-semibold uppercase tracking-tight text-[var(--color-ink)]">
              <Languages className="size-5 text-[var(--color-brand)]" aria-hidden />
              Domínio de idiomas
            </h2>
            <Button
              variant="secondary"
              className="inline-flex items-center gap-1 border-[var(--color-brand)]/20 text-[10px] uppercase"
              onClick={handleLearnLanguage}
              disabled={!nextLanguageSkillId || isBusy}
              title={!nextLanguageSkillId ? 'Nenhum idioma disponível no momento' : undefined}
            >
              <CirclePlus className="size-3.5" aria-hidden />
              Aprender novo idioma
            </Button>
          </div>

          <div className="flex flex-col gap-2">
            {overview.languages.map((language) => (
              <LanguageCard key={language.id} language={language} />
            ))}
          </div>

          <GlassPanel className="mt-auto border-dashed border-[var(--color-brand)]/20 bg-[var(--color-brand)]/5 p-4">
            <h5 className="mb-1 text-xs font-bold uppercase tracking-wide text-[var(--color-brand)]">
              Benefícios de idiomas
            </h5>
            <p className="text-sm italic text-[var(--color-muted)]">
              &ldquo;Treinadores que dominam o idioma local têm 15% mais facilidade em manter a moral
              do elenco alta e melhores negociações com a diretoria.&rdquo;
            </p>
          </GlassPanel>
        </section>
      </div>

      <footer className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--color-edge)]/40 bg-[var(--color-panel-2)]/50 px-4 py-3">
        <div className="flex flex-wrap items-center gap-6 xl:gap-10">
          <div className="flex items-center gap-2">
            <Star className="size-4 fill-[var(--color-brand)] text-[var(--color-brand)]" aria-hidden />
            <span className="text-[10px] font-bold uppercase text-[var(--color-muted)]">
              Pontos de carreira:
            </span>
            <span className="text-lg font-semibold text-[var(--color-brand)]">
              {overview.careerPoints.toLocaleString('pt-BR')} CP
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Wallet className="size-4 text-[var(--color-brand)]" aria-hidden />
            <span className="text-[10px] font-bold uppercase text-[var(--color-muted)]">
              Fundo de carreira:
            </span>
            <span className="text-lg font-semibold text-[var(--color-brand)]">
              {formatMoney(overview.careerFund)}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-bold uppercase tracking-widest text-[var(--color-muted)]/60">
            Status do servidor: online
          </span>
          <span className="size-2 rounded-full bg-[var(--color-good,#22c55e)] shadow-[0_0_8px_rgba(34,197,94,0.5)]" />
        </div>
      </footer>
    </div>
  )
}
