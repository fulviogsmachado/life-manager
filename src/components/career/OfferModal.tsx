import { Briefcase, X } from 'lucide-react'
import { CLUB_SIZE_LABELS, salaryForClub } from '../../data/contracts'
import { getLicenseLabel } from '../../logic/offers'
import { formatMoney } from '../../logic/progression'
import { useGameStore } from '../../stores/gameStore'
import { Button } from '../ui/Button'

export function OfferModal() {
  const pendingOffer = useGameStore((state) => state.pendingOffer)
  const acceptOffer = useGameStore((state) => state.acceptOffer)
  const declineOffer = useGameStore((state) => state.declineOffer)

  if (!pendingOffer) return null

  const monthlySalary = salaryForClub(pendingOffer)

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4 py-8">
      <div className="w-full max-w-md rounded-lg border border-[var(--color-edge)] bg-[var(--color-panel)] p-6 shadow-xl">
        <div className="mb-4 flex items-start justify-between gap-4">
          <div className="inline-flex items-center gap-2 text-[var(--color-brand)]">
            <Briefcase className="size-5" aria-hidden />
            <h2 className="text-lg font-semibold">Proposta de emprego</h2>
          </div>
          <button
            type="button"
            onClick={() => declineOffer()}
            className="rounded-md p-1 text-[var(--color-muted)] transition hover:bg-[var(--color-panel-2)] hover:text-[var(--color-ink)]"
            aria-label="Fechar"
          >
            <X className="size-5" />
          </button>
        </div>

        <div className="space-y-3 text-sm">
          <p>
            <span className="text-[var(--color-muted)]">Clube: </span>
            <span className="font-medium">{pendingOffer.name}</span>
          </p>
          <p>
            <span className="text-[var(--color-muted)]">Porte: </span>
            <span>{CLUB_SIZE_LABELS[pendingOffer.size]}</span>
          </p>
          <p>
            <span className="text-[var(--color-muted)]">Salário mensal: </span>
            <span className="text-[var(--color-good)]">{formatMoney(monthlySalary)}</span>
          </p>
          <p>
            <span className="text-[var(--color-muted)]">Licença exigida: </span>
            <span>{getLicenseLabel(pendingOffer.requiredLicenseId)}</span>
          </p>
        </div>

        <div className="mt-6 flex gap-3">
          <Button variant="secondary" className="flex-1" onClick={() => declineOffer()}>
            Recusar
          </Button>
          <Button variant="primary" className="flex-1" onClick={() => acceptOffer(pendingOffer.id)}>
            Aceitar
          </Button>
        </div>
      </div>
    </div>
  )
}
