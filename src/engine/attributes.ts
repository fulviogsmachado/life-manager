/**
 * Atributos base do jogador (escala 1–100), conforme seção 2 da especificação.
 *
 * São a "identidade base" — capacidade bruta e fixa, que muda lentamente (ver
 * sistema de desenvolvimento). Durante a partida nunca são alterados: o que muda
 * é o ATRIBUTO EFETIVO (atributo base × multiplicadores) calculado por ação.
 */

export type PhysicalAttribute =
  | 'pace' // Velocidade
  | 'acceleration' // Aceleração
  | 'stamina' // Resistência
  | 'strength' // Força
  | 'balance' // Equilíbrio
  | 'agility' // Agilidade
  | 'jumping' // Impulsão

export type TechnicalAttribute =
  | 'passing' // Passe
  | 'firstTouch' // Primeiro Toque
  | 'dribbling' // Finta (Drible)
  | 'finishing' // Finalização
  | 'tackling' // Desarme
  | 'marking' // Marcação
  | 'crossing' // Cruzamento
  | 'technique' // Técnica

export type MentalAttribute =
  | 'decisions' // Decisão
  | 'positioning' // Posicionamento (defensivo)
  | 'offTheBall' // Sem Bola (ofensivo)
  | 'vision' // Visão de Jogo
  | 'composure' // Compostura
  | 'anticipation' // Antecipação
  | 'teamwork' // Trabalho de Equipa
  | 'workRate' // Índice de Trabalho
  | 'concentration' // Concentração
  | 'aggression' // Agressividade

export type AttributeKey = PhysicalAttribute | TechnicalAttribute | MentalAttribute

/** Camada do atributo — define a sensibilidade à energia (seção 4.3). */
export type AttributeLayer = 'physical' | 'technical' | 'mental'

export type PlayerAttributes = Record<AttributeKey, number>

export const PHYSICAL_ATTRIBUTES: PhysicalAttribute[] = [
  'pace',
  'acceleration',
  'stamina',
  'strength',
  'balance',
  'agility',
  'jumping',
]

export const TECHNICAL_ATTRIBUTES: TechnicalAttribute[] = [
  'passing',
  'firstTouch',
  'dribbling',
  'finishing',
  'tackling',
  'marking',
  'crossing',
  'technique',
]

export const MENTAL_ATTRIBUTES: MentalAttribute[] = [
  'decisions',
  'positioning',
  'offTheBall',
  'vision',
  'composure',
  'anticipation',
  'teamwork',
  'workRate',
  'concentration',
  'aggression',
]

export const ALL_ATTRIBUTES: AttributeKey[] = [
  ...PHYSICAL_ATTRIBUTES,
  ...TECHNICAL_ATTRIBUTES,
  ...MENTAL_ATTRIBUTES,
]

export const ATTRIBUTE_LAYER: Record<AttributeKey, AttributeLayer> = {
  pace: 'physical',
  acceleration: 'physical',
  stamina: 'physical',
  strength: 'physical',
  balance: 'physical',
  agility: 'physical',
  jumping: 'physical',
  passing: 'technical',
  firstTouch: 'technical',
  dribbling: 'technical',
  finishing: 'technical',
  tackling: 'technical',
  marking: 'technical',
  crossing: 'technical',
  technique: 'technical',
  decisions: 'mental',
  positioning: 'mental',
  offTheBall: 'mental',
  vision: 'mental',
  composure: 'mental',
  anticipation: 'mental',
  teamwork: 'mental',
  workRate: 'mental',
  concentration: 'mental',
  aggression: 'mental',
}

export const ATTRIBUTE_LABELS_PT: Record<AttributeKey, string> = {
  pace: 'Velocidade',
  acceleration: 'Aceleração',
  stamina: 'Resistência',
  strength: 'Força',
  balance: 'Equilíbrio',
  agility: 'Agilidade',
  jumping: 'Impulsão',
  passing: 'Passe',
  firstTouch: 'Primeiro Toque',
  dribbling: 'Drible',
  finishing: 'Finalização',
  tackling: 'Desarme',
  marking: 'Marcação',
  crossing: 'Cruzamento',
  technique: 'Técnica',
  decisions: 'Decisão',
  positioning: 'Posicionamento',
  offTheBall: 'Sem Bola',
  vision: 'Visão de Jogo',
  composure: 'Compostura',
  anticipation: 'Antecipação',
  teamwork: 'Trabalho de Equipa',
  workRate: 'Índice de Trabalho',
  concentration: 'Concentração',
  aggression: 'Agressividade',
}

/**
 * Mapeamento de "conceitos" da especificação para atributos base.
 *
 * Os multiplicadores citam conceitos que não são atributos base (ex.: "Criatividade",
 * "Interceptação", "Passe vertical/curto"). Aqui ficam as decisões de modelagem:
 * - Criatividade  → vision (+ flair representado por technique no contexto da ação)
 * - Interceptação → anticipation (a AÇÃO de interceptar usa anticipation/positioning)
 * - Passe vertical/curto/longo → passing, diferenciado pelo `passType` do contexto da ação
 * - Movimentação ofensiva (Sem Bola) → offTheBall
 * - Controle de Bola → firstTouch
 */
export const CONCEPT_TO_ATTRIBUTE = {
  creativity: 'vision',
  interception: 'anticipation',
  ballControl: 'firstTouch',
  offensiveMovement: 'offTheBall',
} as const

export function clampAttribute(value: number): number {
  return Math.max(1, Math.min(100, value))
}
