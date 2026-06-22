/**
 * Script de auditoria estatística — roda N partidas e imprime médias.
 * Uso: npx tsx src/engine/balance/audit.ts
 */
import { ALL_ATTRIBUTES, type PlayerAttributes } from '../attributes'
import { defaultLiveTactics } from '../adapters/tacticsAdapter'
import { runDeepMatchSimulation } from '../simulation/eventEngine'
import type { SimPlayer } from '../effectiveAttribute'
import { createRng } from '../../logic/rng'

function attrs(overrides: Partial<PlayerAttributes>): PlayerAttributes {
  const base = Object.fromEntries(ALL_ATTRIBUTES.map((k) => [k, 65])) as PlayerAttributes
  return { ...base, ...overrides }
}

function makeTeam(prefix: string, n: number): SimPlayer[] {
  const roles = ['goalkeeper', 'defender', 'defender', 'fullback', 'fullback', 'defensive_midfielder', 'midfielder', 'midfielder', 'winger', 'forward'] as const
  return Array.from({ length: n }, (_, i) => ({
    id: `${prefix}${i}`,
    name: `${prefix} Player ${i}`,
    role: roles[i] ?? 'midfielder',
    attributes: attrs({ passing: 68, finishing: 65, tackling: 66, positioning: 67 }),
    state: { energy: 85, morale: 70 },
    injuryHistory: 'none' as const,
  }))
}

const MATCHES = 500

let totalGoals = 0
let totalShots = 0
let totalSOT = 0
let totalXG = 0
let totalPasses = 0
let totalPoss = 0
let over6 = 0
let over10 = 0

for (let m = 0; m < MATCHES; m += 1) {
  const seed = 1000 + m
  const home = makeTeam('h', 11)
  const away = makeTeam('a', 11)
  const homeIds = new Set(home.map((p) => p.id))
  const awayIds = new Set(away.map((p) => p.id))
  const rng = createRng(seed)

  const result = runDeepMatchSimulation(
    { matchId: `m${m}`, homeClubId: 'home', awayClubId: 'away', seed },
    {
      fromMinute: 1,
      homePlayers: home,
      awayPlayers: away,
      homeLineupIds: homeIds,
      awayLineupIds: awayIds,
      homeTactics: defaultLiveTactics('4-3-3'),
      awayTactics: defaultLiveTactics('4-4-2'),
      rng,
    },
  )

  const goals = result.finalState.score.home + result.finalState.score.away
  totalGoals += goals
  totalShots += result.stats.homeShots + result.stats.awayShots
  totalSOT += result.stats.homeShotsOnTarget + result.stats.awayShotsOnTarget
  totalXG += result.stats.homeXG + result.stats.awayXG
  totalPasses += result.stats.homePasses + result.stats.awayPasses
  totalPoss += result.stats.homePossessions + result.stats.awayPossessions
  if (goals >= 6) over6 += 1
  if (goals >= 10) over10 += 1
}

console.log(`\n=== Auditoria (${MATCHES} partidas) ===`)
console.log(`Gols médios:          ${(totalGoals / MATCHES).toFixed(2)}  (alvo: 2.4–3.2)`)
console.log(`Finalizações:         ${(totalShots / MATCHES).toFixed(1)}  (alvo: 20–30)`)
console.log(`Finaliz. no gol:      ${(totalSOT / MATCHES).toFixed(1)}  (alvo: 7–12)`)
console.log(`xG médio:             ${(totalXG / MATCHES).toFixed(2)}  (alvo: 2.0–3.4)`)
console.log(`Passes:               ${(totalPasses / MATCHES).toFixed(0)}  (alvo: 760–1040)`)
console.log(`Posses:               ${(totalPoss / MATCHES).toFixed(0)}  (alvo: 180–220)`)
console.log(`Placares 6+ gols:     ${((over6 / MATCHES) * 100).toFixed(1)}%  (alvo: ~12%)`)
console.log(`Placares 10+ gols:    ${((over10 / MATCHES) * 100).toFixed(2)}% (alvo: <1%)`)
