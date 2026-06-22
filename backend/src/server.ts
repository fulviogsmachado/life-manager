import { app } from './app.js'

const PORT = process.env.PORT || 3000

app.listen(PORT, () => {
  console.log(`🚀 Life Manager Backend rodando na porta ${PORT}`)
  console.log(`Teste de status: http://localhost:${PORT}/api/status`)
})
