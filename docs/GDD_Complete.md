# Life Manager — Guia de Design Completo (GDD)

**Versão:** 3.0 (Motor de Simulação + Gestão)  
**Gênero:** Gerenciamento de Futebol (Sports Management Simulation)  
**Conceito:** Simulador profundo onde decisões do treinador impactam atributos efetivos, moral, energia, finanças e narrativa emergente.  
**Stack atual:** React + TypeScript + Vite + Tailwind + Zustand  
**Arquitetura do motor:** `src/engine/` (regras puras) · `src/domain/` (modelos de gestão) · `src/logic/` (legado/UI)

---

## 0. Legenda de status

| Símbolo | Significado |
|---------|-------------|
| ✅ | Implementado e testável |
| 🔵 | Em construção / parcial |
| ⬜ | Documentado, pendente |

---

## 1. Visão geral

| Campo | Definição |
|-------|-----------|
| **Título** | Life Manager |
| **Protagonista** | Treinador de futebol (carreira pessoal + gestão em campo) |
| **Público** | Fãs de FM/Brasfoot que buscam profundidade e realismo |
| **Plataformas** | Web (MVP) → PC/Mobile (futuro) |
| **Diferenciais** | Atributo Efetivo dinâmico · moral/energia não-lineares · promessas e liderança · partida não-binária · potencial dinâmico |

### Pilares

1. **O técnico é o personagem** — atributos, licenças, finanças pessoais e reputação.
2. **Simulação profunda** — cada ação é disputa entre atributos efetivos, não dado fixo.
3. **Sistemas interligados** — finanças limitam mercado; moral afeta partida; treino afeta desenvolvimento.
4. **Narrativa emergente** — resultados, promessas, lesões e transferências geram histórias únicas.
5. **Modularidade** — motor desacoplado da UI; gestão desacoplada da simulação.

---

## 2. Mecânica central: Motor de Simulação

### 2.1 As quatro camadas interativas ✅

O desempenho em campo é sempre:

```
Atributo Efetivo = Base × Mult_Mentalidade × Mult_Tática × Mult_Energia × Mult_Moral × Mult_Contexto
```

| Camada | O que modela | Implementação |
|--------|--------------|---------------|
| Atributos | Capacidade bruta fixa (1–100) | `src/engine/attributes.ts` |
| Contexto tático | Formação, estilo, mentalidade | `multipliers/mentality.ts`, `tactics.ts` |
| Estado físico | Energia, fadiga, lesão | `multipliers/energy.ts` |
| Estado psicológico | Moral individual + coletiva | `multipliers/morale.ts` |
| Contexto externo | Placar, pressão, clima, adversário | `multipliers/context.ts` |

### 2.2 Atributos do jogador (25 atributos base) ✅

**Físicos (7):** Velocidade, Aceleração, Resistência, Força, Equilíbrio, Agilidade, Impulsão  
**Técnicos (8):** Passe, Primeiro Toque, Drible, Finalização, Desarme, Marcação, Cruzamento, Técnica  
**Mentais (10):** Decisão, Posicionamento, Sem Bola, Visão, Compostura, Antecipação, Trabalho de Equipa, Índice de Trabalho, Concentração, Agressividade

> **Nota de modelagem:** Conceitos como "Criatividade" → `vision`; "Interceptação" → `anticipation`; "Controle de Bola" → `firstTouch`.

### 2.3 Multiplicadores — regras gerais ✅

| Multiplicador | Regra central |
|---------------|---------------|
| **Mentalidade** (7 níveis) | Bônus/penalidade ±5–18% por atributo; condicional (ofensivo/defensivo/passe) |
| **Tática** (5 estilos) | Sinergia estilo×papel; até ±20%; penalidade dupla se incompatível |
| **Energia** | Curva não-linear em 3 camadas (físico → técnico → mental); consumo por posição |
| **Moral individual** | 0–100; afeta mentais/técnicos sob pressão; nunca altera físico |
| **Moral coletiva** | Consistência, taxa de erro, lesão por estresse |
| **Contexto** | 5 grupos; impacto limitado (0.75–1.15) para não anular talento |

### 2.4 Simulação de partida 🔵

**Loop:** `tick → decisão → ação → disputa → resultado → novo estado`

| Componente | Status | Arquivo |
|------------|--------|---------|
| Atributo efetivo | ✅ | `effectiveAttribute.ts` |
| Resolução de passe | ✅ | `actions/pass.ts` |
| Drible, finalização, desarme | ⬜ | `actions/` (futuro) |
| Game State (posse, zona, placar) | 🔵 | `simulation/gameState.ts` |
| Event Engine (loop de ticks) | 🔵 | `simulation/eventEngine.ts` |
| Posse por zonas | 🔵 | `simulation/possession.ts` |
| Eventos especiais (falta, lesão…) | ⬜ | `simulation/specialEvents.ts` |

**Princípio da ação:**
1. **Escolha** — mentalidade + tática + contexto
2. **Execução** — atributos efetivos + energia + moral
3. **Contestação** — adversário + contexto
4. **Resultado não-binário** — perfeito · incompleto · interceptado · desviado

**Resolução de passe (exemplo):**
```
Pass Value = Σ (atributo_efetivo × peso)   // passing, vision, decisions, composure, technique
Pressure Value = Σ (atributo_efetivo × peso) // anticipation, positioning, concentration
successChance = (passValue / total) × fator_tipo_passe × consistência_coletiva / taxa_erro_contexto
```

### 2.5 Motor legado (coexistência)

O `src/logic/matchEngine.ts` (Poisson + eventos por minuto) continua alimentando a UI atual.  
A migração para o motor profundo é **incremental** — partida ao vivo passará a usar ticks quando o loop estiver completo.

---

## 3. Desenvolvimento de jogadores (longo prazo) 🔵

### Variáveis

| Variável | Descrição |
|----------|-----------|
| Atributos base | 25 atributos, escala 1–100 |
| Potencial | Oculto, dinâmico (★1–★5) |
| Idade | Define fase de crescimento/declínio |
| Minutagem | Carga de jogo vs ideal |
| Lesões | Efeito permanente + psicológico |
| Profissionalismo | 1–20; multiplica crescimento |

### Fórmula de crescimento ✅

```
Growth = Base_Training × (Minutos / Ideal) × MoralFactor × Profissionalismo × Fator_Idade
```

| Faixa etária | Fator |
|--------------|-------|
| 16–21 | 1.4 (acelerado) |
| 22–27 | 1.0 (pico) |
| 28–31 | 0.6 (estabilização) |
| 32+ | 0.3 físico / 0.5 técnico-mental (declínio) |

Implementação: `src/engine/development/growth.ts`

---

## 4. Áreas de gerenciamento do clube

### 4.1 Finanças ⬜

**Receitas:** patrocínios, ingressos, vendas, premiações  
**Despesas:** salários, staff, manutenção, transferências, bônus  
**Impacto:** reputação + desempenho → receita; finanças limitam mercado

Modelo: `src/domain/management.types.ts` → `ClubFinances`

### 4.2 Transferências / Mercado 🔵

**Operações:** compra, venda, empréstimo  
**Negociação:** salário, bônus, cláusula; influenciada por reputação, moral, valor  
**Scouting:** missões por continente/posição (UI parcial em `market.types.ts`)

Modelo: `TransferMarket`, `PlayerNegotiation`, `ScoutMission`

### 4.3 Treinamento 🔵

**Staff:** físico, tático, técnico, mental, médico, fisioterapeuta  
**Tipos:** físico, tático, técnico, mental (+ intensidade)  
**Impacto:** desenvolvimento + fadiga + risco de lesão

Modelo: `ClubTrainingProgram` (já parcial em `training.types.ts`)

### 4.4 Estádio ⬜

Capacidade, condição, bilheteria, upgrades.  
Modelo parcial: `infrastructure.types.ts` → `StadiumInfrastructure`

### 4.5 Reputação e licença ✅/🔵

- **Treinador:** 0–1000, níveis Regional → Lendária (`logic/reputation.ts`)
- **Clube:** 0–100 (`club.types.ts`)
- **Licenças:** CBF C → B → A → PRO (`skills.ts`)

### 4.6 Calendário e eventos 🔵

Avanço por dia; eventos (lesão, proposta, promessa, imprensa) afetam moral/finanças/reputação.  
Modelo: `CalendarDay`, `GameNewsEvent` em `domain/management.types.ts`

---

## 5. Arquitetura do sistema

### 5.1 Três camadas do backend de simulação ✅

```
┌─────────────────────────────────────────────────────────┐
│  Game State          │ tempo, posse, placar, zona,     │
│  (estado global)     │ eventos ativos, seed            │
├──────────────────────┼──────────────────────────────────┤
│  Player State        │ energia, moral, forma, cartões, │
│  (por jogador)       │ lesão, atributos efetivos cache │
├──────────────────────┼──────────────────────────────────┤
│  Event Engine        │ tick → decisão → ação →         │
│  (motor)             │ resolução → atualização         │
└─────────────────────────────────────────────────────────┘
```

### 5.2 Separação de responsabilidades ✅

| Camada | Responsabilidade | Local |
|--------|------------------|-------|
| **Simulação** | Regras puras, fórmulas, RNG | `src/engine/` |
| **Domínio** | Entidades de gestão, relações | `src/domain/` |
| **Lógica UI** | Display, fluxos de tela | `src/logic/` |
| **Estado** | Zustand stores | `src/stores/` |
| **Renderização** | React components | `src/components/` |
| **Estatísticas** | xG, posse, ratings (derivado) | `src/logic/playerRatings.ts` |

### 5.3 Estrutura de eventos de partida ✅

```ts
interface MatchSimulationEvent {
  type: 'pass' | 'shot' | 'tackle' | 'foul' | 'goal' | ...
  minute: number
  tick: number
  playerId: string
  outcome: string
  impact: { energy?: number; morale?: number }
  metadata: Record<string, unknown>
}
```

Armazenamento: sequência completa + snapshots em eventos críticos + métricas agregadas.

### 5.4 Diagrama de relações (gestão)

```mermaid
erDiagram
    Coach ||--o{ CoachLicense : holds
    Coach ||--o| Club : manages
    Club ||--|{ Player : employs
    Club ||--|{ StaffMember : employs
    Club ||--|| ClubFinances : has
    Club ||--|| ClubInfrastructure : owns
    Club }o--|| League : competes_in
    Player ||--|| PlayerContract : bound_by
    Player ||--|| PlayerDevelopment : evolves_via
    TransferMarket ||--o{ TransferNegotiation : contains
    ClubTrainingProgram ||--o{ TrainingSession : schedules
```

---

## 6. Roadmap de implementação

| Fase | Conteúdo | Status |
|------|----------|--------|
| **A** | Atributos + multiplicadores + passe | ✅ |
| **B** | Game State + Event Engine (skeleton) | 🔵 |
| **C** | Demais ações (drible, chute, desarme) | ⬜ |
| **D** | Loop de posse + zonas | ⬜ |
| **E** | Desenvolvimento de jogadores | 🔵 |
| **F** | Domínio de gestão (finanças, mercado) | 🔵 |
| **G** | Integração motor profundo ↔ UI de partida | ⬜ |
| **H** | Carreira do treinador + economia pessoal | ✅ (legado) |

---

## 7. Convenções técnicas

- Identificadores em **inglês**; UI e docs em **PT-BR**
- Atributos base: escala **1–100** no motor profundo; UI legada usa subconjunto
- RNG determinístico com seed (`logic/rng.ts`)
- `npm run build` em modo estrito antes de cada entrega
- Não misturar simulação, renderização e estatísticas derivadas

---

## 8. O que aproveitar do projeto atual

| Área | Manter |
|------|--------|
| Carreira do treinador | Criação, licenças, propostas, demissão |
| UI estilo FM | Sidebar, telas de escalação, partida, carreira |
| Motor Poisson | Até migração completa do motor profundo |
| Tipos de mercado/treino/infra | Base para `src/domain/` |
| Zustand stores | `gameStore`, `matchStore`, `creationStore` |

---

*Fim do GDD v3.0 — Life Manager*
