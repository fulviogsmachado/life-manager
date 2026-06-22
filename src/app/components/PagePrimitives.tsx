import { cn, formatCurrency } from '../../lib/utils'
import { Badge } from '../../components/ui/shadcn/badge'
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/shadcn/card'
import { Progress } from '../../components/ui/shadcn/progress'

interface StatCardProps {
  label: string
  value: React.ReactNode
  hint?: string
  progress?: number
  variant?: 'default' | 'success' | 'warning'
}

export function StatCard({ label, value, hint, progress, variant = 'default' }: StatCardProps) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-[var(--color-muted)]">{label}</CardTitle>
      </CardHeader>
      <CardContent>
        <p
          className={cn(
            'type-stat-lg',
            variant === 'success' && 'text-[var(--color-good)]',
            variant === 'warning' && 'text-[var(--color-warn)]',
          )}
        >
          {value}
        </p>
        {hint && <p className="type-caption mt-1 text-[var(--color-muted)]">{hint}</p>}
        {progress !== undefined && <Progress value={progress} className="mt-3" />}
      </CardContent>
    </Card>
  )
}

export function PageHeader({
  title,
  subtitle,
  actions,
}: {
  title: string
  subtitle?: string
  actions?: React.ReactNode
}) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--color-edge)] px-6 py-5 md:px-8">
      <div>
        <p className="type-eyebrow text-[var(--color-brand)]">Life Manager</p>
        <h1 className="type-page-title mt-1">{title}</h1>
        {subtitle && <p className="type-page-subtitle mt-1 text-[var(--color-muted)]">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  )
}

export function FormBadge({ result }: { result: string }) {
  const variant =
    result === 'V' ? 'success' : result === 'E' ? 'warning' : result === 'D' ? 'destructive' : 'secondary'
  return (
    <Badge variant={variant} className="size-7 justify-center rounded-md p-0 font-bold">
      {result}
    </Badge>
  )
}

export function MoraleBar({ value }: { value: number }) {
  const color =
    value >= 80 ? 'var(--color-good)' : value >= 50 ? 'var(--color-brand)' : 'var(--color-bad)'
  return (
    <div className="flex items-center gap-2">
      <div className="h-1.5 w-16 overflow-hidden rounded-full bg-[var(--color-app)]">
        <div className="h-full rounded-full" style={{ width: `${value}%`, background: color }} />
      </div>
      <span className="type-caption tabular-nums text-[var(--color-muted)]">{value}</span>
    </div>
  )
}

export function MoneyText({ value }: { value: number }) {
  return <span className="tabular-nums font-medium text-[var(--color-good)]">{formatCurrency(value)}</span>
}

export function PitchMini({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'tactics-pitch relative aspect-[68/105] w-full overflow-hidden rounded-lg border border-[var(--color-edge)]',
        className,
      )}
    >
      <div className="absolute inset-x-[12%] top-1/2 h-px -translate-y-1/2 bg-white/20" />
      <div className="absolute left-1/2 top-1/2 size-[22%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/20" />
      <div className="absolute inset-x-[28%] top-0 h-[16%] border border-t-0 border-white/20" />
      <div className="absolute inset-x-[28%] bottom-0 h-[16%] border border-b-0 border-white/20" />
    </div>
  )
}
