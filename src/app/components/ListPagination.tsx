import { Button } from '../../components/ui/shadcn/button'

interface ListPaginationProps {
  page: number
  totalPages: number
  totalItems: number
  onPageChange: (page: number) => void
}

export function ListPagination({ page, totalPages, totalItems, onPageChange }: ListPaginationProps) {
  if (totalItems === 0) return null

  return (
    <div className="flex items-center justify-between border-t border-[var(--color-edge)] px-4 py-3 type-caption text-[var(--color-muted)]">
      <span>
        Página {page} de {totalPages} · {totalItems} itens
      </span>
      <div className="flex gap-2">
        <Button
          size="sm"
          variant="secondary"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          Anterior
        </Button>
        <Button
          size="sm"
          variant="secondary"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
        >
          Próxima
        </Button>
      </div>
    </div>
  )
}
