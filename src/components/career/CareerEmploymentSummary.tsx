import { Briefcase } from 'lucide-react'
import { getOpponentIdFromMatch } from '../../data/schedule'
import { CLUB_SIZE_LABELS } from '../../data/contracts'
import { getClubDisplayName } from '../../logic/opponentTeam'
import { formatMoney } from '../../logic/progression'
import { formatGameDate } from '../../logic/time'
import { useGameStore } from '../../stores/gameStore'
import { Bar, type BarTone } from '../ui/Bar'
import { Button } from '../ui/Button'
import { Card } from '../ui/Card'

function barToneForPercent(percent: number): BarTone {
  if (percent >= 60) return 'good'
  if (percent >= 30) return 'warn'
  return 'bad'
}

export function CareerEmploymentSummary() {
  const careerStatus = useGameStore((state) => state.careerStatus)
  const currentClub = useGameStore((state) => state.currentClub)
  const monthlySalary = useGameStore((state) => state.monthlySalary)
  const boardConfidence = useGameStore((state) => state.boardConfidence)
  const nextMatch = useGameStore((state) => state.nextMatch)
  const setActiveScreen = useGameStore((state) => state.setActiveScreen)

  if (careerStatus === 'employed' && currentClub) {
    const opponentId = nextMatch ? getOpponentIdFromMatch(nextMatch, currentClub.id) : null

    return (
      <Card className="mb-6">
        <h2 className="type-section-title text-[var(--color-muted)]">Situação profissional</h2>
        <p className="type-club-name mt-2">{currentClub.name}</p>
        <p className="mt-1 text-sm text-[var(--color-muted)]">
          Porte: {CLUB_SIZE_LABELS[currentClub.size]}
        </p>
        <p className="text-sm text-[var(--color-good)]">
          Salário mensal: {formatMoney(monthlySalary)}
        </p>
        {nextMatch && opponentId && (
          <p className="mt-2 text-sm text-[var(--color-brand)]">
            Próximo jogo: {getClubDisplayName(opponentId)} em {formatGameDate(nextMatch.day)}
          </p>
        )}
        <div className="mt-4">
          <Bar
            label="Confiança da diretoria"
            value={boardConfidence}
            max={100}
            tone={barToneForPercent(boardConfidence)}
            showValue
          />
        </div>
        <div className="mt-4">
          <Button variant="secondary" onClick={() => setActiveScreen('squad')}>
            Ir para escalação
          </Button>
        </div>
      </Card>
    )
  }

  return (
    <Card className="mb-6">
      <div className="inline-flex items-center gap-2 text-[var(--color-bad)]">
        <Briefcase className="size-4" aria-hidden />
        <h2 className="type-section-title">Desempregado</h2>
      </div>
      <p className="mt-2 text-sm text-[var(--color-muted)]">
        Sem salário fixo. Propostas podem surgir ao avançar o tempo — confira a aba Propostas ou a
        Caixa de Entrada.
      </p>
      <div className="mt-4">
        <Button variant="secondary" onClick={() => setActiveScreen('inbox')}>
          Ver caixa de entrada
        </Button>
      </div>
    </Card>
  )
}
