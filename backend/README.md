# Life Manager — Backend

Backend dedicado com toda a lógica de simulação e gerenciamento, separado da UI React.

## Arquitetura

```
backend/src/
├── entities/          # Player, Club, Staff, Contract, Stadium, Finanças...
├── systems/
│   ├── finance/       # Receitas, despesas, Fair Play
│   ├── transfers/     # Valor de mercado, negociação
│   ├── scouting/      # Relatórios, precisão
│   ├── training/      # Carga, evolução, fadiga
│   ├── reputation/    # Clube e técnico
│   ├── staff/         # Impacto da comissão
│   ├── stadium/       # Bilheteria, expansão
│   └── match/         # Ponte para src/engine
├── game/
│   ├── WorldState.ts  # Estado global persistível
│   ├── DayProcessor.ts
│   └── GameWorld.ts   # Orquestrador
└── persistence/
    └── SaveRepository.ts
```

## Motor de partida

O motor profundo (`src/engine/`) implementa:
- Atributo Efetivo + 5 multiplicadores
- Simulação por posse (balanceada)
- xG e finalização

Consumido via `MatchSimulationService`.

## Uso

```ts
import { GameWorld, simulateBackendMatch, calculateMarketValue } from './backend/src'

const world = new GameWorld({ coach, clubs, players, staff, stadiums })
world.advanceDay()

const result = simulateBackendMatch({
  matchId: 'm1',
  homeClubId: 'c1',
  awayClubId: 'c2',
  homePlayers, awayPlayers,
  homeLineupIds, awayLineupIds,
  seed: 42,
})
```

## Próximos passos

- [ ] API HTTP (Fastify/Express) expondo GameWorld
- [ ] Persistência SQLite
- [ ] Drible, desarme, eventos especiais no motor
- [ ] Integrar frontend (Zustand) → GameWorld em vez de lógica duplicada

## Scripts

```bash
npm run backend:typecheck   # na raiz do projeto
cd backend && npm run audit:balance
```
