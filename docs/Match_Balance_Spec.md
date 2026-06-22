# Life Manager — Especificação de Balanceamento do Motor de Partida

**Versão:** 1.0  
**Objetivo:** média de 2,4–3,2 gols/partida, placares realistas, inspirado em FM / motores xG modernos.

---

## 1. Auditoria estatística — intervalos ideais

| Métrica | Por time | Total partida | Referência real |
|---------|----------|---------------|-----------------|
| **Posse de bola** | 45–55% | 100% | Varia por tática |
| **Posses (sequências)** | 90–110 | 180–220 | ~100 cada no top flight |
| **Passes** | 380–520 | 760–1.040 | 400–600 por time |
| **Passes completos** | 82–88% | — | Depende de pressão |
| **Entradas no último terço** | 28–38 | 56–76 | ~30% das posses |
| **Finalizações** | 10–15 | **20–30** | EPL média ~12–14 |
| **Finalizações no gol** | 3,5–6 | **7–12** | ~35–45% de conversão SOT |
| **xG** | 1,0–1,7 | **2,0–3,4** | Alinhado a gols reais |
| **Gols** | 1,0–1,8 | **2,4–3,2** | Média global ~2,7 |
| **Escanteios** | 4–7 | 8–14 | |
| **Faltas** | 10–14 | 20–28 | |
| **Cartões amarelos** | 1,5–2,5 | 3–5 | |
| **Cartões vermelhos** | 0,05–0,15 | 0,1–0,3 | Raros |

### Distribuição de placares (frequência alvo)

| Placar total | Frequência |
|--------------|------------|
| 0–1 gols | ~8% |
| 2–3 gols | **~45%** |
| 4–5 gols | ~30% |
| 6–7 gols | ~12% |
| 8–9 gols | ~4% |
| 10+ gols | **<1%** |

Placares mais comuns: **1–0, 1–1, 2–1, 2–0, 0–0, 2–2**.

---

## 2. Diagnóstico — por que 10–17 gols acontecem hoje

### Problema 1: Granularidade excessiva
- `ticksPerMinute = 6` → **540 ações/partida**
- Futebol real: ~25 finalizações em ~180–220 posses, não 540 decisões de alta frequência

### Problema 2: Taxa de chute absurda
- `P(chute | zona ofensiva) = 28%` por tick
- Com ~60–80 ticks ofensivos/partida → **17–22 chutes/time** → 34–44 total

### Problema 3: Conversão de gol irreal
```text
goalChance = shotValue / (shotValue + saveValue + 1)
```
Com atributos ~70: `70/141 ≈ 49%` por chute (teto 75%).  
Real: **9–13%** por finalização, **25–35%** por chute no gol.

### Problema 4: Progressão de zona rápida demais
```text
advanceChance = clamp(quality/120, 0.1, 0.7)  → ~58% por passe
```
Chega ao último terço em 2–3 passes; deveria levar **5–12 passes** em média.

### Problema 5: Sem modelo de posse (sequência)
- Cada tick é independente; não há "construção de jogada"
- Falta contador de passes na posse, nível de ameaça, entrada no terço

### Problema 6: Todos os chutes são iguais
- Sem xG por tipo (longe, área, 1v1, pênalti)
- Sem diferenciação de qualidade da chance

### Problema 7: Bloqueio submodelado
- Apenas 22% de tentativa de bloqueio; defesas não reduzem volume de chutes

### Problema 8: Moral/consistência na conversão
- `consistency` multiplica chance de gol diretamente → amplifica conversão

---

## 3. Arquitetura corrigida — modelo de duas camadas

```
CAMADA MACRO (posse)     CAMADA MICRO (ação)
────────────────────     ────────────────────
Início da posse       →  Zona inicial (def/meio)
Loop de construção    →  Passe | Drible | Lançamento | Cruzamento
Progressão            →  threatLevel += Δ
Entrada último terço  →  finalThirdEntries++
Criação de chance     →  xG calculado
Finalização           →  P(gol) = f(xG, goleiro)
Término               →  Gol | Defesa | Bloqueio | Perda
```

**Princípio:** o gol é consequência de uma **chance com xG**, não de um duelo 50/50 por tick.

---

## 4. Gestão de posse

### 4.1 Quantas posses por partida
```text
possessionsPerTeam = 95 + noise(±12)   // total ~190–210
durationMinutes    = 90
avgPossessionSec   = 90*60 / 200 ≈ 27s  // realista
```

### 4.2 Progressão por zona — taxas de perda

| Zona | P(perda de posse por ação) | P(progressão) | P(manter) |
|------|---------------------------|---------------|-----------|
| Defensiva | 0,14 | 0,38 | 0,48 |
| Meio | 0,18 | 0,32 | 0,50 |
| Ofensiva | 0,22 | — | 0,78 |

```text
loseChance = BASE_LOSS[zone] × pressFactor × fatigueFactor
pressFactor = 0.85 + (defPressure / 200)   // 0.85–1.35
advanceChance = BASE_ADVANCE[zone] × (actionQuality / 100) × styleMod
```

### 4.3 Entrada no último terço
- Só conta quando `zone` transita meio → ofensiva
- Alvo: **30–35%** das posses chegam ao último terço

---

## 5. Construção de jogadas

| Métrica | Alvo |
|---------|------|
| Passes por posse (média) | 6–9 |
| Passes antes de chance | 8–14 |
| Posses sem finalização | **88–92%** |
| Posses com finalização | **8–12%** |
| Entradas no terço que viram chute | **32–40%** |

```text
threatLevel ∈ [0, 100]
threatLevel += passQuality × 0.08 × styleThreatMod
threatLevel += zoneBonus[zone]   // def:0, mid:2, off:5

canShoot = (zone == offensive) AND (passesInPossession >= 3) AND (threatLevel >= 55)
P(attemptShot | canShoot) = 0.18 + (threatLevel - 55) × 0.004   // 18–36%
```

---

## 6. Sistema de ações — taxas de sucesso alvo

| Ação | Taxa sucesso base | Modificadores principais |
|------|-------------------|--------------------------|
| Passe curto | **88–92%** | pressão, fadiga, tática |
| Passe vertical | **78–84%** | visão, decisão |
| Lançamento longo | **62–72%** | técnica, pressão |
| Cruzamento | **28–35%** | técnica, zona |
| Drible | **55–65%** | drible vs desarme |
| Desarme | **22–30%** por tentativa | timing, posicionamento |
| Interceptação | **12–18%** por passe rival | antecipação |

### Fórmula unificada de disputa
```text
attackValue  = Σ(attr_efetivo_i × peso_i)
defenseValue = Σ(attr_efetivo_j × peso_j)

successRate = attackValue / (attackValue + defenseValue + K)
successRate = clamp(successRate × contextMod × fatigueMod, min, max)
```

**K (constante de disputa) = 45** (antes era ~1, inflando taxas)

---

## 7. Sistema de finalização e xG

### 7.1 Tipos de chance

| Tipo | xG base | Descrição |
|------|---------|-----------|
| `long_range` | 0,04–0,07 | Fora da área |
| `edge_of_box` | 0,08–0,12 | Entrada da área |
| `in_box` | 0,12–0,18 | Dentro da área |
| `one_on_one` | 0,28–0,42 | Cara a cara |
| `header` | 0,08–0,14 | Cabeceio |
| `penalty` | 0,76–0,80 | Pênalti |

### 7.2 Cálculo de xG
```text
xG = xG_base[type]
   × (0.7 + 0.3 × shotQuality / 100)
   × (1.0 - 0.15 × defensivePressure / 100)
   × contextMod
   × fatigueMod

shotQuality = 0.45×finishing + 0.25×composure + 0.15×technique + 0.15×offTheBall
```

### 7.3 Conversão gol (não linear direta)
```text
// xG É a probabilidade esperada; aplicar leve ajuste de goleiro:
saveBoost = (gkQuality / 100) × 0.12        // máx -12% na conversão
P(goal) = clamp(xG × (1 - saveBoost) × rngLogistic, 0.01, 0.85)

// Para pênalti: P(goal) = 0.78 × (1 - saveBoost × 0.5)
```

**Taxa de defesa esperada:** goleiro médio (70) salva **~68–72%** dos chutes no gol.  
**Conversão total:** ~10–12% de todas as finalizações; ~28–32% dos chutes no alvo.

---

## 8. Goleiros

```text
gkQuality = 0.40×positioning + 0.35×anticipation + 0.15×composure + 0.10×concentration

// Influência em 3 eixos:
saveProbability  = baseSave × (0.8 + gkQuality/250)      // chutes no alvo
xG_reduction     = (gkQuality / 100) × 0.12               // todas as chances
rebound_control  = gkQuality / 100                       // segundas bolas
```

---

## 9. Táticas — modificadores de CRIAÇÃO (não de conversão)

| Estilo | Entradas terço | Chutes | xG/chance | Perda posse |
|--------|----------------|--------|-----------|-------------|
| Tiki-Taka | +8% | −5% | +5% | +10% |
| Gegenpressing | +5% | +8% | −3% | −15% (recupera) |
| Contra-Ataque | −10% | −8% | +12% | +5% |
| Posse Vertical | +3% | +3% | +2% | +2% |
| Bloco Baixo | −15% | −12% | −8% | −8% |

**Regra:** tática altera **volume e qualidade de chances**, não multiplica `P(gol)` diretamente.

---

## 10. Energia e moral

### Energia
```text
fatigueMod = interpolate(energy, [100→1.0, 70→0.95, 50→0.88, 30→0.78, 15→0.65])
// Aplica em: passe, drible, shotQuality (NÃO em xG_base)
// Min 75+: sem penalidade. Min 80+: fadiga reduz chutes em 15%.
```

### Moral
```text
// Moral afeta CONSISTÊNCIA (variância), não média de gols:
consistencyMod ∈ [0.92, 1.08]   // reduzido de [0.75, 1.25]
errorRateMod   ∈ [0.95, 1.10]   // erros técnicos, não conversão de xG
```

---

## 11. Contexto

| Fator | Efeito máximo |
|-------|---------------|
| Mando de campo | +3% xG criado, +2% passes |
| Pressão (jogo decisivo) | −5% composure, +8% erros |
| Adversário forte | −10% entradas terço |
| Chuva | −6% passes, −4% xG |
| Placar (perdendo) | +12% mentalidade ofensiva, +8% chutes, −5% qualidade |

**Teto combinado de contexto:** ±12% em qualquer eixo.

---

## 12. Fluxo completo balanceado

```
INICIAR_PARTIDA
  para cada POSSE até fim dos 90 min:
    zona ← MEIO (ou DEF após gol)
    threat ← 20
    passesNaPosse ← 0

    enquanto posse_ativa:
      jogador ← escolher_com_bola()
      ação ← decidir(zona, threat, tática)

      se ação == PASSE:
        resultado ← resolver_passe()
        se falha: posse_ativa ← false; BREAK
        passesNaPosse++
        threat += f(qualidade_passe)
        zona ← progressão_ou_mantém(zona, resultado)

      se ação == DRIBLE:
        ...

      se zona == OFENSIVA e passesNaPosse >= 3 e threat >= 55:
        se rng() < P_chute(threat):
          chance ← classificar_chance(zona, threat, contexto)
          xG ← calcular_xG(chance)
          se rng() < P_gol(xG, goleiro):
            GOL → reiniciar no meio
          senão:
            posse_ativa ← false  // defesa/escanteio
          BREAK

    registrar_estatísticas_posse()
```

---

## 13. Pseudocódigo da engine balanceada

Ver implementação em `src/engine/balance/` e `src/engine/simulation/possessionSequence.ts`.

---

## 14. Constantes calibradas (implementação)

| Constante | Valor antigo | Valor novo |
|-----------|--------------|------------|
| ticksPerMinute | 6 | **1** (macro por posse) |
| P(chute\|ofensiva) por tick | 0,28 | **N/A** (modelo por posse) |
| P(chute\|ameaça alta) | — | **0,22** |
| K disputa | ~1 | **45** |
| goalChance direto | ~0,50 | **xG 0,04–0,42** |
| advanceChance max | 0,70 | **0,38** |
| Posses/partida | ~540 | **~200** |
