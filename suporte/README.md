# Suporte de TI

Dicas rápidas de suporte de TI para pequenas empresas, em vídeo vertical (9:16, 62-75 s, acima de 1 minuto por causa do TikTok), para
**Instagram Reels**, **Facebook Reels** e **YouTube Shorts**. Cada vídeo mostra o problema, o que acontece por dentro e a solução em
3 passos, com cortes calmos (a cada 2,5-3,5 s) e um fecho neutro, sem marca e sem contato (07/12/2026). Criado em 04/12/2026.

## Como fazer um vídeo
Na raiz do estúdio: **`Fazer video Suporte.bat`** (menu igual aos outros: quantidade, V = ver o próximo, C = conferir).
O MP4, a capa e o `.txt` de postagem (com a legenda de cada rede) saem em `videos-prontos\suporte\`. Você posta.

## O que tem aqui
| Arquivo ou pasta | Para quê |
| --- | --- |
| `POLITICAS.md` | regras do canal (lidas antes de cada vídeo) |
| `PROCESSO.md` | passo a passo técnico |
| `temas/temas.json` | fila de temas (`node scripts/fila.mjs --suporte status`, a partir de `canais\`); com 5 ou menos, o `.bat` pede mais 25 |
| `videos/SLUG/` | cada vídeo: `src/`, `public/`, `narracao.txt`, `fontes.md`, `sons/` |
| `package.json` | projeto Remotion próprio (mesmas versões do Akylla); `node_modules` é atalho para o do Akylla e as peças 3D vêm de `../akylla/base` |
