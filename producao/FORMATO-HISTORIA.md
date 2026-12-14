# Formato "história com gente" (padrão do Akylla e do Tamanho de Tudo desde 24/11/2026)

Aprovado pelo usuário em 24/11/2026 depois do piloto `canais/akylla/videos/catalisador-historia` (o **modelo**: copie
dele). Motivo: amigos e família diziam que os vídeos eram bons, mas com pouco contexto e pouco potencial; os vídeos
antigos (peça girando no fundo escuro) seguravam quem assistia (75% de visualização média) mas não paravam o dedo no feed.
Referências estudadas: "Riram dele por fazer o esgoto 2x maior" (FugaDasClt) e "Um velho trator imobilizou um tanque
Tiger" (BruuunoBC Clips). Aprender o ritmo e a estrutura; **nunca copiar personagens, desenho ou texto** deles.

**Desde 13/12/2026 as diretrizes de `producao/BASE-YOUTUBE.md` (gancho em pergunta, 62-75 s, série, SEO, variação) valem acima deste arquivo.**

## 0. Receita de retenção (26/11/2026, vale acima do resto deste arquivo)
O Akylla travou no mesmo teto (1,2 a 1,8 mil views por vídeo; 59% continuam assistindo, a meta é 80%). O medidor mostrou o porquê
nos vídeos do formato história: **3,5 a 4,4 mudanças na tela a cada 10 s** (os Shorts que estouram têm 13), trechos parados de até
18 s e **11 a 13 buracos de som** entre as frases. Regras (receita estudada no vídeo de referência e testada no piloto da vó, canais/jogos):
1. **62 a 75 s** (mínimo 61, máximo 80; acima de 60 s porque o TikTok só paga vídeo de mais de 1 minuto (pedido do usuário, 14/12/2026)). Roteiro mais enxuto: corte frase de contexto, nunca o conflito nem a reviravolta.
2. **Ritmo que dá para entender** (corrigido em 26/11/2026: o usuário reprovou o zoom brusco e o flash do 1º teste, "não dá pra
   entender nada"): a cada 1,5 a 2,5 s um **corte que mostra uma coisa nova** (outra pessoa, outro lugar, o objeto que a fala
   cita, o número). Cada plano mostra UMA coisa, bem enquadrada, por pelo menos 1,5 s; dentro do plano a câmera fica parada ou
   se aproxima devagar. **Proibido:** zoom de repente, flash branco nos cortes, tremida, close tão perto que não se sabe o que é,
   câmera contra o céu (estoura de branco). Mudanças extras vêm da história: expressão do boneco, chip, número contando.
3. **Rosto em close boa parte do tempo**: o boneco do kit com a cabeça ocupando ~40% da tela reagindo (surpreso, bravo, tosse).
   O **1º quadro** tem rosto grande + o gancho escrito como **pergunta ou contradição de 3 a 6 palavras** (13/12/2026).
4. **Voz sempre na frente** (corrigido em 30/11/2026: o usuário reclamou que a música atrapalhava as falas): trilha calma,
   sem vocal e sem melodia forte; **nivelada 20 dB abaixo da voz** com `python -I canais/scripts/nivelar_trilha.py public/narracao.wav
   public/trilha.mp3` e tocada com `volumeTrilha(t, PALAVRAS)` **sem números** (sobe só até -13 dB nas pausas). Efeito sonoro
   nunca em cima de uma palavra importante. Ouça 10 s do começo antes de entregar: se a música compete com a voz, baixe.
5. **Final**: pedido de **comentário de uma palavra** ligado ao tema ("Comenta FREIO se já passou por isso") e o último quadro
   emendando no primeiro (loop). Nunca pedido de inscrição.
6. **Conferência obrigatória** antes de dar o vídeo como pronto: `python -I canais/scripts/medir_video.py VIDEO.mp4 --conferir --min-dur 61 --max-dur 80`
   tem que terminar em `ok` (o .bat confere de novo e só aceita assim): ritmo, trecho parado, buracos de som, duração e **tela
   clara demais** (flash ou cena estourada). Se falhar, corrija **com cortes e luz**, nunca com zoom ou flash, e renderize de novo.
   Depois do medidor, olhe a folha de contato (1 quadro por segundo): cada quadro tem que dizer o que está acontecendo.
8. **Legenda** em MAIÚSCULAS, ~104 px, com contorno escuro (`WebkitTextStroke`), legível em fundo claro.
7. Depois de postar, em 48 h: "Continuaram assistindo" (meta 80%+), a curva de retenção (ache o segundo do degrau) e os comentários.
   Vídeo impulsionado (pago) não entra na comparação.

## 1. Roteiro: uma história, e o "por dentro" é a reviravolta
1. **Conflito em 1 segundo, com pessoa e consequência** (não "como funciona X"): "Ladrões roubam essa peça em 2 minutos",
   "Riram dele por...", "Esse prédio quase caiu porque...". O título do vídeo é esse conflito.
2. **Contexto em 1 frase**: ano, lugar, quem (personagem real: inventor, engenheiro, mecânico, um acidente famoso).
3. **Tensão**: o problema, o desafio, o que deu errado, a dúvida.
4. **O mecanismo como solução** (a parte 3D "por dentro" que o canal faz bem), curta e clara.
5. **O número da surpresa** com **comparação brasileira** (Maracanã, Brasília, a frota de São Paulo, o Rio inteiro).
6. **Final que fecha**: pedido de comentário de uma palavra e volta ao começo (loop); nada de "se inscreva".
- **Só histórias verdadeiras**, cada fato com **duas fontes** em `fontes.md` (WebSearch/WebFetch liberados). Ficção, se um dia
  houver, só marcada como "história ficcional" na tela.
- **62 a 75 s** (seção 0); frases curtas, tom de quem conta um caso, humor leve quando couber. Voz Antônio do Edge, `--velocidade +10%`.

## 2. Visual: um mundo, não uma peça no vazio
- **Plano novo a cada 1,5 a 2,5 s**, cada um mostrando uma coisa (seção 0; sem zoom brusco nem flash) e **vários lugares** (rua, cidade, oficina, fábrica, o carro na estrada, o close por dentro).
  O piloto tem 15 cenas em 79 s. Cada cena é um grupo longe dos outros (x = 400·k) e só a da vez fica visível.
- **Gente**: o kit `canais/akylla/base/kit/boneco3d.ts`:
  - `criarBoneco(look)`: boneco próprio do canal (corpo de brinquedo, cabeça grande, olhos que piscam, emoções
    feliz/triste/bravo/surpreso/tosse/pensando, chapéu fedora/boné/capuz/capacete, óculos, bigode, gravata). Personagens reais
    ganham um visual marcante (o Houdry: fedora, óculos, bigode branco). Pés em y = 0, ~2,4 de altura.
  - `criarMultidao(n, cores, peles)`: povo instanciado com olhos (reage: tosse, pula, olha).
  - `criarQuadro(w, h, desenho)`: planta azul, lousa, cartaz, calendário (canvas; pode redesenhar a cada quadro).
  - Carro: `base/biblioteca/carro.ts` com `g.scale.setScalar(0.16)` para combinar com o boneco.
- **Números viram objetos** (pilha de barras, cotas, lousa com a conta) e a contagem chega no valor junto da fala.
- Mais claro e colorido; noite só quando a história pede. Nada de fundo azul-escuro chapado o vídeo inteiro.
- Cuidados vistos no piloto: câmera dentro de prédio/parede deixa a tela bege; névoa forte apaga a cena (smog 0,009);
  carcaça metálica grande perto da câmera estoura em branco; prédios na frente da câmera tapam tudo (deixe só a fileira do fundo).
- **Céu, luz, água e terreno** (peças da base desde 25/11/2026, testadas na demo Tacoma):
  - **HDRI sempre**: `base/ceu.ts` → `usarHdri()` no lugar do RoomEnvironment (luz ambiente e reflexo de céu nublado de verdade).
  - **Céu físico em cena de exterior**: `criarCeu(CEU_DIA | CEU_POR_DO_SOL | {...})` (Sky.js com sol). Em cena de ventania,
    `usarHdri(..., { fundo: true })` (o céu nublado vira o fundo).
  - **Água só com mar/rio, e só naquela cena**: `base/agua.ts` → `criarAgua()` + `atualizarAgua(t, ventania, solDir)`;
    `agua.visible = false` nas outras cenas (ela desenha a cena de novo para o reflexo).
  - **Terreno e floresta fora da cidade**: `base/terreno.ts` → `criarTerreno()` (cor por vértice) e `criarFloresta()` (instanciada).
  - Armadilhas da demo: (1) carregue as texturas com `useTexturas()` (`base/texturas.ts`) e monte o `<ThreeCanvas>` só depois
    (`{tx && <ThreeCanvas>...}`), senão sai quadro vazio; (2) adicione Water e Sky **depois** do `aplicarVisual3d`; (3) a caixa
    do Sky tem que caber no `camera.far` (escala 2400 = metade 1200; com far 400 use escala 700); (4) com Sky: exposição ~0,5,
    rayleigh ~2,4, turbidity ~2,5, mie 0,003 e névoa ~0,0007 (senão estoura de branco); (5) custo: na demo de 60 s a água com
    reflexo + céu + floresta subiram o render só ~10%, mas a água pode chegar perto de 2x em cena pesada; HDRI ~10% por quadro.

## 3. Tela (copie de `catalisador-historia/src/Root.tsx`)
- **Gancho** em 2 linhas grandes no 1º quadro (é a capa), some em ~3,5 s.
- **Legenda grande no centro** (y ~1130): 1 a 2 palavras por vez, Space Grotesk 92 px com contorno, a palavra falada em amarelo.
- **1 informação por vez** no topo (chip): lugar e ano, nome do personagem, o fato da cena, a conversão química, o número.
- **Chicote leve nos cortes** de cena (borrão de ~4 px e linhas fracas por ~0,2 s); nada de flash branco.
- Número grande sozinho no terço de cima quando ele é o assunto (o "16×").

## 4. Som
- Trilha o tempo todo, **20 dB abaixo da voz** (`nivelar_trilha.py` + `volumeTrilha(t, PALAVRAS)` sem números; seção 0): uma instrumental própria do ACE-Step por vídeo (`sons/trilha.py`, ~15 min). Gere logo no começo e, enquanto roda, só escreva código: **um processo pesado por vez**
  (ACE-Step usa até 7 GB; junto com render, still ou Whisper o notebook de 8 GB derruba a sessão, como em 24/11/2026).
- Efeito em cada corte (whoosh) e em cada ação (serra, tosse, plim da ideia, carimbo, moedas, máquina): `sons/efeitos.py`
  com `Mix` de `base/sons.py` (não chame o arquivo de `sons.py`: conflita com o módulo). Efeitos reais CC0 são bem-vindos.
- Final: -14 LUFS (`loudnorm`), pico até -1,5 dBTP. Sem buracos: confira com o medidor (seção 0).
  Cadeia que dá o pico certo: `-af "loudnorm=I=-14.3:TP=-3:LRA=11,aresample=192000,alimiter=limit=0.66:attack=2:release=40:level=false,aresample=48000" -c:a aac -b:a 192k`.

## 5. Ritmo de postagem e conferência
- Qualidade acima de quantidade: com esse formato, prefira **1 vídeo melhor por dia** por canal.
- Folha de contato de 1 quadro por cena antes do render (stills de 2 em 2, nunca junto com o ACE-Step ou outro processo pesado).
- Depois de postar, comparar com os antigos: visualizações em 48 h e "% que escolheu assistir" (YouTube Studio, Alcance).
