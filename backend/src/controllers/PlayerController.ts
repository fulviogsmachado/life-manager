import { Request, Response } from 'express'
import { PlayerRepository } from '../repositories/PlayerRepository.js'
import { PlayerStateService } from '../services/PlayerStateService.js'

export class PlayerController {
  private playerRepo: PlayerRepository
  private playerState: PlayerStateService

  constructor() {
    this.playerRepo = new PlayerRepository()
    this.playerState = new PlayerStateService()
  }

  // Bind automático para o express usando arrow function
  getPlayerWithState = async (req: Request, res: Response) => {
    try {
      const { id } = req.params
      const player = await this.playerRepo.findById(id)
      
      if (!player) {
        return res.status(404).json({ error: 'Player not found' })
      }

      const effectiveAttributes = this.playerState.calculateEffectiveAttributes(player)

      res.json({
        player,
        effectiveAttributes
      })
    } catch (err) {
      console.error(err)
      res.status(500).json({ error: 'Internal server error' })
    }
  }
}
