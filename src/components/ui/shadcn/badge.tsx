import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '../../../lib/utils'

const badgeVariants = cva(
  'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors',
  {
    variants: {
      variant: {
        default: 'border-transparent bg-[var(--color-brand)]/15 text-[var(--color-brand)]',
        secondary: 'border-[var(--color-edge)] bg-[var(--color-panel-2)] text-[var(--color-muted)]',
        success: 'border-transparent bg-[var(--color-good)]/15 text-[var(--color-good)]',
        warning: 'border-transparent bg-[var(--color-warn)]/15 text-[var(--color-warn)]',
        destructive: 'border-transparent bg-[var(--color-bad)]/15 text-[var(--color-bad)]',
        outline: 'border-[var(--color-edge)] text-[var(--color-muted)]',
      },
    },
    defaultVariants: { variant: 'default' },
  },
)

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />
}
