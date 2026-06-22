/**
 * Demo executável do motor (prova de funcionamento).
 * Rodar:  npx tsx src/engine/demo.ts
 */
import { ALL_ATTRIBUTES, type PlayerAttributes } from './attributes'
import { effectiveAttributeBreakdown, type SimPlayer } from './effectiveAttribute'
import { runDeepMatchSimulation } from './simulation/eventEngine'
import { createRng } from '../logic/rng'
import type { MatchContext, TeamTactics } from './types'

function attrs(overrides: Partial<PlayerAttributes>): PlayerAttributes {
  const base = Object.fromEntries(ALL_ATTRIBUTES.map((k) => [k, 60])) as PlayerAttributes
  return { ...base, ...overrides }
}

const playmaker: SimPlayer = {
  id: 'p1',
  name: 'Meia Criador',
  role: 'midfielder',
  attributes: attrs({ passing: 85, vision: 88, decisions: 82, composure: 80, technique: 84 }),
  state: { energy: 90, morale: 85 },
  injuryHistory: 'none',
}

const tiredPlaymaker: SimPlayer = {
  ...playmaker,
  name: 'Meia Criador (cansado, moral baixa)',
  state: { energy: 35, morale: 25 },
}

const marker: SimPlayer = {
  id: 'd1',
  name: 'Volante Marcador',
  role: 'defensive_midfielder',
  attributes: attrs({ anticipation: 80, positioning: 82, concentration: 78, tackling: 84, marking: 83 }),
  state: { energy: 85, morale: 70 },
  injuryHistory: 'none',
}

const tactics: TeamTactics = { playStyle: 'tiki_taka', mentality: 'positive' }

const context: MatchContext = {
  pressure: 'normal',
  score: 'draw',
  minute: 30,
  opponentQuality: 'equivalent',
  venue: 'home',
  weather: 'clear',
  poorPitch: false,
}

console.log('=== Atributo Efetivo: Passe (Meia Criador, tiki-taka, mentalidade positiva) ===')
const fresh = effectiveAttributeBreakdown('passing', playmaker, tactics, context, {
  passType: 'vertical',
  offensive: true,
})
console.log('  fresco/confiante:', fresh)

const tired = effectiveAttributeBreakdown('passing', tiredPlaymaker, tactics, context, {
  passType: 'vertical',
  offensive: true,
})
console.log('  cansado+moral baixa:', tired)

console.log('\n=== Simulação profunda (20 ticks, seed 42) ===')
const deep = runDeepMatchSimulation(
  { matchId: 'demo', homeClubId: 'home', awayClubId: 'away', seed: 42 },
  {
    fromMinute: 1,
    homePlayers: [playmaker, marker],
    awayPlayers: [marker, { ...playmaker, id: 'a2', name: 'Atacante', role: 'forward' }],
    homeLineupIds: new Set(['p1', 'd1']),
    awayLineupIds: new Set(['d1', 'a2']),
    homeTactics: { playStyle: 'tiki_taka', mentality: 'positive', formationId: '4-3-3' },
    awayTactics: { playStyle: 'gegenpressing', mentality: 'balanced', formationId: '4-4-2' },
    rng: createRng(42),
    maxMinute: 15,
  },
)
console.log('  placar:', deep.finalState.score)
console.log('  eventos:', deep.events.filter((e) => e.type === 'goal' || e.type === 'shot').length)
console.log('  stats:', deep.stats)
