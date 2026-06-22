/** Dados fictícios — sem ligação com backend ou dados reais. */

export const mockCoach = {
  id: 'coach-1',
  name: 'Rafael Mendes',
  age: 38,
  nationality: 'Brasil',
  reputation: 72,
  license: 'UEFA Pro',
  balance: 245_000,
}

export const mockClub = {
  id: 'club-1',
  name: 'FC Aurora',
  shortName: 'AUR',
  league: 'Liga Nacional — Divisão 1',
  position: 4,
  reputation: 68,
  founded: 1924,
  stadium: 'Estádio Aurora Park',
  capacity: 42_500,
  colors: { primary: '#f59e0b', secondary: '#131b2e' },
}

export const mockSeason = {
  day: 142,
  month: 11,
  year: 2026,
  seasonLabel: '2026/27',
  nextMatchIn: 3,
}

export interface MockPlayer {
  id: string
  name: string
  age: number
  nationality: string
  position: string
  overall: number
  potential: number
  morale: number
  fitness: number
  value: number
  wage: number
  contractEnds: string
  goals: number
  assists: number
  apps: number
}

export const mockPlayers: MockPlayer[] = [
  { id: 'p1', name: 'Lucas Ferreira', age: 27, nationality: 'Brasil', position: 'GOL', overall: 78, potential: 80, morale: 82, fitness: 94, value: 4_200_000, wage: 28_000, contractEnds: '2028', goals: 0, assists: 0, apps: 18 },
  { id: 'p2', name: 'Tomás Almeida', age: 24, nationality: 'Portugal', position: 'ZAG', overall: 74, potential: 82, morale: 76, fitness: 88, value: 3_100_000, wage: 19_000, contractEnds: '2029', goals: 2, assists: 1, apps: 20 },
  { id: 'p3', name: 'Diego Morales', age: 29, nationality: 'Argentina', position: 'ZAG', overall: 76, potential: 77, morale: 71, fitness: 91, value: 2_800_000, wage: 22_000, contractEnds: '2027', goals: 1, assists: 0, apps: 19 },
  { id: 'p4', name: 'Henrik Svendsen', age: 22, nationality: 'Dinamarca', position: 'LD', overall: 71, potential: 84, morale: 88, fitness: 96, value: 5_500_000, wage: 14_000, contractEnds: '2030', goals: 0, assists: 4, apps: 17 },
  { id: 'p5', name: 'Marco Silva', age: 26, nationality: 'Brasil', position: 'LE', overall: 73, potential: 78, morale: 79, fitness: 85, value: 2_400_000, wage: 16_000, contractEnds: '2028', goals: 1, assists: 3, apps: 21 },
  { id: 'p6', name: 'André Costa', age: 25, nationality: 'Portugal', position: 'VOL', overall: 75, potential: 81, morale: 74, fitness: 90, value: 3_800_000, wage: 21_000, contractEnds: '2029', goals: 3, assists: 5, apps: 22 },
  { id: 'p7', name: 'Felipe Rocha', age: 28, nationality: 'Brasil', position: 'MEI', overall: 77, potential: 79, morale: 83, fitness: 92, value: 4_600_000, wage: 26_000, contractEnds: '2028', goals: 5, assists: 8, apps: 22 },
  { id: 'p8', name: 'Ibrahim Keita', age: 23, nationality: 'Mali', position: 'MEI', overall: 72, potential: 86, morale: 90, fitness: 97, value: 6_200_000, wage: 18_000, contractEnds: '2031', goals: 4, assists: 6, apps: 20 },
  { id: 'p9', name: 'João Pereira', age: 30, nationality: 'Portugal', position: 'PD', overall: 74, potential: 74, morale: 68, fitness: 82, value: 1_900_000, wage: 20_000, contractEnds: '2027', goals: 6, assists: 4, apps: 21 },
  { id: 'p10', name: 'Mateo Vargas', age: 21, nationality: 'Colômbia', position: 'PE', overall: 70, potential: 88, morale: 85, fitness: 95, value: 7_800_000, wage: 12_000, contractEnds: '2032', goals: 7, assists: 5, apps: 19 },
  { id: 'p11', name: 'Carlos Duarte', age: 27, nationality: 'Brasil', position: 'ATA', overall: 79, potential: 82, morale: 77, fitness: 89, value: 8_500_000, wage: 32_000, contractEnds: '2029', goals: 14, assists: 3, apps: 22 },
  { id: 'p12', name: 'Pedro Nunes', age: 19, nationality: 'Brasil', position: 'ATA', overall: 64, potential: 85, morale: 81, fitness: 100, value: 1_200_000, wage: 4_500, contractEnds: '2033', goals: 2, assists: 1, apps: 8 },
]

export const mockFixtures = [
  { id: 'f1', date: '15/11/2026', competition: 'Liga Nacional', home: 'FC Aurora', away: 'Union City FC', venue: 'Casa', played: false },
  { id: 'f2', date: '22/11/2026', competition: 'Liga Nacional', home: 'Riverside Athletic', away: 'FC Aurora', venue: 'Fora', played: false },
  { id: 'f3', date: '29/11/2026', competition: 'Copa Nacional', home: 'FC Aurora', away: 'Granada SC', venue: 'Casa', played: false },
  { id: 'f4', date: '08/11/2026', competition: 'Liga Nacional', home: 'FC Aurora', away: 'Monte Verde', venue: 'Casa', played: true, score: '2-1' },
  { id: 'f5', date: '01/11/2026', competition: 'Liga Nacional', home: 'Porto Azul', away: 'FC Aurora', venue: 'Fora', played: true, score: '1-1' },
]

export const mockLeagueTable = [
  { pos: 1, club: 'Union City FC', played: 22, won: 15, drawn: 4, lost: 3, gf: 42, ga: 18, gd: 24, pts: 49 },
  { pos: 2, club: 'Riverside Athletic', played: 22, won: 14, drawn: 5, lost: 3, gf: 38, ga: 20, gd: 18, pts: 47 },
  { pos: 3, club: 'Granada SC', played: 22, won: 12, drawn: 6, lost: 4, gf: 35, ga: 22, gd: 13, pts: 42 },
  { pos: 4, club: 'FC Aurora', played: 22, won: 11, drawn: 7, lost: 4, gf: 33, ga: 21, gd: 12, pts: 40, highlight: true },
  { pos: 5, club: 'Monte Verde', played: 22, won: 10, drawn: 6, lost: 6, gf: 29, ga: 25, gd: 4, pts: 36 },
  { pos: 6, club: 'Porto Azul', played: 22, won: 9, drawn: 5, lost: 8, gf: 27, ga: 28, gd: -1, pts: 32 },
]

export const mockInbox = [
  { id: 'm1', from: 'Diretoria', subject: 'Relatório financeiro — outubro', preview: 'Receitas acima da meta. Folha salarial dentro do Fair Play.', date: '12/11/2026', unread: true, category: 'board' as const },
  { id: 'm2', from: 'Chefe de Scouting', subject: 'Relatório: extremo promissor', preview: 'Jogador de 19 anos avaliado em 4 estrelas de potencial.', date: '11/11/2026', unread: true, category: 'scouting' as const },
  { id: 'm3', from: 'Departamento Médico', subject: 'Marco Silva — apto para treinos', preview: 'Recuperação completa. Liberado para carga normal.', date: '10/11/2026', unread: false, category: 'medical' as const },
  { id: 'm4', from: 'Assessoria', subject: 'Próximo adversário: Union City FC', preview: 'Análise tática disponível. Líder isolado com 4-3-3 ofensivo.', date: '09/11/2026', unread: false, category: 'match' as const },
  { id: 'm5', from: 'Agente', subject: 'Interesse em Felipe Rocha', preview: 'Clube europeu monitora o meia. Sem proposta formal.', date: '08/11/2026', unread: false, category: 'transfer' as const },
]

export const mockStaff = [
  { id: 's1', name: 'Eduardo Prado', role: 'Auxiliar Técnico', rating: 16, specialty: 'Tática', wage: 8_500 },
  { id: 's2', name: 'Clara Martins', role: 'Preparadora Física', rating: 17, specialty: 'Condicionamento', wage: 7_200 },
  { id: 's3', name: 'Paulo Henrique', role: 'Goleiro', rating: 15, specialty: 'Treino de GOL', wage: 5_800 },
  { id: 's4', name: 'Ana Ribeiro', role: 'Médica', rating: 18, specialty: 'Recuperação', wage: 9_100 },
  { id: 's5', name: 'Victor Lang', role: 'Chefe de Scouting', rating: 16, specialty: 'América do Sul', wage: 6_400 },
]

export const mockFinances = {
  balance: 18_450_000,
  transferBudget: 12_000_000,
  wageBudget: 420_000,
  wageBill: 387_000,
  revenues: [
    { label: 'Patrocínio', value: 850_000 },
    { label: 'Bilheteria', value: 320_000 },
    { label: 'Direitos de TV', value: 610_000 },
    { label: 'Merchandising', value: 95_000 },
  ],
  expenses: [
    { label: 'Salários (jogadores)', value: 312_000 },
    { label: 'Comissão técnica', value: 38_000 },
    { label: 'Manutenção estádio', value: 45_000 },
    { label: 'Centro de treino', value: 28_000 },
  ],
}

export const mockScoutReports = [
  { id: 'sr1', player: 'Nicolas Brandt', age: 19, club: 'Academia Norte', position: 'PE', overall: '?', potential: '★★★★', accuracy: 78, cost: 15_000 },
  { id: 'sr2', player: 'Samuel Okonkwo', age: 22, club: 'Lagos United', position: 'VOL', overall: 71, potential: '★★★★', accuracy: 85, cost: 22_000 },
  { id: 'sr3', player: 'Rafael Gomes', age: 24, club: 'Estrela FC', position: 'ZAG', overall: 73, potential: '★★★', accuracy: 92, cost: 18_000 },
]

export const mockTransferTargets = [
  { id: 't1', name: 'Nicolas Brandt', age: 19, position: 'PE', club: 'Academia Norte', value: 2_800_000, interest: 'Alta', wage: 12_000 },
  { id: 't2', name: 'Samuel Okonkwo', age: 22, position: 'VOL', club: 'Lagos United', value: 4_100_000, interest: 'Média', wage: 18_000 },
  { id: 't3', name: 'Jonas Klein', age: 28, position: 'ATA', club: 'Berlin Sport', value: 6_500_000, interest: 'Baixa', wage: 35_000 },
]

export const mockTrainingWeek = [
  { day: 'Seg', session: 'Tático', load: 'Normal', focus: 'Pressão alta' },
  { day: 'Ter', session: 'Físico', load: 'Intenso', focus: 'Resistência' },
  { day: 'Qua', session: 'Técnico', load: 'Leve', focus: 'Finalização' },
  { day: 'Qui', session: 'Recuperação', load: 'Muito leve', focus: 'Alongamento' },
  { day: 'Sex', session: 'Pré-jogo', load: 'Leve', focus: 'Bolas paradas' },
  { day: 'Sáb', session: 'Partida', load: '—', focus: 'Union City FC' },
  { day: 'Dom', session: 'Descanso', load: '—', focus: '—' },
]

export const mockYouthPlayers = [
  { id: 'y1', name: 'Bruno Castro', age: 17, position: 'MEI', potential: '★★★★', readiness: 62 },
  { id: 'y2', name: 'Tiago Lima', age: 16, position: 'ZAG', potential: '★★★', readiness: 48 },
  { id: 'y3', name: 'Erick Santos', age: 18, position: 'ATA', potential: '★★★★★', readiness: 71 },
]

export const mockNextOpponent = {
  name: 'Union City FC',
  formation: '4-3-3',
  strength: 82,
  form: ['V', 'V', 'E', 'V', 'V'],
  keyPlayer: 'Martin Keller — ATA (84)',
  prediction: 'Adversário favorito em casa',
}

export const mockDashboardWidgets = {
  form: ['V', 'E', 'V', 'V', 'E'],
  leaguePosition: 4,
  pointsToLeader: 9,
  squadMorale: 78,
  avgFitness: 91,
  injuries: 1,
  suspensions: 0,
  boardConfidence: 72,
  transferWindow: 'Aberta (12 dias)',
}

export const mockFormation = {
  name: '4-2-3-1',
  mentality: 'Equilibrado',
  style: 'Posse de bola',
  line: 'Alta',
  pressing: 'Médio',
  slots: [
    { role: 'GOL', playerId: 'p1', x: 50, y: 92 },
    { role: 'LD', playerId: 'p4', x: 82, y: 72 },
    { role: 'ZAG', playerId: 'p2', x: 62, y: 78 },
    { role: 'ZAG', playerId: 'p3', x: 38, y: 78 },
    { role: 'LE', playerId: 'p5', x: 18, y: 72 },
    { role: 'VOL', playerId: 'p6', x: 62, y: 58 },
    { role: 'VOL', playerId: 'p8', x: 38, y: 58 },
    { role: 'PD', playerId: 'p9', x: 82, y: 38 },
    { role: 'MEI', playerId: 'p7', x: 50, y: 42 },
    { role: 'PE', playerId: 'p10', x: 18, y: 38 },
    { role: 'ATA', playerId: 'p11', x: 50, y: 18 },
  ],
}

export function getPlayerById(id: string): MockPlayer | undefined {
  return mockPlayers.find((p) => p.id === id)
}

function parsePotentialStars(stars: string): number {
  return Math.min(99, 65 + stars.length * 6)
}

/** Resolve perfil para elenco, base ou alvos de mercado (mock unificado). */
export function getPlayerProfileById(id: string): MockPlayer | undefined {
  const squadPlayer = getPlayerById(id)
  if (squadPlayer) return squadPlayer

  const youth = mockYouthPlayers.find((y) => y.id === id)
  if (youth) {
    return {
      id: youth.id,
      name: youth.name,
      age: youth.age,
      nationality: 'Brasil',
      position: youth.position,
      overall: Math.max(50, Math.round(youth.readiness * 0.75)),
      potential: parsePotentialStars(youth.potential),
      morale: 74,
      fitness: youth.readiness,
      value: 350_000,
      wage: 1_200,
      contractEnds: '2029',
      goals: 0,
      assists: 0,
      apps: 0,
    }
  }

  const target = mockTransferTargets.find((t) => t.id === id)
  if (target) {
    return {
      id: target.id,
      name: target.name,
      age: target.age,
      nationality: '—',
      position: target.position,
      overall: Math.min(88, 68 + Math.floor(target.value / 1_000_000)),
      potential: Math.min(92, 70 + Math.floor(target.value / 800_000)),
      morale: 70,
      fitness: 92,
      value: target.value,
      wage: target.wage,
      contractEnds: '2028',
      goals: 0,
      assists: 0,
      apps: 0,
    }
  }

  return undefined
}
