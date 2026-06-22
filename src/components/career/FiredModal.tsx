import { AlertTriangle } from 'lucide-react'
import { useGameStore } from '../../stores/gameStore'
import { Button } from '../ui/Button'

export function FiredModal() {
  const showFiredModal = useGameStore((state) => state.showFiredModal)
  const dismissFiredModal = useGameStore((state) => state.dismissFiredModal)

  if (!showFiredModal) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4 py-8">
      <div className="w-full max-w-md rounded-lg border border-[var(--color-bad)]/40 bg-[var(--color-panel)] p-6 shadow-xl">
        <div className="mb-4 inline-flex items-center gap-2 text-[var(--color-bad)]">
          <AlertTriangle className="size-5" aria-hidden />
          <h2 className="text-lg font-semibold">Você foi demitido</h2>
        </div>

        <p className="text-sm text-[var(--color-muted)]">
          A diretoria perdeu a confiança após uma sequência de maus resultados. Você está
          desempregado — sem salário, mas com despesas pessoais em dia. Aceite bicos ou aguarde
          novas propostas ao avançar o tempo.
        </p>

        <Button variant="secondary" className="mt-6 w-full" onClick={() => dismissFiredModal()}>
          Entendi
        </Button>
      </div>
    </div>
  )
}
