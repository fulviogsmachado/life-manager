# GDD COMPLETO DO "LIFE MANAGER"

## 1. Visão Geral do Jogo
**Título:** Life Manager
**Gênero:** Gerenciamento de Futebol (Sports Management Simulation)
**Conceito Central:** Um simulador de futebol profundo e realista, onde as decisões do jogador (treinador) têm impacto significativo e as interações entre os diversos sistemas geram uma narrativa emergente e imprevisível.
**Público-Alvo:** Fãs de jogos de gerenciamento de futebol que buscam profundidade e realismo.
**Diferenciais:** Sistema de Atributo Efetivo dinâmico, moral e energia com impacto não linear, sistema de promessas e liderança, simulação de partida detalhada e não binária, desenvolvimento de jogadores com potencial dinâmico.

## 2. Mecânica Central do Jogo: O Motor de Simulação (Backend)
Todo o motor de simulação de partidas deve ser implementado no backend.

**2.1. As Quatro Camadas Interativas:** O desempenho final em campo é o resultado da combinação dinâmica entre: Atributos do Jogador, Contexto Tático, Estado Físico, Estado Psicológico.

**2.2. Atributos do Jogador (Atributo Base):**
*   **Físicos:** Velocidade, Aceleração, Resistência, Força, Equilíbrio, Agilidade, Impulsão.
*   **Técnicos:** Passe, Primeiro Toque, Finta (Drible), Finalização, Desarme, Marcação, Cruzamento, Técnica.
*   **Mentais:** Decisão, Posicionamento (defensivo), Sem Bola (ofensivo), Visão de Jogo, Compostura, Antecipação, Trabalho de Equipa, Índice de Trabalho, Concentração, Agressividade.

**2.3. Fórmula Central do Atributo Efetivo:** 
`Atributo Efetivo = Atributo Base × Multiplicador_Mentalidade × Multiplicador_Tatica × Multiplicador_Energia × Multiplicador_Moral × Multiplicador_Contexto`

**2.4. Detalhamento dos Multiplicadores:**
*   **Multiplicador_Mentalidade:** 7 Mentalidades (Muito Defensiva a Muito Atacante). Impacto percentual condicionado.
*   **Multiplicador_Tatica:** 5 Estilos de Jogo. Combinação com a posição aplica bônus/penalidades.
*   **Multiplicador_Energia:** Degradação em 3 camadas (Física > Técnica > Mental). Risco de lesão.
*   **Multiplicador_Moral:** Individual e Coletiva. Afeta técnica sob pressão, consistência e erros.
*   **Multiplicador_Contexto:** Pressão, Placar, Adversário, Ambiente, Eventos dinâmicos.

**2.5. Simulação da Partida (Motor de Eventos):**
*   Loop Principal: tick → decisão → ação → disputa → resultado → novo estado.
*   Resolução não binária para Passe, Drible, Finalização. Eventos especiais e lesões.

## 3. Desenvolvimento de Jogadores
*   **Fórmula:** `Growth = Base_Training_Effect × (Minutos_Jogados / Ideal) × Moral × Profissionalismo × Fator_Idade`
*   Efeito da idade (curvas de crescimento/declínio) e Lesões.

## 4. Áreas de Gerenciamento do Clube
*   **Finanças:** Cálculo de receitas, despesas, orçamento e Fair Play.
*   **Transferências:** Valor de mercado dinâmico, negociação AI, contratos.
*   **Scouting:** Precisão baseada em atributos do scout.
*   **Staff:** Impacto do treinador, fisioterapeuta, olheiro nas mecânicas.
*   **Treinamento:** Carga semanal afetando evolução e fadiga.
*   **Estádio:** Capacidade, finanças e moral.
*   **Reputação:** Ciclo de feedbacks e impacto em receitas e moral.

## 5. Arquitetura do Sistema
*   **Estado do Jogo:** Tempo, posse, zona.
*   **Estado dos Jogadores:** Energia, moral, atributos ajustados.
*   **Engine de Eventos:** Loop de simulação.
