# Formato "história com gente" (padrão do Akylla e do Tamanho de Tudo desde 24/11/2026)

Aprovado pelo usuário em 24/11/2026 depois do piloto `canais/akylla/videos/catalisador-historia` (o **modelo**: copie
dele). Motivo: amigos e família diziam que os vídeos eram bons, mas com pouco contexto e pouco potencial; os vídeos
antigos (peça girando no fundo escuro) seguravam quem assistia (75% de visualização média) mas não paravam o dedo no feed.
Referências estudadas: "Riram dele por fazer o esgoto 2x maior" (FugaDasClt) e "Um velho trator imobilizou um tanque
Tiger" (BruuunoBC Clips). Aprender o ritmo e a estrutura; **nunca copiar personagens, desenho ou texto** deles.

## 1. Roteiro: uma história, e o "por dentro" é a reviravolta
1. **Conflito em 1 segundo, com pessoa e consequência** (não "como funciona X"): "Ladrões roubam essa peça em 2 minutos",
   "Riram dele por...", "Esse prédio quase caiu porque...". O título do vídeo é esse conflito.
2. **Contexto em 1 frase**: ano, lugar, quem (personagem real: inventor, engenheiro, mecânico, um acidente famoso).
3. **Tensão**: o problema, o desafio, o que deu errado, a dúvida.
4. **O mecanismo como solução** (a parte 3D "por dentro" que o canal faz bem), curta e clara.
5. **O número da surpresa** com **comparação brasileira** (Maracanã, Brasília, a frota de São Paulo, o Rio inteiro).
6. **Final que fecha**: volta ao começo (loop) ou frase engraçada; nada de "se inscreva".
- **Só histórias verdadeiras**, cada fato com **duas fontes** em `fontes.md` (WebSearch/WebFetch liberados). Ficção, se um dia
  houver, só marcada como "história ficcional" na tela.
- 60 a 90 s; frases curtas, tom de quem conta um caso, humor leve quando couber. Voz Antônio do Edge, `--velocidade +10%`.

## 2. Visual: um mundo, não uma peça no vazio
- **Cena nova a cada 1 a 3 s** e **vários lugares** (rua, cidade, oficina, fábrica, o carro na estrada, o close por dentro).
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

## 3. Tela (copie de `catalisador-historia/src/Root.tsx`)
- **Gancho** em 2 linhas grandes no 1º quadro (é a capa), some em ~3,5 s.
- **Legenda grande no centro** (y ~1130): 1 a 2 palavras por vez, Space Grotesk 92 px com contorno, a palavra falada em amarelo.
- **1 informação por vez** no topo (chip): lugar e ano, nome do personagem, o fato da cena, a conversão química, o número.
- **Chicote em cada corte**: borrão + linhas de velocidade por ~0,2 s (`chicote()` e `Linhas`).
- Número grande sozinho no terço de cima quando ele é o assunto (o "16×").

## 4. Som
- Trilha o tempo todo, baixa (~0,16): uma instrumental própria do ACE-Step por vídeo (`sons/trilha.py`, ~15 min). Gere logo no começo e, enquanto roda, só escreva código: **um processo pesado por vez**
  (ACE-Step usa até 7 GB; junto com render, still ou Whisper o notebook de 8 GB derruba a sessão, como em 24/11/2026).
- Efeito em cada corte (whoosh) e em cada ação (serra, tosse, plim da ideia, carimbo, moedas, máquina): `sons/efeitos.py`
  com `Mix` de `base/sons.py` (não chame o arquivo de `sons.py`: conflita com o módulo). Efeitos reais CC0 são bem-vindos.
- Final: -14 LUFS (`loudnorm`), pico até -1,5 dBTP.

## 5. Ritmo de postagem e conferência
- Qualidade acima de quantidade: com esse formato, prefira **1 vídeo melhor por dia** por canal.
- Folha de contato de 1 quadro por cena antes do render (stills de 2 em 2, nunca junto com o ACE-Step ou outro processo pesado).
- Depois de postar, comparar com os antigos: visualizações em 48 h e "% que escolheu assistir" (YouTube Studio, Alcance).
