# Life Manager — Game Design Document (GDD)

**Versão:** 0.1 (MVP)
**Gênero:** RPG de carreira de técnico de futebol / Manager
**Plataforma alvo:** Web (React + TypeScript + Vite + Tailwind v4 + Zustand)
**Inspirações:** Brasfoot (gestão simples e direta) + Football Manager (notícias, treinos, comissão técnica, profundidade de carreira)
**Autor do GDD:** Fulvio (game design) — desenvolvimento via Cursor
**Responsável pelo banco de dados:** Fulvio

---

## 1. Visão Geral (Conceito)

**Life Manager** é um RPG de carreira onde o jogador encarna um **técnico de futebol como pessoa**, não apenas um gerente de clube. O futebol é o cenário; o protagonista é a trajetória de vida e carreira do treinador.

O coração do jogo é a **progressão pessoal**: para ter sucesso dentro de campo, o técnico precisa se desenvolver fora dele — estudar formações, tirar licenças, aprender idiomas, gerir suas finanças pessoais. Tudo isso custa os dois recursos mais escassos do jogo: **tempo** (a vida corre em dias até a aposentadoria) e **dinheiro**.

É um **jogo deliberadamente difícil**: nunca há recursos suficientes para destravar tudo. Cada escolha de carreira fecha outras portas. Errar a alocação de tempo/dinheiro custa anos.

### Pitch de uma frase
> Comece como um técnico amador e construa uma carreira de uma vida inteira até a aposentadoria, equilibrando estudos, finanças pessoais e resultados em campo num mundo que não perdoa más decisões.

---

## 2. Pilares de Design

1. **O técnico é o personagem.** Atributos, habilidades, reputação e finanças pessoais são o centro. O clube é o contexto onde esses atributos são testados.
2. **Progressão destrava sucesso.** Você não vence só escalando bem — vence porque investiu em si mesmo (formações dominadas, idioma do elenco, licença adequada).
3. **Recursos escassos = dificuldade.** Tempo e dinheiro nunca bastam. A vida é finita (aposentadoria aos 65–75).
4. **Sem game over, mas com estagnação.** Fracassar não reinicia o jogo; condena à irrelevância (desemprego, bicos, anos perdidos).
5. **Escopo controlado.** Profundidade no núcleo (RPG do técnico), largura adicionada de forma incremental (mais ligas, mercado, etc.).

---

## 3. Loop Central de Jogo

```
┌─────────────────────────────────────────────────────────┐
│                                                          │
│   AVANÇAR TEMPO (dias) ──► EVENTO (partida, curso,       │
│        ▲                    proposta, reunião, fim de     │
│        │                    contrato)                     │
│        │                         │                        │
│        │                         ▼                        │
│   GERIR RECURSOS  ◄──── DECISÃO (escalar, estudar,        │
│   (tempo/dinheiro)       aceitar proposta, investir)      │
│        │                         │                        │
│        │                         ▼                        │
│        └────────── CONSEQUÊNCIA (resultado, evolução,     │
│                     reputação, finanças, demissão)        │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

O tempo roda em **dias**, mas o jogador avança em blocos via botão **"avançar até o próximo evento"**. O jogo só interrompe quando há uma decisão real: partida, fim de curso, proposta de clube, reunião de diretoria, fim de contrato. No MVP os tipos de evento são poucos; serão adicionados gradualmente.

---

## 4. Personagem do Técnico

### 4.1 Criação de personagem
- **Idade inicial:** livre, ≥ 18 anos. A idade **não** afeta a força inicial — define apenas quantos anos de carreira restam até a aposentadoria (65–75).
- **Distribuição de pontos iniciais:** o jogador recebe um pool de pontos para distribuir nos atributos, independente da idade.
- **Licença inicial:** todo técnico começa com a **Licença CBF-C** (permite treinar clubes pequenos).
- **Nome, nacionalidade** (afeta idioma nativo).

### 4.2 Atributos (camada numérica, sobem gradualmente)
Conjunto inicial do MVP:

| Atributo | O que influencia |
|---|---|
| **Tática** | Bônus em partidas; pré-requisito de licenças e formações |
| **Liderança** | Moral/entrosamento do elenco, reação a pressão |
| **Gestão de Elenco** | Disciplina, lesões, gestão de vestiário |
| **Mídia/Imprensa** | Reputação, pressão da torcida e diretoria |
| **Finanças (Negociação)** | Salário, bônus de contrato, despesas |
| **Idiomas** | Entrosamento com elenco (idioma do plantel) |

**Como sobem:** modelo híbrido.
- **Estudando** (gasta tempo + dinheiro) → sobe mais rápido, sob controle do jogador.
- **Experiência em jogos** → sobe devagar, passivamente, pela prática.

### 4.3 Habilidades (camada destravada — sim/não)
Habilidades são marcos discretos. Funcionam como **gates** (requisitos para algo) ou **bônus fixos**. Atributos são **pré-requisito** para destravá-las.

**Exemplo concreto (Licença CBF-A):**
> Requisitos: `Tática ≥ 12`, `Gestão ≥ 10`, possuir `Licença CBF-B`, R$ 40.000, 8 semanas de curso.
> Se faltar `Tática 12`, a licença aparece **bloqueada (cinza)** com a dica do que falta. O jogador precisa primeiro estudar tática até 12 para o curso abrir.

Cadeias de habilidades do MVP:
- **Licenças (gate de carreira):** CBF-C (inicial) → CBF-B → CBF-A → Pro. Cada nível destrava treinar clubes/ligas de maior porte.
- **Formações (bônus tático):** dominar 1–2 formações no MVP (ex: 4-3-3, 4-4-2). Jogar na formação dominada concede bônus em partida.
- **Idioma (bônus de entrosamento):** 1 idioma estudável no MVP. Fluência aumenta entrosamento do elenco.

### 4.4 Ciclo de vida e aposentadoria
- A carreira termina entre **65 e 75 anos** (aposentadoria).
- A idade é o **relógio mestre**: cada ano gasto estudando ou desempregado tem peso real, pois reduz os anos produtivos restantes.
- O objetivo do jogador é construir o melhor legado possível dentro dessa vida finita.

---

## 5. Recursos e Economia

### 5.1 Tempo
- Roda em **dias**.
- Estudos consomem blocos de tempo (semanas/temporadas).
- A vida é finita → o tempo é, ao mesmo tempo, recurso de curto prazo (temporada) e de longo prazo (carreira).

### 5.2 Dinheiro (finanças pessoais do técnico)
**Fontes de renda:**
- Salário do clube atual
- Bônus por resultado (premiação)
- Patrocínios (entram em fases posteriores; no MVP, simplificados)
- **Bicos durante o desemprego** (ex: comentarista) — renda de sobrevivência

**Despesas:**
- Despesas pessoais (custo de vida fixo, constante)
- Cursos e estudos (custo + tempo)

A pressão financeira é permanente: as despesas pessoais correm independentemente de você ter clube, forçando escolhas entre sobреviver, estudar e progredir.

---

## 6. Comissão Técnica

- Ao assumir um clube, o técnico **herda** a comissão já pré-montada (não monta do zero).
- Cada clube tem um **número fixo de vagas** na comissão, proporcional ao seu porte (clube grande = mais vagas).
- Cada membro possui **atributos próprios** (modelados como um jogador/staff) e concede **bônus** conforme sua função (ex: preparador físico reduz lesões; auxiliar técnico soma à Tática em jogo; analista melhora leitura de adversário).
- **Mercado de comissão (fora do MVP):** contratar exige vaga livre; sem vaga, é preciso demitir alguém antes; demitir custa **multa rescisória**.
- **Pagamento:** o **clube** paga salários e multas da comissão, mas dentro de um **orçamento limitado** — disputado entre comissão, elenco e estrutura.

> No MVP: a comissão herdada já concede bônus, mas ainda **não** há mercado para contratar/demitir.

---

## 7. Gestão de Time

- Escalar os **11 titulares**.
- Escolher **formação** e **tática** básica.
- Bônus aplicados quando a formação escolhida é uma que o técnico **domina** (habilidade).
- **Transferências/mercado de jogadores ficam fora do MVP** — no v0.1 joga-se com o elenco herdado.

---

## 8. Motor de Partida (texto)

A partida é apresentada **em texto** (resultado + eventos narrados, ex: "Gol aos 23' de Fulano").

**Importante:** o resultado **não é sorteio puro**. Sai de um cálculo:

```
Força do confronto = (Força do elenco escalado)
                   + (Bônus tático: formação dominada, atributo Tática)
                   + (Moral / entrosamento: Liderança, Idioma)
                   + (Bônus da comissão técnica)
                   ± (Fator aleatório controlado)
```

As decisões do jogador (escalação, formação, investimento em si mesmo) realmente alteram a probabilidade de vitória. Os eventos de texto são **gerados a partir** dessa simulação, não independentes dela.

---

## 9. Carreira, Demissão e Desemprego

- O técnico é contratado por clubes compatíveis com sua **licença** e **reputação**.
- Maus resultados → pressão da diretoria → **demissão**.
- **Não há game over.** Demitido, o técnico entra numa **janela de desemprego**:
  - Sem salário de clube; despesas pessoais continuam correndo.
  - Pode aceitar **bicos** (ex: comentarista) para gerar renda de sobrevivência.
  - Aguarda novas propostas, que dependem da reputação acumulada.
- O "fracasso" real é chegar perto da aposentadoria sem legado — não uma tela de fim.

---

## 10. Escopo do MVP (v0.1)

### Dentro do MVP
- **1 técnico, 1 liga:** Brasileirão Série A.
- **Ciclo de vida:** criação do técnico → idade inicial → relógio em dias → aposentadoria.
- **Progressão pessoal:** atributos + 2–3 cadeias de habilidades (licenças, 1–2 formações, 1 idioma).
- **Tempo/dinheiro escassos:** salário + despesas pessoais + custo de estudos.
- **Gestão de time básica:** escalar 11, escolher formação/tática.
- **Motor de partida em texto** (cálculo + aleatoriedade controlada).
- **Comissão herdada** com bônus (sem mercado).
- **Demissão → janela de desemprego** com 1 tipo de bico.
- **Notícias simples** (resultados, propostas).

### Fora do MVP (fases seguintes)
- Transferências / mercado de jogadores.
- Múltiplas ligas e ligas estrangeiras.
- Mercado de comissão técnica (contratar/demitir com multa).
- Treinos detalhados, lesões, scouting profundo.
- Patrocínios e fontes de renda complexas.
- Mídia/imprensa interativa, relacionamentos pessoais (família, saúde).

### Lógica do corte
O MVP prova o **loop central do RPG** (evoluir o técnico destrava sucesso) com o mínimo de conteúdo. Tudo que é "largura" (mais ligas, mais jogadores, mais sistemas) é adiado — pois é exatamente esse tipo de expansão que inflou o escopo anteriormente.

---

## 11. Entidades de Dados (visão de alto nível)

> Detalhamento e povoamento são responsabilidade do Fulvio. Esta seção apenas lista as entidades que o jogo precisa.

- **Técnico (jogador):** nome, idade, nacionalidade, idioma nativo, atributos, habilidades/licenças, finanças pessoais, reputação, histórico de carreira.
- **Habilidade/Licença:** id, tipo (licença/formação/idioma), requisitos (atributos + dinheiro + tempo + pré-requisito), efeito/bônus.
- **Liga:** id, nome, divisão, país.
- **Clube:** id, nome, liga, porte (define vagas de comissão e orçamento), reputação, orçamento.
- **Jogador (elenco):** id, nome, posição, atributos, clube.
- **Membro de comissão (staff):** id, nome, função, atributos, bônus, salário.
- **Partida:** clubes, escalações, resultado, eventos narrados.
- **Evento de carreira:** tipo (proposta, demissão, curso concluído, reunião), data, payload.

---

## 12. Roadmap de Fases (pós-MVP)

| Fase | Conteúdo |
|---|---|
| **0.1 (MVP)** | Núcleo jogável: 1 liga, RPG do técnico, partida texto, comissão herdada |
| **0.2** | Mercado de jogadores (transferências básicas) |
| **0.3** | Mercado de comissão técnica (contratar/demitir, multas) |
| **0.4** | Múltiplas ligas brasileiras (B, C, D) + acesso/rebaixamento |
| **0.5** | Treinos, lesões, scouting |
| **0.6** | Ligas estrangeiras + idiomas relevantes |
| **0.7** | Patrocínios, mídia interativa, vida pessoal (família, saúde) |

---

## 13. Convenções Técnicas

- **Stack:** React + TypeScript + Vite + Tailwind v4 (`@tailwindcss/vite`, `@import "tailwindcss"`), Zustand, `lucide-react`.
- **Idioma:** identificadores de código em **inglês**; rótulos de UI e comentários em **português do Brasil**.
- **Qualidade:** todo código verificado via `npm run build` / `npx tsc -b` em modo estrito antes da entrega.
- **Fidelidade ao GDD:** o desenvolvedor (Cursor) deve **sinalizar e perguntar** antes de desviar do GDD; nunca assumir silenciosamente.

---

*Fim do GDD v0.1 — Life Manager.*
