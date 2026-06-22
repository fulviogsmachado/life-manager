/** Dados mockados do fluxo de partida — sem backend. */

export type MatchFlowStage = 'pre' | 'live' | 'post'

export interface MockMatchFixture {
  competition: string
  date: string
  time: string
  venue: string
  homeClub: string
  homeShort: string
  awayClub: string
  awayShort: string
  homeStrength: number
  awayStrength: number
}

export interface MockLiveEvent {
  minute: number
  text: string
  type: 'goal' | 'chance' | 'card' | 'info'
  team: 'home' | 'away' | 'neutral'
}

export interface MockMatchResult {
  homeGoals: number
  awayGoals: number
  narrative: string
  homeShots: number
  awayShots: number
  possessionHome: number
  manOfTheMatch: string
  manOfTheMatchRating: number
}

export const mockMatchFixture: MockMatchFixture = {
  competition: 'Liga Nacional',
  date: '15/11/2026',
  time: '15:00',
  venue: 'Aurora Park',
  homeClub: 'FC Aurora',
  homeShort: 'AUR',
  awayClub: 'Union City FC',
  awayShort: 'UCF',
  homeStrength: 79,
  awayStrength: 82,
}

export const mockPreMatchChecklist = [
  { label: 'Escalação definida (11/11)', ok: true },
  { label: 'Formação 4-2-3-1 aplicada', ok: true },
  { label: 'Capitão designado', ok: true },
  { label: 'Substitutos confirmados (7)', ok: true },
]

export const mockLiveEvents: MockLiveEvent[] = [
  { minute: 12, text: 'Felipe Rocha finaliza de fora da área — defesa difícil.', type: 'chance', team: 'home' },
  { minute: 23, text: 'GOL! Carlos Duarte abre o placar após cruzamento de Henrik Svendsen.', type: 'goal', team: 'home' },
  { minute: 38, text: 'Union City responde com finalização no travessão.', type: 'chance', team: 'away' },
  { minute: 54, text: 'GOL do adversário. Keller empata de cabeça no escanteio.', type: 'goal', team: 'away' },
  { minute: 67, text: 'André Costa dispara de longe — bola passa rente ao poste.', type: 'chance', team: 'home' },
]

export const mockLiveState = {
  minute: 67,
  homeGoals: 1,
  awayGoals: 1,
  possessionHome: 54,
  shotsHome: 11,
  shotsAway: 9,
}

export const mockMatchResult: MockMatchResult = {
  homeGoals: 2,
  awayGoals: 1,
  narrative:
    'Vitória importante em casa. O elenco manteve a posse no segundo tempo e Carlos Duarte decidiu com cabeça aos 81 minutos. A torcida empurrou o time nos minutos finais.',
  homeShots: 14,
  awayShots: 10,
  possessionHome: 56,
  manOfTheMatch: 'Carlos Duarte',
  manOfTheMatchRating: 8.4,
}

export const matchFlowStages: { stage: MatchFlowStage; label: string; path: string }[] = [
  { stage: 'pre', label: 'Pré-partida', path: '/match/pre' },
  { stage: 'live', label: 'Ao vivo', path: '/match/live' },
  { stage: 'post', label: 'Pós-partida', path: '/match/post' },
]

export function getMatchFlowStage(pathname: string): MatchFlowStage | null {
  if (pathname.startsWith('/match/pre')) return 'pre'
  if (pathname.startsWith('/match/live')) return 'live'
  if (pathname.startsWith('/match/post')) return 'post'
  return null
}
