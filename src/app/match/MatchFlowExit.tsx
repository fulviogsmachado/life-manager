import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { Button } from '../../components/ui/shadcn/button'
import { getMatchFlowExitMessage } from './matchFlowNavigation'
import { useMatchFlowStore } from './matchFlowStore'

export function MatchFlowExit() {
  const navigate = useNavigate()
  const phase = useMatchFlowStore((s) => s.phase)
  const setRedirectNotice = useMatchFlowStore((s) => s.setRedirectNotice)
  const [confirming, setConfirming] = useState(false)

  const exitMessage = getMatchFlowExitMessage(phase)
  const needsConfirm = phase === 'live'

  const leaveFlow = () => {
    setConfirming(false)
    navigate('/')
  }

  const handleExitClick = () => {
    if (needsConfirm) {
      setConfirming(true)
      return
    }

    if (exitMessage) {
      setRedirectNotice(exitMessage)
    }
    leaveFlow()
  }

  if (confirming) {
    return (
      <div className="flex flex-wrap items-center justify-end gap-2">
        <span className="type-caption max-w-[14rem] text-right text-[var(--color-muted)] sm:max-w-none">
          Sair e salvar progresso?
        </span>
        <Button size="sm" variant="ghost" onClick={() => setConfirming(false)}>
          Cancelar
        </Button>
        <Button size="sm" variant="outline" onClick={leaveFlow}>
          Sair
        </Button>
      </div>
    )
  }

  return (
    <Button size="sm" variant="ghost" className="shrink-0 gap-1.5" onClick={handleExitClick}>
      <ArrowLeft className="size-4" aria-hidden />
      Sair
    </Button>
  )
}
