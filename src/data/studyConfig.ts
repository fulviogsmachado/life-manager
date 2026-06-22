/** Custo base em dinheiro por +1 em um atributo. */
export const ATTRIBUTE_STUDY_COST = 2000

/** Tempo em semanas por +1 em um atributo (integração com relógio no Prompt 4). */
export const ATTRIBUTE_STUDY_WEEKS = 2

/** Teto absoluto de qualquer atributo fora da criação. */
export const MAX_ATTRIBUTE = 20

/**
 * Custo crescente conforme o atributo sobe: níveis altos exigem mais investimento.
 * Fórmula: base fixa + (valor atual × 200).
 */
export function attributeStudyCost(currentValue: number): number {
  return ATTRIBUTE_STUDY_COST + currentValue * 200
}
