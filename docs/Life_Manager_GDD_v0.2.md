# Life Manager — Game Design Document (GDD)

**Versão:** 0.2 (Visão Completa + MVP em construção)
**Gênero:** RPG de carreira de técnico de futebol / Manager
**Plataforma alvo:** Web (React + TypeScript + Vite + Tailwind v4 + Zustand)
**Inspirações:** Brasfoot (gestão simples e direta) + Football Manager (notícias, treinos, comissão técnica, profundidade de carreira)
**Autor do GDD:** Fulvio (game design) — desenvolvimento via Cursor
**Responsável pelo banco de dados:** Fulvio
**Tema visual:** Escuro estilo FM (mantido). Os wireframes definem LAYOUT e ESTRUTURA, não as cores.

---

## 0. Como ler este documento

Este GDD descreve a **visão completa** do Life Manager (revelada pelos 22 wireframes),
mas a construção é **incremental**. Cada seção marca o status:

- ✅ **PRONTO** — já construído e testado.
- 🔵 **EM CONSTRUÇÃO** — sendo feito agora.
- ⬜ **PLANEJADO** — documentado, ainda não construído (pós-MVP).

A regra de ouro continua: documentar tudo, construir por fases, nunca inchar de uma vez.

---

## 1. Visão Geral (Conceito)

**Life Manager** é um RPG de carreira onde o jogador encarna um **técnico de futebol como pessoa**,
não apenas um gerente de clube. O futebol é o cenário; o protagonista é a trajetória de vida e
carreira do treinador.

O coração do jogo é a **progressão pessoal**: para ter sucesso dentro de campo, o técnico precisa
se desenvolver fora dele — estudar formações, tirar licenças, aprender idiomas, gerir suas finanças
pessoais. Tudo isso custa os dois recursos mais escassos do jogo: **tempo** (a vida corre em dias
até a aposentadoria) e **dinheiro**.

É um **jogo deliberadamente difícil**: nunca há recursos suficientes para destravar tudo.
Cada escolha de carreira fecha outras portas. Errar a alocação de tempo/dinheiro custa anos.

### Pitch de uma frase
> Comece como um técnico amador e construa uma carreira de uma vida inteira até a aposentadoria,
> equilibrando estudos, finanças pessoais e resultados em campo num mundo que não perdoa más decisões.

---

## 2. Pilares de Design

1. **O técnico é o personagem.** Atributos, habilidades, reputação e finanças pessoais são o centro.
2. **Progressão destrava sucesso.** Investir em si mesmo (formações, idiomas, licença) é o que faz vencer.
3. **Recursos escassos = dificuldade.** Tempo e dinheiro nunca bastam. A vida é finita (aposenta 65–75).
4. **Sem game over, mas com estagnação.** Fracassar condena à irrelevância, não a uma tela de fim.
5. **Escopo controlado.** Profundidade no núcleo, largura adicionada fase a fase.

---

## 3. Estrutura de Navegação (dos wireframes)

A interface tem uma **Sidebar** fixa à esquerda, um **TopBar** no topo (saudação + Data + botão Avançar),
e um **Cartão do Técnico** no rodapé da sidebar (Foto, Nome, Idade, Reputação, Licença, Finança pessoal),
sempre visível.

### Itens da Sidebar
| Item | Status | Conteúdo |
|---|---|---|
| **Escritório** | ✅/🔵 | Home: próximo compromisso, notícias, tabela do campeonato, atributos |
| **Caixa de Entrada** | 🔵 | E-mails (diretoria, imprensa, jogador, cursos, propostas, mercado) + respostas |
| **Clube** | ⬜ | Abas: Elenco, Tática, Treino, Comissão Técnica, Departamento Médico, Categoria de Base, Diretoria |
| **Mercado** | ⬜ | Abas: Jogadores, Comissão Técnica, Olheiros, Status |
| **Calendário** | ⬜ | Calendário com marcar/cancelar amistosos + legenda |
| **Carreira** | 🔵 | Abas: Perfil Técnico, Cursos, Licenças e Idiomas, Proposta de Emprego |

> Nota: no MVP atual, "Desenvolvimento" e "Escalação" são telas próprias. Na visão completa, elas
> são absorvidas: Desenvolvimento → aba **Carreira › Cursos / Licenças e Idiomas**; Escalação →
> aba **Clube › Tática** e **Clube › Elenco**. A migração é incremental.

---

## 4. Personagem do Técnico ✅

### 4.1 Criação de personagem ✅
- Idade inicial: livre, ≥ 18 anos (define anos até a aposentadoria 65–75; não afeta força inicial).
- Distribuição de pontos iniciais: pool de **12 pontos**, base **5** por atributo, teto **10** na criação.
- Licença inicial: **CBF-C** (`license_cbf_c`).
- Finanças iniciais: saldo R$ 10.000, despesas semanais R$ 1.500. Reputação inicial 10.

### 4.2 Atributos ✅
Tática, Liderança, Gestão de Elenco, Mídia/Imprensa, Finanças, Idiomas (1–20).
Sobem por estudo (rápido, custa tempo+dinheiro) e por experiência em jogos (lento, passivo).

### 4.3 Habilidades ✅
Licenças (CBF-C → B → A → PRO), Formações dominadas, Idiomas fluentes.
Atributos são pré-requisito de habilidades (gates). Ver `skills.ts`.

### 4.4 Ciclo de vida ✅
Aposentadoria 65–75. Idade é o relógio mestre.

### 4.5 Missões pessoais ⬜ (novo, do wireframe Carreira › Perfil Técnico)
- Pequenas metas que, ao cumpridas, dão bônus de atributo (ex: "Vença 3 jogos seguidos → +1 Liderança").
- Aparecem na aba Carreira › Perfil Técnico, ao lado do histórico de títulos.

---

## 5. Recursos e Economia ✅
- **Tempo:** dias; avanço por "até o próximo evento".
- **Dinheiro:** salário (clube) + premiação + bicos no desemprego; despesas pessoais correm sempre.
- Dívida de balanceamento registrada: calibrar custo/tempo de estudo, salário e despesas em conjunto.

---

## 6. Tela CLUBE ⬜ (abas dos wireframes)

A tela Clube concentra a gestão esportiva, em abas:

### 6.1 Elenco
- Lista de jogadores: nome, atributos, tempo de contrato, moral, ação de mercado
  (colocar à venda, emprestar, dispensar).

### 6.2 Tática 🔵 (parte vem com a partida)
- Campo ilustrando a formação escolhida.
- Painéis: Formações, Estilo de Jogo, Estilo de Marcação, Linha de Defesa.
- Dicas do auxiliar baseadas no próximo jogo.

### 6.3 Treino ⬜
- Dias da semana com o treino atribuído a cada dia.
- Tipos de treino; treino individual; dicas da comissão técnica.

### 6.4 Comissão Técnica ⬜
- Dados da comissão (nome, atributos, tempo de contrato, ações de mercado).
- Tamanho da comissão disponível (vagas por porte do clube).

### 6.5 Departamento Médico ⬜
- Jogadores lesionados: nome, tipo de lesão, tempo de recuperação.
- Dicas dos preparadores físico e médico.

### 6.6 Categoria de Base ⬜
- Jogadores das categorias de base; promoção ao elenco principal.

### 6.7 Diretoria ⬜
- Objetivos da diretoria, finanças e orçamentos, moral/confiança.

---

## 7. Tela MERCADO ⬜ (abas dos wireframes)

### 7.1 Jogadores
- Janela de transferência; jogadores com dados e atributos; dicas de olheiros.

### 7.2 Comissão Técnica
- Lista de profissionais (auxiliar, preparador físico, fisioterapeuta, médico) com atributos e ações.

### 7.3 Olheiros
- Olheiros disponíveis; escolher continente; escolher posição a buscar; dica de olheiro por necessidade.

### 7.4 Status
- Status das negociações de jogadores e de comissão técnica em andamento.

---

## 8. Tela CALENDÁRIO ⬜
- Calendário visual; marcar/cancelar amistosos clicando no dia; legenda (jogos, cursos, folgas).

---

## 9. Tela CARREIRA 🔵 (abas dos wireframes)

### 9.1 Perfil Técnico
- Clube atual com aproveitamento (vitórias/empates/derrotas).
- Missões pessoais para subir atributos.
- Perfil completo com títulos da carreira.

### 9.2 Cursos ✅ (atual "Desenvolvimento")
- Compra de atributos (estudo).

### 9.3 Licenças e Idiomas ✅ (atual "Desenvolvimento")
- Licenças (gates de carreira) e idiomas (entrosamento).

### 9.4 Proposta de Emprego ✅
- Propostas para aceitar; ao clicar, mostra os objetivos da diretoria daquele clube.

---

## 10. Tela CAIXA DE ENTRADA 🔵
- Coluna de e-mails por tipo: Diretoria, Imprensa, Jogador, Conclusão de Cursos, Proposta de Times,
  Conclusão de Mercado.
- Corpo da mensagem ao centro.
- Respostas prontas: Positiva, Neutra, Agressiva (cada uma afeta moral/relacionamento/reputação).

---

## 11. SISTEMA DE PARTIDA 🔵 (construção atual — detalhado)

Fluxo em quatro fases: **Pré → Ao Vivo → Intervalo → Pós**.

### 11.1 Abordagem técnica (decidida)
**O motor calcula, a tela revela.** O `matchEngine` (já existente e testado) simula a partida
inteira ao apertar "Iniciar" (placar + todos os lances com minuto e autor). A tela ao vivo é um
"player": revela os lances minuto a minuto. As **ações do técnico** (substituição, postura,
instruções por setor) **recalculam o restante da partida** a partir do minuto da ação, usando a
nova força/configuração do time. Reaproveita o motor; é leve e determinístico.

### 11.2 PRÉ-PARTIDA (wireframe telaprepartida)
Layout: campo ilustrando a formação à esquerda; painéis à direita.
- Conferir/ajustar: Formação, Estilo de Jogo, Estilo de Marcação, Linha de Defesa.
- Dicas do auxiliar baseadas no adversário do dia.
- Botão "Iniciar partida".

### 11.3 AO VIVO (wireframe telapartida)
Layout: placar no topo (Escudo, Time A `X x Y` Time B, Escudo).
- **Esquerda:** Elenco (titulares + reservas, para substituições).
- **Centro-superior:** painéis de Formação / Linha de Defesa.
- **Centro-inferior:** Mentalidade de Jogo + Estatística da partida (posse, finalizações, etc.).
- **Direita:** Dicas do auxiliar (reativas ao placar/contexto).
- Linha do tempo revelando os lances conforme o relógio avança (play / pause / velocidade).
- **Ações do técnico ao vivo:**
  - **Substituições:** limitadas (config, ex: 5), escolhendo quem sai e quem entra dos reservas.
  - **Postura/Mentalidade:** ex: muito defensiva → muito ofensiva.
  - **Instruções por setor:** ataque, meio, defesa (ex: subir a linha, marcação mais forte).
  - Cada ação recalcula o restante da partida a partir daquele minuto.

### 11.4 INTERVALO (wireframe telaintervalo)
- Parada no minuto 45.
- Mesmos painéis do ao vivo; momento dedicado para ajustes táticos e substituições.
- "Jogador da partida e dados dele" em destaque.
- Botão "Iniciar segundo tempo".

### 11.5 PÓS-PARTIDA (wireframe telapospartida)
- Placar final + foto/aproveitamento dos dois treinadores.
- **Estatística da partida** (posse, finalizações, escanteios, etc.).
- **Notas dos jogadores (0–10)**, calculadas a partir de:
  - Participação em gols (marcou/assistiu): grande bônus.
  - Resultado da equipe (vitória puxa as notas para cima; derrota para baixo).
  - Posição/desempenho defensivo (gols sofridos penalizam defensores e goleiro).
  - Fórmula base documentada e ajustável (constantes).
- **Melhor em campo** (maior nota).
- **Impacto na confiança da diretoria** (já existente) e na reputação.

### 11.6 Notas dos jogadores — fórmula (rascunho, ajustável)
```
nota_base = 6.0
+ gols * 1.0
+ assistências * 0.6
+ (vitória ? +0.8 : empate ? +0.1 : -0.6)
- (para defensores/goleiro) gols_sofridos * 0.3
± ajuste por nota de desempenho aleatória controlada (pequena)
clamp final entre 0.0 e 10.0
```

---

## 12. Motor de Partida (texto/cálculo) ✅
Resultado por cálculo + aleatoriedade controlada (Poisson nos gols, seed determinística).
`teamStrength` agrega elenco, formação dominada, comissão e atributos do técnico.
Calibração de zebras: pendente para a rodada de balanceamento (testar forças desiguais).

---

## 13. Carreira, Demissão e Desemprego ✅
Contratação gated por licença/reputação; salário por porte; confiança da diretoria reage a
resultados; demissão abaixo do limiar; janela de desemprego com bicos (comentarista). Sem game over.

---

## 14. Entidades de Dados (atualizado)

> Dados reais (clubes/jogadores/nacionalidades) serão preenchidos pelo Fulvio NO FINAL.
> Até lá, o jogo roda com **ligas e clubes gerados** para testar a logística completa.

- **Técnico:** + missões pessoais, títulos, aproveitamento.
- **Skill/Licença, Liga, Clube, Player, StaffMember, Match, CareerEvent** (já definidos).
- **Novos (pós-MVP):** Lesão (tipo, duração), JogadorBase (categoria de base), Olheiro
  (continente, especialidade), Negociação (status), Treino (tipo, dia), Amistoso, EstiloDeJogo,
  InstruçãoTática (por setor), NotaDeJogador (por partida), Email (tipo, corpo, respostas).

---

## 15. Roadmap de Fases (atualizado)

| Fase | Conteúdo | Status |
|---|---|---|
| **0.1** | Núcleo: criação, progressão, tempo, escalação, motor texto, carreira | ✅ |
| **0.2** | Sistema de partida completo (pré/ao vivo/intervalo/pós) + ações ao vivo | 🔵 |
| **0.3** | Migração da navegação para a estrutura dos wireframes (Clube/Mercado/Carreira em abas) | ⬜ |
| **0.4** | Caixa de Entrada completa (e-mails + respostas) | ⬜ |
| **0.5** | Mercado de jogadores + Olheiros + Status de negociação | ⬜ |
| **0.6** | Mercado de comissão técnica + vagas + multas | ⬜ |
| **0.7** | Treinos (semana) + Departamento Médico (lesões) | ⬜ |
| **0.8** | Categoria de base | ⬜ |
| **0.9** | Calendário + amistosos | ⬜ |
| **0.10** | Múltiplas ligas/divisões + acesso/rebaixamento | ⬜ |
| **1.0** | Banco de dados real (Fulvio) + balanceamento final + nacionalidades completas | ⬜ |

---

## 16. Convenções Técnicas ✅
- Stack: React + TS + Vite + Tailwind v4 + Zustand + lucide-react.
- Identificadores em inglês; UI e comentários em PT-BR.
- `npm run build` / `npx tsc -b` em modo estrito antes de cada entrega.
- Cursor deve sinalizar e perguntar antes de desviar do GDD.
- Tema escuro FM mantido; wireframes = blueprint de layout, não de cor.

---

## 17. Dívidas e Pendências Registradas
- **Balanceamento:** custo/tempo de estudo + salário + despesas + zebras do motor → calibrar juntos.
- **Banco de dados real:** adiado para o fim; jogo roda com dados gerados até lá.
- **Nacionalidades completas:** entram quando o sistema de idiomas estiver consolidado.

---

*Fim do GDD v0.2 — Life Manager.*
