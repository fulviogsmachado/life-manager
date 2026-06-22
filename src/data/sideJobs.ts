export interface SideJob {
  id: string
  /** Nome em PT-BR */
  name: string
  pay: number
  timeWeeks: number
}

export const SIDE_JOBS: SideJob[] = [
  {
    id: 'commentator',
    name: 'Comentarista de TV',
    pay: 4_000,
    timeWeeks: 2,
  },
  {
    id: 'columnist',
    name: 'Colunista esportivo',
    pay: 2_500,
    timeWeeks: 1,
  },
]

export function getSideJobById(id: string): SideJob | undefined {
  return SIDE_JOBS.find((job) => job.id === id)
}
