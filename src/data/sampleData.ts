// DADOS DE EXEMPLO — substituir pelo banco real
import { generatePlayerAttributes } from '../logic/playerAttributes'
import type { Club, League, Player, Position, StaffMember, StaffRole } from '../types'
import type { YouthMorale, YouthPlayer } from '../types/youth.types'

export const SAMPLE_LEAGUE_ID = 'brasileirao_serie_a'
export const SAMPLE_CLUB_A_ID = 'club_a'
export const SAMPLE_CLUB_B_ID = 'club_b'
export const SAMPLE_CLUB_C_ID = 'club_c'

export const SAMPLE_LEAGUE: League = {
  id: SAMPLE_LEAGUE_ID,
  name: 'Brasileirão Série A',
  division: 'serie_a',
  country: 'BR',
}

export const SAMPLE_CLUBS: Club[] = [
  {
    id: SAMPLE_CLUB_A_ID,
    name: 'Clube Exemplo A',
    leagueId: SAMPLE_LEAGUE_ID,
    size: 'medium',
    reputation: 60,
    budget: 5_000_000,
    staffSlots: 4,
    requiredLicenseId: 'license_cbf_a',
  },
  {
    id: SAMPLE_CLUB_B_ID,
    name: 'Clube Exemplo B',
    leagueId: SAMPLE_LEAGUE_ID,
    size: 'medium',
    reputation: 58,
    budget: 4_500_000,
    staffSlots: 4,
    requiredLicenseId: 'license_cbf_a',
  },
  {
    id: SAMPLE_CLUB_C_ID,
    name: 'Clube Exemplo C',
    leagueId: SAMPLE_LEAGUE_ID,
    size: 'small',
    reputation: 30,
    budget: 800_000,
    staffSlots: 2,
    requiredLicenseId: 'license_cbf_c',
  },
]

/** Distribuição de 18 posições cobrindo todas as posições do jogo. */
const SAMPLE_SQUAD_POSITIONS: Position[] = [
  'goalkeeper',
  'goalkeeper',
  'right_back',
  'right_back',
  'center_back',
  'center_back',
  'center_back',
  'left_back',
  'left_back',
  'defensive_midfielder',
  'defensive_midfielder',
  'central_midfielder',
  'central_midfielder',
  'central_midfielder',
  'attacking_midfielder',
  'right_winger',
  'left_winger',
  'striker',
  'striker',
]

function buildSamplePlayers(clubId: string, prefix: string): Player[] {
  return SAMPLE_SQUAD_POSITIONS.map((position, index) => {
    const id = `${clubId}_player_${index + 1}`
    const overall = 55 + ((index * 7 + prefix.charCodeAt(0)) % 24)

    return {
      id,
      name: `Jogador ${prefix}${index + 1}`,
      position,
      overall,
      attributes: generatePlayerAttributes(id, position, overall),
      clubId,
      age: 20 + (index % 15),
    }
  })
}

// DADOS DE EXEMPLO — substituir pelo banco real
export const SAMPLE_PLAYERS: Player[] = [
  ...buildSamplePlayers(SAMPLE_CLUB_A_ID, 'A'),
  ...buildSamplePlayers(SAMPLE_CLUB_B_ID, 'B'),
  ...buildSamplePlayers(SAMPLE_CLUB_C_ID, 'C'),
]

function buildStaffMember(
  clubId: string,
  id: string,
  role: StaffRole,
  department: StaffMember['department'],
  name: string,
  attributes: StaffMember['attributes'],
  bonusKind: string,
  bonusValue: number,
  contractEndsOnDay: number,
): StaffMember {
  const average = (attributes.mental + attributes.technical + attributes.tactical + attributes.knowledge) / 4

  return {
    id,
    name,
    role,
    department,
    attributes,
    bonus: { kind: bonusKind, value: bonusValue },
    salary: 8_000 + Math.round(average) * 500,
    clubId,
    contractEndsOnDay,
  }
}

// DADOS DE EXEMPLO — substituir pelo banco real
export const SAMPLE_STAFF: StaffMember[] = [
  buildStaffMember(
    SAMPLE_CLUB_A_ID,
    `${SAMPLE_CLUB_A_ID}_staff_assistant`,
    'assistant',
    'coaching',
    'Ricardo Almeida',
    { mental: 18, technical: 14, tactical: 17, knowledge: 19 },
    'tactics_support',
    3,
    540,
  ),
  buildStaffMember(
    SAMPLE_CLUB_A_ID,
    `${SAMPLE_CLUB_A_ID}_staff_chief_scout`,
    'chief_scout',
    'scouting',
    'Helena Costa',
    { mental: 12, technical: 16, tactical: 11, knowledge: 20 },
    'scouting_network',
    3,
    480,
  ),
  buildStaffMember(
    SAMPLE_CLUB_A_ID,
    `${SAMPLE_CLUB_A_ID}_staff_fitness`,
    'fitness_coach',
    'coaching',
    'Marco Túlio',
    { mental: 15, technical: 18, tactical: 9, knowledge: 12 },
    'fitness',
    2,
    420,
  ),
  buildStaffMember(
    SAMPLE_CLUB_A_ID,
    `${SAMPLE_CLUB_A_ID}_staff_goalkeeping`,
    'goalkeeping_coach',
    'coaching',
    'Paulo Henrique',
    { mental: 14, technical: 16, tactical: 13, knowledge: 15 },
    'goalkeeper_training',
    2,
    390,
  ),
  buildStaffMember(
    SAMPLE_CLUB_A_ID,
    `${SAMPLE_CLUB_A_ID}_staff_analyst`,
    'analyst',
    'scouting',
    'Camila Rocha',
    { mental: 16, technical: 15, tactical: 14, knowledge: 17 },
    'match_analysis',
    2,
    450,
  ),
  buildStaffMember(
    SAMPLE_CLUB_A_ID,
    `${SAMPLE_CLUB_A_ID}_staff_scout_1`,
    'scout',
    'scouting',
    'Bruno Ferreira',
    { mental: 11, technical: 13, tactical: 10, knowledge: 16 },
    'scouting',
    1,
    360,
  ),
  buildStaffMember(
    SAMPLE_CLUB_A_ID,
    `${SAMPLE_CLUB_A_ID}_staff_scout_2`,
    'scout',
    'scouting',
    'Juliana Prado',
    { mental: 13, technical: 12, tactical: 11, knowledge: 15 },
    'scouting',
    1,
    330,
  ),
  buildStaffMember(
    SAMPLE_CLUB_A_ID,
    `${SAMPLE_CLUB_A_ID}_staff_physio`,
    'physiotherapist',
    'medical',
    'Renato Moraes',
    { mental: 14, technical: 17, tactical: 8, knowledge: 13 },
    'recovery',
    2,
    300,
  ),
  buildStaffMember(
    SAMPLE_CLUB_A_ID,
    `${SAMPLE_CLUB_A_ID}_staff_doctor`,
    'doctor',
    'medical',
    'Dra. Larissa Nunes',
    { mental: 17, technical: 15, tactical: 7, knowledge: 18 },
    'injury_prevention',
    2,
    510,
  ),
  buildStaffMember(
    SAMPLE_CLUB_A_ID,
    `${SAMPLE_CLUB_A_ID}_staff_specialist`,
    'specialist',
    'coaching',
    'André Viana',
    { mental: 12, technical: 14, tactical: 12, knowledge: 13 },
    'set_pieces',
    1,
    280,
  ),
  buildStaffMember(
    SAMPLE_CLUB_B_ID,
    `${SAMPLE_CLUB_B_ID}_staff_assistant`,
    'assistant',
    'coaching',
    'Assistente B',
    { mental: 13, technical: 12, tactical: 14, knowledge: 13 },
    'tactics_support',
    2,
    300,
  ),
  buildStaffMember(
    SAMPLE_CLUB_B_ID,
    `${SAMPLE_CLUB_B_ID}_staff_fitness`,
    'fitness_coach',
    'coaching',
    'Preparador B',
    { mental: 12, technical: 15, tactical: 8, knowledge: 10 },
    'fitness',
    2,
    270,
  ),
  buildStaffMember(
    SAMPLE_CLUB_C_ID,
    `${SAMPLE_CLUB_C_ID}_staff_assistant`,
    'assistant',
    'coaching',
    'Assistente C',
    { mental: 10, technical: 11, tactical: 12, knowledge: 11 },
    'tactics_support',
    1,
    240,
  ),
]

function buildYouthPlayer(
  clubId: string,
  id: string,
  name: string,
  position: Position,
  age: number,
  potentialStars: number,
  quality: number,
  morale: YouthMorale,
  condition: number,
): YouthPlayer {
  return {
    id,
    name,
    position,
    age,
    potentialStars,
    quality,
    morale,
    condition,
    clubId,
  }
}

// DADOS DE EXEMPLO — substituir pelo banco real
export const SAMPLE_YOUTH: YouthPlayer[] = [
  buildYouthPlayer(SAMPLE_CLUB_A_ID, `${SAMPLE_CLUB_A_ID}_youth_1`, 'Thiago Santos', 'goalkeeper', 15, 4.5, 48, 'great', 95),
  buildYouthPlayer(SAMPLE_CLUB_A_ID, `${SAMPLE_CLUB_A_ID}_youth_2`, 'Marcos "Paredão"', 'center_back', 17, 3, 54, 'good', 82),
  buildYouthPlayer(SAMPLE_CLUB_A_ID, `${SAMPLE_CLUB_A_ID}_youth_3`, 'Arthur Lima', 'central_midfielder', 16, 5, 61, 'great', 100),
  buildYouthPlayer(SAMPLE_CLUB_A_ID, `${SAMPLE_CLUB_A_ID}_youth_4`, 'Gustavo "Rayo"', 'left_winger', 14, 3.5, 42, 'neutral', 88),
  buildYouthPlayer(SAMPLE_CLUB_A_ID, `${SAMPLE_CLUB_A_ID}_youth_5`, 'Léo Matador', 'striker', 18, 4, 68, 'great', 76),
  buildYouthPlayer(SAMPLE_CLUB_A_ID, `${SAMPLE_CLUB_A_ID}_youth_6`, 'Bruno Mendes', 'right_back', 15, 2, 35, 'good', 90),
  buildYouthPlayer(SAMPLE_CLUB_A_ID, `${SAMPLE_CLUB_A_ID}_youth_7`, 'Felipe Costa', 'defensive_midfielder', 16, 3.5, 49, 'good', 84),
  buildYouthPlayer(SAMPLE_CLUB_A_ID, `${SAMPLE_CLUB_A_ID}_youth_8`, 'Rafael Souza', 'right_winger', 15, 4, 56, 'great', 91),
  buildYouthPlayer(SAMPLE_CLUB_A_ID, `${SAMPLE_CLUB_A_ID}_youth_9`, 'Diego Martins', 'left_back', 17, 2.5, 38, 'neutral', 79),
  buildYouthPlayer(SAMPLE_CLUB_A_ID, `${SAMPLE_CLUB_A_ID}_youth_10`, 'Igor Pires', 'attacking_midfielder', 16, 4.5, 58, 'good', 86),
  buildYouthPlayer(SAMPLE_CLUB_A_ID, `${SAMPLE_CLUB_A_ID}_youth_11`, 'Caio Ribeiro', 'center_back', 15, 3, 44, 'good', 92),
  buildYouthPlayer(SAMPLE_CLUB_A_ID, `${SAMPLE_CLUB_A_ID}_youth_12`, 'Vitor Nascimento', 'striker', 14, 3, 40, 'neutral', 87),
  buildYouthPlayer(SAMPLE_CLUB_B_ID, `${SAMPLE_CLUB_B_ID}_youth_1`, 'Prospecto B1', 'striker', 16, 3, 45, 'good', 80),
  buildYouthPlayer(SAMPLE_CLUB_B_ID, `${SAMPLE_CLUB_B_ID}_youth_2`, 'Prospecto B2', 'central_midfielder', 15, 2.5, 41, 'neutral', 85),
  buildYouthPlayer(SAMPLE_CLUB_B_ID, `${SAMPLE_CLUB_B_ID}_youth_3`, 'Prospecto B3', 'center_back', 17, 3.5, 50, 'good', 78),
  buildYouthPlayer(SAMPLE_CLUB_C_ID, `${SAMPLE_CLUB_C_ID}_youth_1`, 'Prospecto C1', 'goalkeeper', 15, 2, 36, 'neutral', 88),
  buildYouthPlayer(SAMPLE_CLUB_C_ID, `${SAMPLE_CLUB_C_ID}_youth_2`, 'Prospecto C2', 'right_winger', 16, 3, 43, 'good', 82),
]

export function getClubById(clubId: string): Club | undefined {
  return SAMPLE_CLUBS.find((club) => club.id === clubId)
}

export function getAllClubs(): Club[] {
  return SAMPLE_CLUBS
}

export function getPlayersByClubId(clubId: string): Player[] {
  return SAMPLE_PLAYERS.filter((player) => player.clubId === clubId)
}

export function getStaffByClubId(clubId: string): StaffMember[] {
  return SAMPLE_STAFF.filter((member) => member.clubId === clubId)
}

export function getYouthPlayersByClubId(clubId: string): YouthPlayer[] {
  return SAMPLE_YOUTH.filter((player) => player.clubId === clubId)
}

export function getPlayerById(playerId: string): Player | undefined {
  return SAMPLE_PLAYERS.find((player) => player.id === playerId)
}
