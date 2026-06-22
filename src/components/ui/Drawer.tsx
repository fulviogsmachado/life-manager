import { useEffect, type ReactNode } from 'react'
import { X } from 'lucide-react'
import { cn } from '../../lib/utils'
import { Button } from '../ui/shadcn/button'

export interface DrawerProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title?: string
  children: ReactNode
  className?: string
}

export function Drawer({ open, onOpenChange, title, children, className }: DrawerProps) {
  useEffect(() => {
    if (!open) return

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onOpenChange(false)
    }

    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKeyDown)

    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [open, onOpenChange])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="presentation">
      <button
        type="button"
        className="absolute inset-0 bg-black/60 backdrop-blur-[2px]"
        aria-label="Fechar painel"
        onClick={() => onOpenChange(false)}
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label={title ?? 'Painel lateral'}
        className={cn(
          'relative flex h-full w-full max-w-md flex-col border-l border-[var(--color-edge)] bg-[var(--color-panel)] shadow-2xl',
          className,
        )}
      >
        {title && (
          <div className="flex items-center justify-between border-b border-[var(--color-edge)] px-5 py-4">
            <h2 className="type-section-title normal-case tracking-normal text-[var(--color-ink)]">{title}</h2>
            <Button type="button" variant="ghost" size="icon" onClick={() => onOpenChange(false)} aria-label="Fechar">
              <X className="size-5" />
            </Button>
          </div>
        )}
        {children}
      </aside>
    </div>
  )
}
