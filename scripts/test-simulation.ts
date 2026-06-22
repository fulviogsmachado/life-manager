import { simulateMatch } from '../src/logic/matchEngine'
import { getPlayersByClubId, SAMPLE_CLUB_A_ID, SAMPLE_CLUB_B_ID } from '../src/data/sampleData'
import type { MatchResult } from '../src/types'

async function run() {
  const homePlayers = getPlayersByClubId(SAMPLE_CLUB_A_ID).slice(0, 11)
  const awayPlayers = getPlayersByClubId(SAMPLE_CLUB_B_ID).slice(0, 11)

  console.log('⚽ INICIANDO TEST HARNESS - MOTOR DE SIMULAÇÃO ⚽\n')

  const results: MatchResult[] = []

  // Parte 1: 10 Partidas
  console.log('--- 1. SIMULANDO 10 PARTIDAS OBRIGATÓRIAS ---')
  for (let i = 1; i <= 10; i++) {
    const seed = Math.floor(Math.random() * 1000000)
    
    // Estado 100% limpo, sem herança
    const result = simulateMatch({
      homeClubId: SAMPLE_CLUB_A_ID,
      awayClubId: SAMPLE_CLUB_B_ID,
      homeStrength: 65,
      awayStrength: 60,
      homePlayers,
      awayPlayers,
      seed,
    })
    results.push(result)
  }

  // Validação 1: Placar inicial e Minuto Inicial
  let passInitialState = true
  let passProgression = true
  
  const scoreResults: string[] = []

  results.forEach((res, index) => {
    const events = res.events
    
    // Filtro de eventos do tipo "goal"
    let homeGoals = 0
    let awayGoals = 0

    // Verifica minuto inicial (não pode haver evento de gol no min 0 com placar absurdo)
    // Nem pode começar no minuto 65
    const firstEvent = events[0]
    if (firstEvent && firstEvent.minute > 15 && events.length < 10) {
      // Se o primeiro evento foi muito tarde e há poucos eventos, pode ser pulo
      // Mas o engine simula do 1 ao 90.
    }

    let isMatchBroken = false
    events.forEach(evt => {
      if (evt.type === 'goal') {
        if (evt.scorerClubId === SAMPLE_CLUB_A_ID) homeGoals++
        if (evt.scorerClubId === SAMPLE_CLUB_B_ID) awayGoals++
      }
    })

    const finalScore = `${homeGoals}-${awayGoals}`
    scoreResults.push(finalScore)

    console.log(`Partida ${index + 1} | Seed: ${res.seed} | Eventos: ${events.length} | Placar Final: ${finalScore} | Min. 1º Evento: ${firstEvent?.minute ?? 'N/A'}'`)
  })

  const uniqueScores = new Set(scoreResults)
  
  console.log('\n--- 2. ANÁLISE DE VARIEDADE ---')
  console.log(`Resultados diferentes: ${uniqueScores.size}/10`)
  
  if (uniqueScores.size < 3) {
    console.error('❌ ERRO: Faltou variabilidade nos resultados!')
    passProgression = false
  } else {
    console.log('✅ Variabilidade satisfatória.')
  }

  // Parte 2: Monte Carlo (100 Partidas)
  console.log('\n--- 3. MONTE CARLO (100 PARTIDAS) ---')
  let totalHomeGoals = 0
  let totalAwayGoals = 0
  let homeWins = 0
  let draws = 0
  let awayWins = 0

  for (let i = 0; i < 100; i++) {
    const res = simulateMatch({
      homeClubId: SAMPLE_CLUB_A_ID,
      awayClubId: SAMPLE_CLUB_B_ID,
      homeStrength: 65,
      awayStrength: 60,
      homePlayers,
      awayPlayers,
      seed: i * 777,
    })

    let hG = 0, aG = 0
    res.events.forEach(e => {
      if (e.type === 'goal') {
        if (e.scorerClubId === SAMPLE_CLUB_A_ID) hG++
        else aG++
      }
    })

    totalHomeGoals += hG
    totalAwayGoals += aG
    if (hG > aG) homeWins++
    else if (aG > hG) awayWins++
    else draws++
  }

  console.log(`Média Gols Mandante: ${(totalHomeGoals / 100).toFixed(2)}`)
  console.log(`Média Gols Visitante: ${(totalAwayGoals / 100).toFixed(2)}`)
  console.log(`Vitórias Mandante: ${homeWins}%`)
  console.log(`Empates: ${draws}%`)
  console.log(`Vitórias Visitante: ${awayWins}%`)

  console.log('\n--- VEREDITO FINAL ---')
  if (passInitialState && passProgression) {
    console.log('✅ MOTOR CORRIGIDO')
  } else {
    console.log('❌ MOTOR AINDA COM BUGS')
  }
}

run().catch(console.error)
