import { Check, Lock, TrendingUp } from 'lucide-react'
import { ATTRIBUTE_KEYS, ATTRIBUTE_LABELS } from '../../data/attributeLabels'
import { SKILLS } from '../../data/skills'
import { attributeStudyCost } from '../../data/studyConfig'
import {
  canStudyAttribute,
  canUnlockSkill,
  formatMoney,
  getMissingRequirements,
  isSkillUnlocked,
} from '../../logic/progression'
import { formatGameDate } from '../../logic/time'
import { useGameStore } from '../../stores/gameStore'
import type { Skill, SkillType } from '../../types'
import { Button } from '../ui/Button'
import { Card } from '../ui/Card'

const SKILL_TYPE_LABELS: Record<SkillType, string> = {
  license: 'Licenças',
  formation: 'Formações',
  language: 'Idiomas',
}

const SKILL_TYPE_ORDER: SkillType[] = ['license', 'formation', 'language']

function groupSkillsByType(skills: Skill[]): Record<SkillType, Skill[]> {
  return skills.reduce(
    (groups, skill) => {
      groups[skill.type].push(skill)
      return groups
    },
    {
      license: [] as Skill[],
      formation: [] as Skill[],
      language: [] as Skill[],
    },
  )
}

export function DevelopmentScreen() {
  const coach = useGameStore((state) => state.coach)
  const pendingActivity = useGameStore((state) => state.pendingActivity)
  const busyUntilDay = useGameStore((state) => state.busyUntilDay)
  const studyAttribute = useGameStore((state) => state.studyAttribute)
  const unlockSkill = useGameStore((state) => state.unlockSkill)

  if (!coach) return null

  const isBusy = pendingActivity !== null
  const busyMessage =
    isBusy && busyUntilDay !== null
      ? `Técnico ocupado até ${formatGameDate(busyUntilDay)}`
      : undefined

  const groupedSkills = groupSkillsByType(SKILLS)

  return (
    <div className="px-4 py-6 md:px-6 md:py-8">
      <div className="mx-auto max-w-4xl">
        <header className="mb-6">
          <div className="mb-2 inline-flex items-center gap-2 text-[var(--color-brand)]">
            <TrendingUp className="size-5" aria-hidden />
            <span className="type-eyebrow">Desenvolvimento</span>
          </div>
          <h1 className="type-page-title">{coach.name}</h1>

          {isBusy && busyMessage && (
            <p className="mt-4 rounded-md border border-[var(--color-brand)]/30 bg-[var(--color-brand)]/10 px-4 py-3 text-sm text-[var(--color-warn)]">
              {busyMessage}
            </p>
          )}
        </header>

        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <h2 className="type-section-title mb-4 text-[var(--color-muted)]">
              Atributos
            </h2>

            <ul className="space-y-3">
              {ATTRIBUTE_KEYS.map((key) => {
                const value = coach.attributes[key]
                const cost = attributeStudyCost(value)
                const check = canStudyAttribute(coach, key)
                const disabled = isBusy || !check.ok
                const disabledReason = isBusy ? busyMessage : check.reason

                return (
                  <li
                    key={key}
                    className="flex flex-col gap-2 rounded-md border border-[var(--color-edge)] bg-[var(--color-panel-2)] px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <p className="text-sm">{ATTRIBUTE_LABELS[key]}</p>
                      <p className="text-lg font-semibold tabular-nums text-[var(--color-brand)]">
                        {value}
                      </p>
                    </div>

                    <Button
                      variant="primary"
                      onClick={() => studyAttribute(key)}
                      disabled={disabled}
                      title={disabledReason}
                      className="text-sm"
                    >
                      Estudar (+1) — {formatMoney(cost)}
                    </Button>
                  </li>
                )
              })}
            </ul>
          </Card>

          <Card>
            <h2 className="type-section-title mb-4 text-[var(--color-muted)]">
              Habilidades
            </h2>

            <div className="space-y-6">
              {SKILL_TYPE_ORDER.map((type) => {
                const skills = groupedSkills[type]
                if (skills.length === 0) return null

                return (
                  <div key={type}>
                    <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-[var(--color-muted)]">
                      {SKILL_TYPE_LABELS[type]}
                    </h3>

                    <ul className="space-y-3">
                      {skills.map((skill) => {
                        const unlocked = isSkillUnlocked(coach, skill.id)
                        const available = !unlocked && !isBusy && canUnlockSkill(coach, skill)
                        const missing = unlocked ? [] : getMissingRequirements(coach, skill)
                        const cost = skill.requirements.money
                        const skillDisabledReason = isBusy ? busyMessage : undefined

                        return (
                          <li
                            key={skill.id}
                            className={`rounded-md border px-4 py-3 ${
                              unlocked
                                ? 'border-[var(--color-good)]/40 bg-[var(--color-good)]/5'
                                : available
                                  ? 'border-[var(--color-edge)] bg-[var(--color-panel-2)]'
                                  : 'border-[var(--color-edge)] bg-[var(--color-panel-2)]/60 opacity-80'
                            }`}
                          >
                            <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                              <div>
                                <div className="flex items-center gap-2">
                                  {unlocked ? (
                                    <Check className="size-4 text-[var(--color-good)]" aria-hidden />
                                  ) : !available ? (
                                    <Lock className="size-4 text-[var(--color-muted)]" aria-hidden />
                                  ) : null}
                                  <p className="font-medium">{skill.name}</p>
                                </div>
                                <p className="mt-1 text-xs text-[var(--color-muted)]">
                                  {skill.effectDescription}
                                </p>
                              </div>

                              {unlocked ? (
                                <span className="shrink-0 text-sm font-medium text-[var(--color-good)]">
                                  Adquirida
                                </span>
                              ) : available ? (
                                <Button
                                  variant="primary"
                                  onClick={() => unlockSkill(skill.id)}
                                  disabled={isBusy}
                                  title={skillDisabledReason}
                                  className="shrink-0 text-sm"
                                >
                                  Estudar/Destravar
                                  {cost !== undefined ? ` — ${formatMoney(cost)}` : ''}
                                </Button>
                              ) : (
                                <span className="shrink-0 text-xs font-medium uppercase tracking-wide text-[var(--color-muted)]">
                                  Bloqueada
                                </span>
                              )}
                            </div>

                            {!unlocked && missing.length > 0 && (
                              <ul className="mt-3 space-y-1 border-t border-[var(--color-edge)] pt-3">
                                {missing.map((reason) => (
                                  <li key={reason} className="text-xs text-[var(--color-muted)]">
                                    • {reason}
                                  </li>
                                ))}
                              </ul>
                            )}
                          </li>
                        )
                      })}
                    </ul>
                  </div>
                )
              })}
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}
