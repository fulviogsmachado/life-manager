import type { ButtonHTMLAttributes, ReactNode } from 'react'

type ButtonVariant = 'primary' | 'secondary' | 'danger'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode
  variant?: ButtonVariant
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'type-button border-[var(--color-brand)] bg-[var(--color-brand)] text-[var(--color-brand-container)] hover:bg-[var(--color-brand-bright)] hover:text-[var(--color-on-primary)]',
  secondary:
    'type-button-secondary border-[var(--color-edge)] bg-transparent text-[var(--color-ink)] hover:border-[var(--color-brand)]/40 hover:bg-[var(--color-brand)]/5',
  danger:
    'type-button-secondary border-[var(--color-bad)]/50 bg-[var(--color-bad)]/10 text-[var(--color-bad)] hover:bg-[var(--color-bad)]/20',
}

export function Button({
  children,
  variant = 'secondary',
  className = '',
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 rounded-md border px-4 py-2.5 transition disabled:cursor-not-allowed disabled:opacity-40 ${VARIANT_CLASSES[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}
