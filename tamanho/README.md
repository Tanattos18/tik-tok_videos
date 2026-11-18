# Tamanho de Tudo (formato de comparação de escala)

Vídeos curtos (9:16, 45 a 75 s) que tornam visível algo impossível de imaginar comparando com coisas do dia a dia:
"Quantos carros pesam o mesmo que um avião gigante?", "1 bilhão de reais em notas de R$ 100: até onde a pilha chega?".

**Fase atual (desde 18/11/2026): produção, postada no canal Akylla Studio, sem limite de vídeos.** Começou como teste em 14/11/2026.

## 1. Como fazer um vídeo

Na raiz do estúdio: **`Fazer video Tamanho.bat`** (menu igual ao do Akylla: quantidade, V = ver o próximo, C = conferir).
O MP4 e o `.txt` de postagem saem em `videos-prontos\tamanho\`. O `.txt` traz as fontes de cada número.

A produção não para: quando a fila fica com 5 temas pendentes ou menos, o `.bat` pede ao Claude mais 25 temas novos
e envia ao git antes de seguir.

## 2. O que tem aqui

| Arquivo ou pasta | Para quê |
| --- | --- |
| `POLITICAS.md` | regras do formato (lidas antes de cada vídeo) |
| `PROCESSO.md` | passo a passo técnico |
| `temas/temas.json` | fila com 100 temas, já intercalada por tipo de comparação (`node scripts/fila.mjs --tamanho proximo`, a partir de `canais\`) |
| `trilhas/` | biblioteca de músicas de fundo do canal (instrumentais do ACE-Step, `trilhas.json`) |
| `videos/SLUG/` | cada vídeo: `src/`, `public/`, `roteiro.txt`, `narracao.txt`, `fontes.md`, `sons/` |
| `package.json` | projeto Remotion próprio (mesmas versões do Akylla); usa as peças 3D de `../akylla/base` |

## 3. Como medir (uns 7 dias no ar)

Comparar os vídeos com a média dos vídeos normais do Akylla:
- views nas primeiras 48 h e % de quem continuou assistindo em vez de deslizar;
- retenção média e repetição (mais de 100% de duração média nos Shorts = assistiram de novo);
- inscritos ganhos por vídeo e quantidade de comentários.

Se os vídeos de escala tiverem claramente mais views e retenção que a média do Akylla, vale pensar no canal próprio (seção 4).

## 4. Se virar canal próprio (para depois)

- Nomes possíveis (conferir se estão livres no YouTube, TikTok e Instagram): **Tamanho de Tudo**, **Cabe Quantos?**,
  **Escala Real**, **Do Grão à Galáxia**.
- Formato: 1 a 2 Shorts por dia para crescer + 1 vídeo longo por semana (8 a 12 min, juntando os melhores Shorts com
  narração nova) para monetizar.
- Versão em inglês e espanhol trocando só a voz e a legenda.
- Identidade própria (cores e fontes novas), com o boneco de referência como marca.
- Na mudança: trocar a seção 1 e a identidade das `POLITICAS.md` e o modelo do `.txt`.

## 5. Riscos

- Conteúdo repetitivo: o YouTube pode negar monetização a vídeos em massa e iguais. Variar tipo, cenário, gancho e narração.
- Erro de número derruba a credibilidade: a checagem de fatos (políticas, seção 4) é obrigatória.
- Imagens e marcas: só formas genéricas desenhadas no código.
