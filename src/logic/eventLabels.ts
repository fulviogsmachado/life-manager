import type { CareerEventType } from '../types'

export function getEventTypeLabel(type: CareerEventType): string {
  const labels: Record<CareerEventType, string> = {
    hired: 'Contratação',
    fired: 'Demissão',
    course_completed: 'Curso concluído',
    offer: 'Proposta',
    board_meeting: 'Diretoria',
    side_job: 'Bico',
    match: 'Partida',
  }

  return labels[type]
}
