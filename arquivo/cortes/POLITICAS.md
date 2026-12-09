# Políticas dos cortes de lives (canal @dksgames6851)

> **ENCERRADO em 30/11/2026** pelo usuário: o canal DKS GAMES não recebe mais cortes nem postagens. Arquivo de referência.

Lidas pelo `Fazer cortes.bat` antes de cada live e enviadas ao Claude junto com o pedido. Mude aqui e faça commit.

## 1. O que entra

- **Duas trilhas, sempre para o público brasileiro** (decisão do usuário, 20/11/2026):
  - **PT-BR:** live falada em português; legenda palavra por palavra.
  - **Legendado:** live em **inglês** (os maiores streamers de GTA 6 do mundo); a legenda é a fala **traduzida para
    PT-BR** pelo Claude, frase por frase. Nada de dublagem (mata a reação e esbarra na Regra nº 2).
  - O .bat **alterna**: uma live PT-BR, a próxima em inglês. Confere o idioma pela fala depois de escutar: se não bater
    com a trilha, descarta. Outros idiomas (hindi etc.) ficam fora. Na postagem, no máximo `max_legendados_por_dia`
    (hoje 5 de 10) legendados por dia.
  - Títulos, legendas e textos de postagem sempre em português.
- **Canais com relevância** no cenário de games do Brasil (mínimo de inscritos em `config.json`), as maiores lives
  do dia por visualizações. **GTA 6 primeiro**; se não houver, outros jogos em alta.
- Só lives que já terminaram, públicas, sem trava de idade ou de membros. **Só live** (transmitida ao vivo):
  vídeo editado/postado fica de fora, mesmo de canal enorme ou dublado em PT-BR (ex.: MrBeast, 20/11/2026), porque
  quase sempre tem Content ID e rende pouco corte.
- **Nunca repetir:** toda live usada (cortada ou descartada) fica em `lives.json` e vai para o git no mesmo instante
  em que é escolhida. A busca pula qualquer live que já esteja lá, inclusive a mesma live subida de novo com outro link
  (mesmo canal + mesmo título). Dentro de uma live, os cortes nunca se sobrepõem; na postagem, o mesmo arquivo nunca
  sai duas vezes. Sempre momentos novos.
- **Decisão do usuário (19/11/2026):** cortar qualquer canal grande, sem conferir antes se o streamer libera cortes.
  Risco conhecido: reivindicação ou strike no canal. Por isso: o crédito é obrigatório e o canal que reclamar entra em
  `bloqueados` no `config.json` na hora (e nunca mais é cortado).

## 2. O que vale um corte (o Claude segue isto ao escolher)

O que as pessoas compartilham:
- primeira reação a algo do jogo (ver o mapa, um personagem, um gráfico pela primeira vez)
- descoberta absurda, segredo, easter egg, detalhe que ninguém tinha visto
- surto, grito, raiva, susto
- falha engraçada, bug, morte ridícula
- opinião forte ou polêmica sobre o jogo
- história ou piada que fecha sozinha

Jogue fora:
- o que precisa de contexto de antes para fazer sentido
- o que começa com enrolação ("é…", "então…", "tipo assim", "voltando…")
- leitura de doação, sorteio, código, propaganda, conversa sobre a própria live, pausa, tela de carregamento
- fala picada ou que a transcrição não deixa entender
- briga com o chat, ofensa a pessoa real, conteúdo sexual

**Nota de 0 a 100** (90+ = qualquer pessoa para de rolar o feed; 70–89 = bom). Só escreva momentos com a nota mínima
do `config.json` (hoje 62) ou mais. **Não há limite de quantidade**: escreva todos os momentos bons, mas nunca invente
para encher.

## 3. Formato de cada corte

- **20 a 35 segundos** (até 45 só se a história não fechar antes): retenção conta mais que tamanho. Começa 1–2 s
  antes da frase ou do grito que prende e termina logo depois da reação.
- A montagem abre com 1,5 s do clímax (gancho), dá zoom na câmera nas reações e nivela o áudio em -14 LUFS.
- Vídeo 1080×1920, 60 fps: câmera do streamer em cima, jogo embaixo (sem câmera: zoom no jogo com fundo desfocado).
- Título de gancho visível desde o primeiro quadro (é a miniatura), em MAIÚSCULAS, até ~45 letras, em português, sem
  spoiler do final. Legenda palavra por palavra, palavra falada em rosa.
- Texto do post: 1–2 frases em português + 4 a 6 hashtags (a do jogo primeiro, ex.: `#gta6`; sempre `#cortes`).
- Crédito da live (canal + link) no `.txt` de cada corte: obrigatório, nunca tire.

## 4. Revisão humana

Marque no momento `"revisar": "motivo"` quando tiver: spoiler grande da história do jogo, palavrão pesado, assunto
sexual ou de censura, ou qualquer coisa que possa dar problema no canal. Esses cortes só vão para a fila de postagem
depois que o usuário aprovar (`aprovar corte_XX` na skill postar-shorts).

## 5. Postagem

Nada é publicado pelo .bat: tudo entra na fila da skill `postar-shorts` (2 por dia, 12h e 19h, os melhores primeiro,
sem dois cortes da mesma live seguidos) e o usuário posta no YouTube Studio.
