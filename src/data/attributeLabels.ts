import type { CoachAttributes } from '../types'

export const ATTRIBUTE_LABELS: Record<keyof CoachAttributes, string> = {
  tactics: 'Tática',
  leadership: 'Liderança',
  squadManagement: 'Gestão de Elenco',
  media: 'Mídia/Imprensa',
  finance: 'Finanças',
  languages: 'Idiomas',
}

export const ATTRIBUTE_KEYS = Object.keys(ATTRIBUTE_LABELS) as (keyof CoachAttributes)[]
