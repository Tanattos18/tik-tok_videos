# Tamanho de Tudo (formato de comparação de escala)

Vídeos curtos (9:16, 45 a 75 s) que tornam visível algo impossível de imaginar comparando com coisas do dia a dia:
"Quantos carros pesam o mesmo que um avião gigante?", "1 bilhão de reais em notas de R$ 100: até onde a pilha chega?".

**Fase atual (desde 14/11/2026): teste de 3 vídeos postados no canal Akylla Studio.** Se derem bem, o formato vira canal próprio.

## 1. Como fazer um vídeo

Na raiz do estúdio: **`Fazer video Tamanho.bat`** (menu igual ao do Akylla: quantidade, V = ver o próximo, C = conferir).
O MP4 e o `.txt` de postagem saem em `videos-prontos\tamanho\`. O `.txt` traz as fontes de cada número.

Enquanto durar o teste, o `.bat` faz no máximo `limite_teste` vídeos (3, em `canais\producao\config.json`).
Para liberar mais, aumente esse número e faça commit.

## 2. O que tem aqui

| Arquivo ou pasta | Para quê |
| --- | --- |
| `POLITICAS.md` | regras do formato (lidas antes de cada vídeo) |
| `PROCESSO.md` | passo a passo técnico |
| `temas/temas.json` | fila com 100 temas, já intercalada por tipo de comparação (`node scripts/fila.mjs --tamanho proximo`, a partir de `canais\`) |
| `trilhas/` | biblioteca de músicas de fundo do canal (instrumentais do ACE-Step, `trilhas.json`) |
| `videos/SLUG/` | cada vídeo: `src/`, `public/`, `roteiro.txt`, `narracao.txt`, `fontes.md`, `sons/` |
| `package.json` | projeto Remotion próprio (mesmas versões do Akylla); usa as peças 3D de `../akylla/base` |

## 3. Como medir o teste (uns 7 dias no ar)

Comparar os 3 vídeos com a média dos vídeos normais do Akylla:
- views nas primeiras 48 h e % de quem continuou assistindo em vez de deslizar;
- retenção média e repetição (mais de 100% de duração média nos Shorts = assistiram de novo);
- inscritos ganhos por vídeo e quantidade de comentários.

**Critério:** se os vídeos de escala tiverem claramente mais views e mais retenção que a média do Akylla em pelo menos
2 dos 3 testes, cria-se o canal próprio. Se for parecido, mais 3 vídeos com outros tipos antes de decidir.

## 4. Se virar canal próprio (para depois)

- Nomes possíveis (conferir se estão livres no YouTube, TikTok e Instagram): **Tamanho de Tudo**, **Cabe Quantos?**,
  **Escala Real**, **Do Grão à Galáxia**.
- Formato: 1 a 2 Shorts por dia para crescer + 1 vídeo longo por semana (8 a 12 min, juntando os melhores Shorts com
  narração nova) para monetizar.
- Versão em inglês e espanhol trocando só a voz e a legenda.
- Identidade própria (cores e fontes novas), com o boneco de referência como marca.
- Na mudança: trocar a seção 1 e a identidade das `POLITICAS.md`, o modelo do `.txt` e tirar o `limite_teste`.

## 5. Riscos

- Conteúdo repetitivo: o YouTube pode negar monetização a vídeos em massa e iguais. Variar tipo, cenário, gancho e narração.
- Erro de número derruba a credibilidade: a checagem de fatos (políticas, seção 4) é obrigatória.
- Imagens e marcas: só formas genéricas desenhadas no código.
