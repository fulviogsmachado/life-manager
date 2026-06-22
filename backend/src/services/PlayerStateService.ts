import type { Player } from '@prisma/client'
import { computeEffectiveAttribute } from '../../../src/engine/index.js'

export interface PlayerEffectiveAttributes {
  pace: number
  finishing: number
  passing: number
  tackling: number
  // Adicionado base para os demais
}

export class PlayerStateService {
  calculateEffectiveAttributes(player: Player): PlayerEffectiveAttributes {
    // Integração com o motor matemático do frontend (../../src/engine)
    // O motor atual espera objetos compatíveis com a engine (ex: simulação de match).
    
    const baseContext = {
      scoreDiff: 0,
      matchMinute: 1,
      isHome: true,
      weather: 'clear' as const,
      pitchCondition: 'good' as const,
    }
    
    const tactics = {
      style: 'tiki_taka' as const,
      mentality: 'balanced' as const,
      tempo: 'normal' as const,
      width: 'standard' as const,
      defensiveLine: 'standard' as const,
    }

    // Adaptação dos atributos do Prisma para o formato esperado pelo Engine
    const enginePlayer = {
      id: player.id,
      position: 'central_midfielder' as any, // Mock dinâmico
      role: 'playmaker' as any,
      energy: player.energy,
      moral: player.moral,
      attributes: {
        pace: player.pace,
        finishing: player.finishing,
        passing: player.passing,
        tackling: player.tackling,
      }
    } as any

    return {
      pace: computeEffectiveAttribute('pace', enginePlayer, tactics, baseContext, { offensive: true }),
      finishing: computeEffectiveAttribute('finishing', enginePlayer, tactics, baseContext, { offensive: true }),
      passing: computeEffectiveAttribute('passing', enginePlayer, tactics, baseContext, { offensive: true }),
      tackling: computeEffectiveAttribute('tackling', enginePlayer, tactics, baseContext, { defensive: true }),
    }
  }

  updatePlayerStateAfterTick(player: Player, gameTickData: any): Player {
    // Lógica do GDD para decaimento de energia baseada na intensidade e desgaste
    let newEnergy = player.energy - 0.5 
    let newMoral = player.moral

    // Exemplo: se o time está sofrendo pressão no tick, a moral cai sutilmente
    if (gameTickData && gameTickData.losing) {
      newMoral = Math.max(0, player.moral - 0.2)
    }

    return {
      ...player,
      energy: Math.max(0, newEnergy),
      moral: newMoral,
    }
  }
}
