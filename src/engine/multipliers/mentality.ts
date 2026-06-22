import type { AttributeKey } from '../attributes'
import type { ActionContext, Mentality, PassType } from '../types'

/**
 * Multiplicador_Mentalidade (seção 4.1).
 *
 * Modifica o ATRIBUTO EFETIVO durante a ação (nunca o atributo base).
 * Regra: penalidade defensiva sempre acompanha ganho ofensivo. Usar multiplicador.
 *
 * Mapeamentos de conceito → atributo base:
 *   Criatividade → vision · Interceptação → anticipation · Mov. ofensiva → offTheBall
 *   Passe vertical/curto → passing (diferenciado por passType)
 */

interface MentalityModifier {
  attr: AttributeKey
  delta: number
  /** Se presente, só aplica quando o contexto da ação casa. */
  when?: { passType?: PassType; offensive?: boolean; defensive?: boolean }
}

const MENTALITY_MODIFIERS: Record<Mentality, MentalityModifier[]> = {
  very_defensive: [
    { attr: 'positioning', delta: 0.15 },
    { attr: 'marking', delta: 0.15 },
    { attr: 'anticipation', delta: 0.12 }, // interceptação
    { attr: 'concentration', delta: 0.1 },
    { attr: 'tackling', delta: 0.1 },
    { attr: 'finishing', delta: -0.15 },
    { attr: 'dribbling', delta: -0.12 },
    { attr: 'vision', delta: -0.1 }, // criatividade
    { attr: 'passing', delta: -0.08, when: { passType: 'vertical' } },
    { attr: 'offTheBall', delta: -0.1 },
  ],
  defensive: [
    { attr: 'positioning', delta: 0.12 },
    { attr: 'marking', delta: 0.1 },
    { attr: 'concentration', delta: 0.08 },
    { attr: 'tackling', delta: 0.08 },
    { attr: 'passing', delta: 0.05, when: { passType: 'short' } },
    { attr: 'finishing', delta: -0.1 },
    { attr: 'dribbling', delta: -0.08 },
    { attr: 'vision', delta: -0.08 },
    { attr: 'offTheBall', delta: -0.07 },
  ],
  cautious: [
    { attr: 'positioning', delta: 0.08 },
    { attr: 'decisions', delta: 0.06 },
    { attr: 'concentration', delta: 0.06 },
    { attr: 'passing', delta: 0.05, when: { passType: 'short' } },
    { attr: 'finishing', delta: -0.06 },
    { attr: 'dribbling', delta: -0.05 },
    { attr: 'vision', delta: -0.05 },
    { attr: 'offTheBall', delta: -0.05 },
  ],
  balanced: [],
  positive: [
    { attr: 'passing', delta: 0.08, when: { passType: 'vertical' } },
    { attr: 'offTheBall', delta: 0.08 },
    { attr: 'vision', delta: 0.08 },
    { attr: 'finishing', delta: 0.05 },
    { attr: 'dribbling', delta: 0.05 },
    { attr: 'marking', delta: -0.05 },
    { attr: 'positioning', delta: -0.05 },
    { attr: 'anticipation', delta: -0.05 }, // interceptação
  ],
  attacking: [
    { attr: 'finishing', delta: 0.12 },
    { attr: 'offTheBall', delta: 0.12 },
    { attr: 'vision', delta: 0.1 },
    { attr: 'passing', delta: 0.1, when: { passType: 'vertical' } },
    { attr: 'dribbling', delta: 0.1 },
    { attr: 'decisions', delta: 0.08, when: { offensive: true } },
    { attr: 'positioning', delta: -0.1 },
    { attr: 'marking', delta: -0.1 },
    { attr: 'concentration', delta: -0.08 },
    { attr: 'stamina', delta: -0.08 }, // eficácia da resistência (ou +consumo)
  ],
  very_attacking: [
    { attr: 'finishing', delta: 0.18 },
    { attr: 'offTheBall', delta: 0.15 },
    { attr: 'vision', delta: 0.15 },
    { attr: 'dribbling', delta: 0.15 },
    { attr: 'passing', delta: 0.15, when: { passType: 'vertical' } },
    { attr: 'decisions', delta: 0.12, when: { offensive: true } },
    { attr: 'positioning', delta: -0.15 },
    { attr: 'marking', delta: -0.15 },
    { attr: 'anticipation', delta: -0.12 }, // interceptação
    { attr: 'concentration', delta: -0.1 },
    { attr: 'stamina', delta: -0.12 },
  ],
}

function conditionMatches(modifier: MentalityModifier, ctx: ActionContext): boolean {
  const when = modifier.when
  if (!when) return true
  if (when.passType && ctx.passType !== when.passType) return false
  if (when.offensive && !ctx.offensive) return false
  if (when.defensive && !ctx.defensive) return false
  return true
}

export function mentalityMultiplier(
  attribute: AttributeKey,
  mentality: Mentality,
  ctx: ActionContext = {},
): number {
  const total = MENTALITY_MODIFIERS[mentality]
    .filter((mod) => mod.attr === attribute && conditionMatches(mod, ctx))
    .reduce((sum, mod) => sum + mod.delta, 0)
  return 1 + total
}
