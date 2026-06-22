export type Division = 'serie_a'

export interface League {
  id: string
  name: string
  division: Division
  /** País da liga; padrão BR no MVP */
  country: string
}
