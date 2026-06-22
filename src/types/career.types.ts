export type CareerEventType =
  | 'hired'
  | 'fired'
  | 'course_completed'
  | 'offer'
  | 'board_meeting'
  | 'side_job'
  | 'match'

export interface CareerEvent {
  id: string
  type: CareerEventType
  /** Dia absoluto do jogo */
  day: number
  /** Descrição do evento em PT-BR */
  description: string
}
