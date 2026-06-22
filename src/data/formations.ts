import type { Position } from '../types'

export type FormationId = '4-3-3' | '4-4-2'

export interface FormationSlot {
  position: Position
}

export interface Formation {
  id: FormationId
  name: string
  slots: FormationSlot[]
}

export const FORMATIONS: Formation[] = [
  {
    id: '4-3-3',
    name: '4-3-3',
    slots: [
      { position: 'goalkeeper' },
      { position: 'right_back' },
      { position: 'center_back' },
      { position: 'center_back' },
      { position: 'left_back' },
      { position: 'defensive_midfielder' },
      { position: 'central_midfielder' },
      { position: 'central_midfielder' },
      { position: 'right_winger' },
      { position: 'left_winger' },
      { position: 'striker' },
    ],
  },
  {
    id: '4-4-2',
    name: '4-4-2',
    slots: [
      { position: 'goalkeeper' },
      { position: 'right_back' },
      { position: 'center_back' },
      { position: 'center_back' },
      { position: 'left_back' },
      { position: 'right_winger' },
      { position: 'central_midfielder' },
      { position: 'central_midfielder' },
      { position: 'left_winger' },
      { position: 'striker' },
      { position: 'striker' },
    ],
  },
]

export function getFormationById(id: FormationId): Formation {
  const formation = FORMATIONS.find((entry) => entry.id === id)
  if (!formation) {
    throw new Error(`Formação não encontrada: ${id}`)
  }
  return formation
}

export function formationSkillId(formationId: FormationId): string {
  switch (formationId) {
    case '4-3-3':
      return 'formation_433'
    case '4-4-2':
      return 'formation_442'
  }
}
