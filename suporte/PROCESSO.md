# Processo técnico do Suporte de TI

O mesmo do Akylla (`canais/akylla/PROCESSO.md`), com estas diferenças:

1. Projeto em `canais/suporte/videos/SLUG/` copiado de `canais/akylla/videos/catalisador-historia` (Root, tempo, câmera, mundo, sons).
   Os comandos `npx remotion` rodam dentro de `canais/suporte` (as peças 3D vêm de `../akylla/base`; não copie a base).
2. Ordem: `fontes.md` (2 fontes por passo) → `narracao.txt` (narração de 55-65 s) → voz (Antônio, `falar_natural.py --velocidade +5%`)
   → trilha calma no ACE-Step **sozinha** (8 GB) → código (corte a cada 2,5-3,5 s; chicote só na troca de bloco; fecho neutro,
   sem marca nem contato) → folha de contato → render → medidor com o perfil do canal dando `ok`:
   `python -I canais/scripts/medir_video.py VIDEO --conferir --max-dur 65 --min-dur 55 --ritmo-min 2.6 --ritmo-max 4.2 --parado-max 4.5`.
3. Render: `npx remotion render videos/SLUG/src/index.ts Video ../../videos-prontos/suporte/SLUG-bruto.mp4 --public-dir=videos/SLUG/public --codec=h264 --crf=21 --gl=angle --concurrency=4`,
   depois `-14 LUFS` (loudnorm) em `videos-prontos/suporte/SLUG.mp4` e o bruto para a Lixeira.
4. Capa: o 1º quadro (`npx remotion still ... --frame=0`) em `videos-prontos/suporte/SLUG.jpg`.
5. `.txt` no modelo `canais/producao/modelo-postagem-suporte.txt`; `node canais/scripts/conferir-txt.mjs` tem que dar `ok`.
6. Painel: `node programas/painel/registrar.mjs SLUG "TÍTULO" revisao "notas" suporte/SLUG.mp4 suporte/SLUG.txt suporte/SLUG.jpg`.
