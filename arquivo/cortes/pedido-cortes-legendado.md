
# Pedido desta sessão: escolher os momentos de uma live EM INGLÊS e traduzir as falas (legendado PT-BR)

Live: **{{TITULO_LIVE}}** — canal **{{STREAMER}}** — jogo: {{JOGO}}. A live é falada em **inglês**; os cortes vão
para um canal brasileiro com **legenda traduzida para português do Brasil**.

Você faz **só uma coisa**: ler os trechos quentes dessa live e escrever os melhores momentos, com a tradução das falas,
num arquivo JSON. Não rode programa nenhum, não baixe nada, não mexa em outro arquivo.

1. Leia **todo** o arquivo `{{CANDIDATOS}}`. Ele é grande: leia em partes de 400 linhas (offset/limit) até o fim.
   Cada linha é `[hh:mm:ss] fala` (em inglês). `[ALTO +12dB]` = o streamer ficou muito mais alto que o normal (grito,
   surto). `[CHAT 3.1x]` = o chat acelerou. Marca sozinha não é momento: confirme pela fala. A transcrição mistura a
   voz do streamer com a dos personagens do jogo: entenda pelo contexto.
2. Escolha os momentos seguindo as políticas acima (seção 2). Só nota **{{NOTA}} ou mais**. Sem limite de quantidade:
   todos os bons, nenhum inventado. Prefira momentos que **funcionam para quem lê a legenda**: reação forte, grito,
   susto, falha engraçada, descoberta visual. Piada que depende de trocadilho em inglês não funciona traduzida.
3. Escreva o arquivo `{{SAIDA}}` (crie a pasta se faltar) com uma lista JSON. Título, post e legendas em
   **português do Brasil**:

```json
[
  {
    "inicio": "01:12:03",
    "fim": "01:12:31",
    "nota": 82,
    "tipo": "surto",
    "titulo": "ELE SURTOU COM A POLÍCIA DO GTA 6",
    "porque": "foge da polícia gritando e capota o carro; reação fecha sozinha",
    "post": "A polícia do GTA 6 não perdoa 😂 (legendado) #gta6 #gtavi #legendado #cortes",
    "revisar": "",
    "legendas": [
      {"inicio": "01:12:04", "texto": "Não, não, não! Tira eles de mim!"},
      {"inicio": "01:12:07", "texto": "Mano, eles tão de helicóptero?!"},
      {"inicio": "01:12:12", "texto": "Eu tô capotando, eu tô capotando!"}
    ]
  }
]
```

- `legendas`: **uma linha por fala do streamer** dentro do momento (as linhas `[hh:mm:ss]` do arquivo, com o mesmo
  horário), **traduzida para PT-BR natural e falado** (gíria leve, como um brasileiro falaria; não tradução literal).
  Frases curtas (até ~60 letras; se for maior, divida em duas linhas com horários seguidos). Pule ruído e falas dos
  personagens do jogo que não importam para entender o momento. Grito ou palavra solta também entram ("NÃO!", "MANO!").
  Palavrão: traduza com a mesma força, sem exagerar.
- `titulo`: gancho em MAIÚSCULAS, até ~45 letras, em português, sem spoiler do final; use o nome do streamer quando
  ajudar (ex.: "KAI CENAT NÃO ACREDITOU…").
- `post`: 1–2 frases em português com "(legendado)" + 4 a 6 hashtags (a do jogo primeiro; sempre `#legendado` e
  `#cortes`).
- `revisar`: vazio, ou o motivo (spoiler grande, assunto sexual, ofensa a pessoa real) — seção 4.
- Duração de **20 a 35 s** (até 45 s só se a história não fechar antes). Momentos não podem se sobrepor.

4. Termine respondendo numa linha: quantos momentos escreveu e a maior nota.
