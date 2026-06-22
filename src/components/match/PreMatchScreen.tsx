import { Lightbulb, Shield } from 'lucide-react'
import type { FormationId } from '../../data/formations'
import { generatePreMatchTips } from '../../logic/matchTips'
import { useMatchStore } from '../../stores/matchStore'
import { Button } from '../ui/Button'
import { Card } from '../ui/Card'
import { FormationPitch } from './FormationPitch'
import { AssistantTipsPanel, MatchScreenShell } from './MatchScreenPanels'
import { PreMatchTacticsGrid } from './MatchTacticsPanel'

export function PreMatchScreen() {
  const session = useMatchStore((state) => state.session)
  const currentTactics = useMatchStore((state) => state.currentTactics)
  const autoFilled = session?.autoFilled ?? false
  const setPreMatchFormation = useMatchStore((state) => state.setPreMatchFormation)
  const updatePreMatchTactics = useMatchStore((state) => state.updatePreMatchTactics)
  const getCoachEffectiveStrength = useMatchStore((state) => state.getCoachEffectiveStrength)
  const startLive = useMatchStore((state) => state.startLive)
  const coachLineup = useMatchStore((state) => state.coachLineup)

  if (!session) return null

  const tips = generatePreMatchTips({
    opponentClubId: session.opponentClubId,
    coach: session.coach,
    isCoachHome: session.isCoachHome,
    coachTactics: currentTactics,
  })

  const baseStrength = session.isCoachHome ? session.baseHomeStrength : session.baseAwayStrength

  return (
    <MatchScreenShell>
      <header className="mb-2 shrink-0">
        <h1 className="text-lg font-semibold sm:text-xl">Pré-partida</h1>
        <p className="text-xs text-[var(--color-muted)] sm:text-sm">
          Ajuste a tática antes do apito inicial.
        </p>
      </header>

      {autoFilled && (
        <Card className="mb-2 shrink-0 border-[var(--color-warn)]/40 bg-[var(--color-warn)]/10 p-3">
          <p className="text-xs text-[var(--color-warn)] sm:text-sm">
            Escalação incompleta — preenchida automaticamente. Revise os titulares abaixo.
          </p>
        </Card>
      )}

      <div className="grid min-h-0 flex-1 grid-cols-1 gap-2 lg:grid-cols-[1.2fr_2.8fr_1fr]">
        <Card className="flex min-h-0 flex-col overflow-hidden p-3">
          <h2 className="mb-2 shrink-0 text-[10px] font-semibold uppercase text-[var(--color-muted)]">
            Formação em campo
          </h2>
          <div className="min-h-0 flex-1">
            <FormationPitch
              formationId={currentTactics.formation}
              lineup={coachLineup}
              squad={session.squad}
            />
          </div>
          <p className="mt-2 shrink-0 text-center text-xs sm:text-sm">
            Força:{' '}
            <span className="font-semibold text-[var(--color-brand)]">
              {getCoachEffectiveStrength()}
            </span>
            <span className="text-[var(--color-muted)]"> (base {baseStrength})</span>
          </p>
        </Card>

        <PreMatchTacticsGrid
          tactics={currentTactics}
          onFormationChange={(formation: FormationId) => setPreMatchFormation(formation)}
          onPlayStyleChange={(playStyle) => updatePreMatchTactics({ playStyle })}
          onMarkingStyleChange={(markingStyle) => updatePreMatchTactics({ markingStyle })}
          onDefensiveLineChange={(defensiveLine) => updatePreMatchTactics({ defensiveLine })}
        />

        <AssistantTipsPanel tips={tips} />
      </div>

      <Card className="mt-2 flex shrink-0 flex-wrap items-center justify-between gap-3 p-3">
        <div className="inline-flex items-center gap-2 text-xs text-[var(--color-muted)]">
          <Lightbulb className="size-4 text-[var(--color-brand)]" aria-hidden />
          Revise dicas e tática antes de iniciar
        </div>
        <Button variant="primary" onClick={() => startLive()}>
          <Shield className="size-4" aria-hidden />
          Iniciar partida
        </Button>
      </Card>
    </MatchScreenShell>
  )
}
