import express from 'express'
import cors from 'cors'
import { PlayerController } from './controllers/PlayerController.js'

export const app = express()

// Middlewares
app.use(cors())
app.use(express.json()) // body-parser embutido

// Instanciação de Controllers
const playerController = new PlayerController()

// Rota de Status
app.get('/api/status', (req, res) => {
  res.json({ status: 'ok' })
})

// Rota de Jogadores
app.get('/api/players/:id', playerController.getPlayerWithState)
