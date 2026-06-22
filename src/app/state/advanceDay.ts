import type { GameDecision } from './decisions.types'
import type { AdvanceDayResult, GameWorldState, InboxMessage } from './gameDay.types'
import { mockDynamicDecisionTemplates } from '../../mocks/decisions'
import {
  addCalendarDay,
  clamp,
  formatDateLabel,
  formatShortDate,
  randomInt,
} from './dateUtils'

const NARRATIVE_POOL: string[][] = [
  [
    'Treino tático focado em transição rápida após recuperação de bola.',
    'Henrik Svendsen liderou a sessão e elogiou a intensidade do grupo.',
    'Staff médico monitora carga de dois jogadores com fadiga leve.',
  ],
  [
    'Sessão de finalização no CT — taxa de acerto acima da média da temporada.',
    'Diretoria visitou o treino e reforçou meta de semi-final da copa.',
    'Imprensa local destacou a sequência invicta de cinco jogos.',
  ],
  [
    'Treino reduzido: elenco principal preservado para o próximo compromisso.',
    'Departamento de scouting enviou shortlist de três extremos jovens.',
    'Conversa informal com capitão sobre clima no vestiário — ambiente positivo.',
  ],
  [
    'Simulação de cobranças de falta e escanteios antes do adversário direto.',
    'Jovens do sub-20 treinaram com o grupo — um lateral chamou atenção.',
    'Comissão financeira aprovou pequeno bônus por resultado recente.',
  ],
  [
    'Dia de recuperação ativa após sequência de jogos exigentes.',
    'Fisioterapia reporta progresso em jogador com desconforto muscular.',
    'Agente solicitou reunião informal sobre interesse externo.',
  ],
]

const NEW_INBOX_POOL: Omit<InboxMessage, 'id' | 'date' | 'unread'>[] = [
  {
    from: 'Diretoria',
    subject: 'Atualização de objetivos trimestrais',
    preview: 'Metas revisadas: manter top 4 e avançar na copa nacional.',
    category: 'board',
  },
  {
    from: 'Chefe de Scouting',
    subject: 'Observação ao vivo confirmada',
    preview: 'Ala direito de 20 anos reforça interesse — relatório completo anexo.',
    category: 'scouting',
  },
  {
    from: 'Departamento Médico',
    subject: 'Relatório de carga semanal',
    preview: 'Média de distância percorrida estável. Nenhuma nova lesão.',
    category: 'medical',
  },
  {
    from: 'Assessoria',
    subject: 'Briefing pré-jogo disponível',
    preview: 'Union City FC tende a pressionar alto nos primeiros 15 minutos.',
    category: 'match',
  },
  {
    from: 'Agente',
    subject: 'Sondagem por Felipe Rocha',
    preview: 'Clube da Premier League pediu prazo extra para formalizar proposta.',
    category: 'transfer',
  },
  {
    from: 'Comissão técnica',
    subject: 'Sugestão de escalação alternativa',
    preview: 'Variante 4-2-3-1 com meia ofensivo mais recuado foi simulada.',
    category: 'match',
  },
]

const NEW_DECISION_POOL = mockDynamicDecisionTemplates

function createDynamicDecision(
  template: GameDecision,
  tickCount: number,
  day: number,
  month: number,
  year: number,
): GameDecision {
  return {
    ...template,
    id: `${template.id}-${tickCount}`,
    messageDate: formatShortDate(day, month, year),
    unread: true,
  }
}

function decrementDeadlineText(deadline: string): string {
  const gameMatch = deadline.match(/Jogo em (\d+) dias?/)
  if (gameMatch) {
    const days = Number(gameMatch[1])
    if (days <= 1) return 'Jogo hoje'
    if (days === 2) return 'Jogo amanhã'
    return `Jogo em ${days - 1} dias`
  }

  if (deadline === 'Expira amanhã') return 'Expira hoje'
  if (deadline === 'Expira hoje') return 'Expirado'

  const respondMatch = deadline.match(/Responder em (\d+) dias?/)
  if (respondMatch) {
    const days = Number(respondMatch[1])
    if (days <= 1) return 'Responder hoje'
    return `Responder em ${days - 1} dias`
  }

  const decideMatch = deadline.match(/Decidir em (\d+) dias?/)
  if (decideMatch) {
    const days = Number(decideMatch[1])
    if (days <= 1) return 'Decidir hoje'
    return `Decidir em ${days - 1} dias`
  }

  return deadline
}

function updateDecisions(
  decisions: GameDecision[],
  tickCount: number,
  day: number,
  month: number,
  year: number,
): GameDecision[] {
  const updated = decisions.map((decision) => ({
    ...decision,
    deadline: decrementDeadlineText(decision.deadline),
  }))

  if (tickCount % 3 === 0) {
    const template = NEW_DECISION_POOL[tickCount % NEW_DECISION_POOL.length]
    if (!updated.some((d) => d.id.startsWith(template.id))) {
      updated.unshift(createDynamicDecision(template, tickCount, day, month, year))
    }
  }

  return updated.slice(0, 6)
}

function pickNarrative(tickCount: number, dateLabel: string): string[] {
  const pool = NARRATIVE_POOL[tickCount % NARRATIVE_POOL.length]
  return [
    `Novo dia no clube — ${dateLabel.split(',')[0]}.`,
    ...pool,
    'Equipe administrativa processou pendências rotineiras sem incidentes.',
  ].slice(0, 3)
}

function simulateKpis(world: GameWorldState, daysUntilMatch: number) {
  const moraleDelta = randomInt(-3, 4)
  const fitnessDelta = randomInt(-2, 3)
  const boardDelta = randomInt(-2, 3)
  const balanceDelta = randomInt(-80_000, 120_000)

  const squadMorale = clamp(world.kpis.squadMorale + moraleDelta, 45, 99)
  const avgFitness = clamp(world.kpis.avgFitness + fitnessDelta, 70, 99)
  const boardConfidence = clamp(world.kpis.boardConfidence + boardDelta, 40, 95)

  return {
    ...world.kpis,
    squadMorale,
    moraleDelta,
    avgFitness,
    fitnessDelta,
    boardConfidence,
    boardDelta,
    balance: world.kpis.balance + balanceDelta,
    nextMatchInDays: daysUntilMatch,
    injuries: clamp(world.kpis.injuries + (Math.random() > 0.85 ? 1 : 0), 0, 5),
  }
}

function buildNextMilestone(
  world: GameWorldState,
  daysUntilMatch: number,
  tickCount: number,
): GameWorldState['nextMilestone'] {
  if (daysUntilMatch <= 0) {
    return {
      type: 'match',
      headline: 'Partida hoje — Union City FC',
      detail: 'Liga Nacional · preparação final antes do apito inicial',
      daysUntil: 0,
    }
  }

  const urgentTransfer = world.decisions.find((d) => d.id.startsWith('d2'))
  if (urgentTransfer && (urgentTransfer.deadline === 'Expira hoje' || tickCount % 5 === 2)) {
    return {
      type: 'deadline',
      headline: 'Prazo de transferência',
      detail: urgentTransfer.context,
      daysUntil: urgentTransfer.deadline === 'Expira hoje' ? 0 : 1,
    }
  }

  if (tickCount % 4 === 0) {
    return {
      type: 'event',
      headline: 'Reunião de diretoria',
      detail: 'Balanco mensal e revisão de objetivos da temporada',
      daysUntil: 2,
    }
  }

  return {
    type: 'match',
    headline: `Liga Nacional — ${world.nextMatch.awayClub}`,
    detail:
      daysUntilMatch === 1
        ? 'Partida amanhã · últimos ajustes táticos'
        : `Partida em ${daysUntilMatch} dias · ${world.nextMatch.prediction.toLowerCase()}`,
    daysUntil: daysUntilMatch,
  }
}

function createInboxMessage(
  template: (typeof NEW_INBOX_POOL)[number],
  day: number,
  month: number,
  year: number,
  tickCount: number,
): InboxMessage {
  return {
    ...template,
    id: `inbox-${tickCount}-${template.category}`,
    date: formatShortDate(day, month, year),
    unread: true,
  }
}

/** Avança o mundo simulado em um dia — função pura, pronta para swap por API. */
export function advanceDaySimulation(world: GameWorldState, tickCount: number): AdvanceDayResult {
  const nextDate = addCalendarDay(world.date.day, world.date.month, world.date.year)
  const dateLabel = formatDateLabel(nextDate.day, nextDate.month, nextDate.year)

  const daysUntilMatch = Math.max(0, world.nextMatch.daysUntil - 1)
  const nextMatch = {
    ...world.nextMatch,
    daysUntil: daysUntilMatch,
  }

  const decisions = updateDecisions(world.decisions, tickCount, nextDate.day, nextDate.month, nextDate.year)
  const narrative = pickNarrative(tickCount, dateLabel)

  const inboxTemplate = NEW_INBOX_POOL[tickCount % NEW_INBOX_POOL.length]
  const newMiscMessages =
    tickCount % 2 === 0
      ? [
          createInboxMessage(inboxTemplate, nextDate.day, nextDate.month, nextDate.year, tickCount),
        ]
      : []

  const inboxMessages = [...newMiscMessages, ...world.inboxMessages.map((m) => ({ ...m }))]

  const kpis = simulateKpis(world, daysUntilMatch)
  const nextMilestone = buildNextMilestone({ ...world, decisions }, daysUntilMatch, tickCount)

  const newDecisionCount = Math.max(0, decisions.length - world.decisions.length)
  const newMessageCount = newDecisionCount + newMiscMessages.length

  const toastParts = [`Dia avançado para ${formatShortDate(nextDate.day, nextDate.month, nextDate.year)}`]
  if (newMessageCount > 0) toastParts.push(`${newMessageCount} nova(s) mensagem(ns)`)
  if (newDecisionCount > 0) toastParts.push(`${newDecisionCount} nova(s) decisão(ões)`)
  if (daysUntilMatch === 0) toastParts.push('Partida hoje!')

  return {
    world: {
      date: { ...world.date, ...nextDate },
      daySummary: { dateLabel, narrative },
      decisions,
      nextMatch,
      nextMilestone,
      kpis,
      inboxMessages,
    },
    toastMessage: toastParts.join(' · '),
    newMessageCount,
    newDecisionCount,
  }
}
