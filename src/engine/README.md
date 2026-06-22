# Motor de Simulação — Life Manager

Camada de **regras pura** (backend, sem UI nem estatística), seguindo a separação do GDD:
lógica de simulação ≠ renderização ≠ estatística derivada.

> O motor legado (`src/logic/matchEngine.ts`, Poisson) alimenta a UI atual.
> Este motor é o destino final — migração incremental.

## Fórmula central

```
Atributo Efetivo =
  Base × Mult_Mentalidade × Mult_Tática × Mult_Energia × Mult_Moral × Mult_Contexto
```

## Estrutura

```
engine/
  attributes.ts              # 25 atributos base (físico/técnico/mental)
  types.ts                   # Mentalidade, Estilo, papéis, contexto
  effectiveAttribute.ts      # computeEffectiveAttribute + breakdown
  multipliers/               # 5 multiplicadores (mentality, tactics, energy, morale, context)
  actions/
    pass.ts                  # Resolução de Passe (não-binária) ✅
  simulation/
    gameState.ts             # Game State (posse, zona, placar, ticks) 🔵
    possession.ts            # Transições de posse por zona 🔵
    eventEngine.ts           # Loop tick → decisão → ação → resolução 🔵
  development/
    growth.ts                # Fórmula de crescimento de jogadores 🔵
  adapters/
    playerAdapter.ts         # Ponte UI Player → SimPlayer
  demo.ts                    # Exemplo executável
  index.ts                   # API pública

domain/                      # Modelos de gestão (fora do motor)
  simulation.types.ts        # GameState, PlayerState, SimulationEvent
  management.types.ts        # Finanças, transferências, treino, estádio
  development.types.ts       # Potencial, lesões, fases etárias
```

## Uso

```ts
import {
  computeEffectiveAttribute,
  resolvePass,
  simulateMatch,
  playerToSimPlayer,
  computeAttributeGrowth,
} from './engine'

// Atributo efetivo
const efetivo = computeEffectiveAttribute('passing', player, tactics, context, {
  passType: 'vertical', offensive: true,
})

// Resolver um passe
const result = resolvePass({ passer, defender, receiver, ... rng })
// result.outcome: 'perfect' | 'incomplete' | 'deflected' | 'intercepted'

// Simular N ticks de partida
const { finalState, events } = simulateMatch(
  { matchId: 'm1', homeClubId: 'h', awayClubId: 'a', seed: 42 },
  { maxTicks: 100, homePlayers, awayPlayers, rng },
)

// Crescimento de jogador
const growth = computeAttributeGrowth({ attribute: 'passing', baseTrainingEffect: 0.1, ... })
```

## Status de implementação

| Componente | Status |
|------------|--------|
| 25 atributos + 5 multiplicadores | ✅ |
| Resolução de passe | ✅ |
| Game State + Event Engine | 🔵 (skeleton funcional) |
| Posse por zonas | 🔵 |
| Drible, finalização, desarme | ⬜ |
| Eventos especiais (falta, lesão) | ⬜ |
| Desenvolvimento de jogadores | 🔵 (fórmula pronta) |
| Domínio de gestão (tipos) | 🔵 (`src/domain/`) |

## Próximos passos

1. Implementar demais ações (`actions/dribble.ts`, `shot.ts`, `tackle.ts`)
2. Integrar `eventEngine` com a UI de partida ao vivo
3. Conectar `playerAdapter` ao elenco real do `gameStore`
4. Implementar lógica de gestão sobre os tipos em `src/domain/`
