
# Pedido desta sessão: escolher os momentos de uma live

Live: **{{TITULO_LIVE}}** — canal **{{STREAMER}}** — jogo: {{JOGO}}.

Você faz **só uma coisa**: ler os trechos quentes dessa live e escrever os melhores momentos num arquivo JSON.
Não rode programa nenhum, não baixe nada, não mexa em outro arquivo.

1. Leia **todo** o arquivo `{{CANDIDATOS}}`. Ele é grande: leia em partes de 400 linhas (offset/limit) até o fim.
   Cada linha é `[hh:mm:ss] fala`. `[ALTO +12dB]` = o streamer ficou muito mais alto que o normal (grito, surto).
   `[CHAT 3.1x]` = o chat acelerou. Marca sozinha não é momento: confirme pela fala. A transcrição erra palavras
   (principalmente quando o jogo fala em inglês): entenda pelo contexto do streamer.
2. Escolha os momentos seguindo as políticas acima (seção 2). Só nota **{{NOTA}} ou mais**. Sem limite de quantidade:
   todos os bons, nenhum inventado.
3. Escreva o arquivo `{{SAIDA}}` (crie a pasta se faltar) com uma lista JSON, tudo em **português do Brasil**:

```json
[
  {
    "inicio": "01:12:03",
    "fim": "01:12:41",
    "nota": 88,
    "tipo": "primeira reação",
    "titulo": "ELE NÃO ACREDITOU NO TAMANHO DO MAPA",
    "porque": "grita ao ver o mapa inteiro; fecha sozinho sem precisar de contexto",
    "post": "O tamanho do mapa do GTA 6 deixou ele sem palavras 😳 #gta6 #gtavi #gameplay #cortes",
    "revisar": ""
  }
]
```

- `titulo`: gancho em MAIÚSCULAS, até ~45 letras, sem spoiler do final; use o nome do streamer quando ajudar.
- `post`: 1–2 frases + 4 a 6 hashtags (a do jogo primeiro; sempre `#cortes`).
- `revisar`: vazio, ou o motivo (spoiler grande, palavrão pesado, assunto sexual/censura) — seção 4.
- Duração de **20 a 35 s** (até 45 s só se a história não fechar antes): só a parte que interessa. Momentos não
  podem se sobrepor.

4. Termine respondendo numa linha: quantos momentos escreveu e a maior nota.
