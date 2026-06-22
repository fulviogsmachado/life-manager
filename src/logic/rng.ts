/**
 * Gerador pseudoaleatório com seed fixa (mulberry32).
 * Permite reproduzir e depurar partidas com a mesma seed.
 */
export type RngState = () => number

export function createRng(seed: number): RngState {
  let state = seed >>> 0

  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = state
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function randomFloat(rng: RngState): number {
  return rng()
}

export function randomInt(rng: RngState, min: number, max: number): number {
  return min + Math.floor(rng() * (max - min + 1))
}

/** Amostra de Poisson via método clássico (Knuth). */
export function poissonSample(rng: RngState, lambda: number): number {
  const limit = Math.exp(-lambda)
  let count = 0
  let product = 1

  do {
    count += 1
    product *= rng()
  } while (product > limit)

  return count - 1
}

export function hashMatchSeed(day: number, homeClubId: string, awayClubId: string): number {
  let hash = day * 997

  for (const char of `${homeClubId}:${awayClubId}`) {
    hash = Math.imul(hash ^ char.charCodeAt(0), 2654435761)
  }

  return hash >>> 0
}
