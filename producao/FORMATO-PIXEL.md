# Formato "pixel por dentro" (padrão do Akylla desde 14/12/2026)

Pedido do usuário depois de estudar o 8BitEngineering (`BASE-YOUTUBE.md`, seção 11: motor Wankel 3,6 mi, radial 2,5 mi, 2 tempos 1,1 mi).
É a ideia original do Akylla ("como funciona por dentro"), com três mudanças: **visual de pixel**, **som sincronizado com a máquina** e
**escalada de velocidade**. Substitui o formato "história com gente" no Akylla (o Tamanho continua com ele).
Modelo técnico: `canais/akylla/videos/demo-pixel` (motor de 1 cilindro, 8 s) e as peças de `canais/akylla/base/pixel.tsx`.

## 1. Tema
Máquina ou mecanismo que **se mexe e faz barulho**: motores (V8, boxer, rotativo, diesel de navio, 2 tempos, radial), câmbio, turbo,
freio, embreagem, diferencial, helicóptero, trem de pouso, relógio, catraca, fechadura, máquina de costura, impressora, bomba.
É o que estourou no nicho; física sem peça mexendo (foguete, fissão) rende menos. Sempre pergunta ou promessa no título:
"Como funciona o motor boxer", "Por que o V8 ronca assim?", "Como 1 cilindro explode 25 vezes por segundo".

## 2. Estrutura (62 a 75 s; acima de 60 s por causa do TikTok)
1. **0-2 s**: a máquina já mexendo + a pergunta em etiqueta de pixel no topo (3 a 6 palavras). Nada de abertura parada.
2. **Câmera lenta**: cada tempo/etapa com etiqueta curta ("ADMISSÃO", "COMPRESSÃO", "BANG!", "ESCAPE") e a peça que importa destacada.
3. **Velocidade real**: "▶ VELOCIDADE REAL" + o número que impressiona ("MARCHA LENTA: 7 EXPLOSÕES POR SEGUNDO").
4. **Escalada**: 2x, 4x, o limite ("A 9.000 RPM: 300 EXPLOSÕES POR SEGUNDO"), com o conta-giros subindo e o som subindo junto.
5. **Comparação ou curiosidade** (por que soa assim, por que foi inventado, onde é usado no Brasil).
6. **Fecho**: pergunta de comentário de uma palavra e loop para o começo (a máquina volta à câmera lenta).
Narração curta e opcional (Antônio do Edge, frases curtas entre as etiquetas). **O som da máquina é o protagonista**: a voz não pode cobrir
os "BANG!". Fatos e números com duas fontes em `fontes.md`; na descrição, as fontes e "o som é uma recriação ilustrativa".

## 3. Visual
- 3D do three.js dentro de `<TelaPixel escala={2}>` (renderiza em 540×960 e amplia sem suavizar). **Nunca escala 4**: o usuário achou
  "420p" perto do 8Bit (14/12/2026). A nitidez vem de pixel fino + `contornar(grupo)` (linha escura em toda aresta) + **modelo detalhado**:
  cada máquina com 30+ peças (parafusos, aletas, anéis, contrapesos, cárter, tubos, cabos), nada de peça principal só como caixa lisa.
  Exporte com `--crf 16` (o 8Bit chega ao YouTube a ~4 Mbps em 1080p).
- Materiais `mat8(cor)` (sombras em degraus), peças em corte, cores da marca: roxo `#8b3dff`, azul `#3b6bff`, ciano `#12d6ff`, fogo `#ff6b2c`,
  peças de metal em cinza claro; fundo `Fundo8` (escuro com grade). **Nunca** a paleta azul de planta nem a fonte de outro canal.
- Etiquetas `Etiqueta8` (fonte Silkscreen) no topo (y 180-330), `Bang` no quadro exato da explosão, `ContaGiros` no canto de baixo.
- **Troca de câmera a cada 3-4 s** (lado em corte, close na peça, de cima, de frente, o conjunto inteiro, comparação lado a lado): é o que
  segura o público quando só uma peça gira. Movimento de câmera suave; zoom brusco e flash continuam proibidos.

## 4. Som (o que faz a diferença)
- **Imagem e som da mesma conta**: rotação por etapas em `public/etapas.json`; a imagem usa `voltas()`/`rpmEm()` de `base/pixel.tsx` e o
  `sons/sintetizar.py` lê o mesmo arquivo (ver o da demo). Cada explosão = um estouro grave + o estalo da vela; o "corpo" do motor é um
  zumbido na frequência das explosões que sobe com a rotação. Mais cilindros = explosões defasadas (V8: 4 por volta, ordem de ignição).
- Efeitos reais CC0 da biblioteca onde ajudam (metal, ar, turbo), trilha baixa só nos trechos sem máquina; nada de silêncio morto.
- Volume final -14 LUFS (loudnorm), pico até -1,5 dBTP.

## 5. Conferência
`python -I canais/scripts/medir_video.py VIDEO --conferir --min-dur 61 --max-dur 80 --ritmo-min 2.5 --parado-max 5` tem que dar `ok`
(perfil do formato: uma troca de câmera a cada 3-4 s). Folha de contato: cada etiqueta legível, máquina inteira no quadro, "BANG!" no estouro.
