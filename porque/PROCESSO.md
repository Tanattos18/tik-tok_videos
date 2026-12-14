# Processo técnico do formato "Por que?"

Tudo em 2D (SVG no Remotion): renderiza na CPU em ~2 min (o 3D leva muito mais). Comandos `npx remotion` dentro de `canais/porque`
(o `node_modules` é junção para o do Akylla).

1. `fila.mjs --porque marcar SLUG produzindo`; copie `videos/janela-aviao-redonda-v2` para `videos/SLUG` (sem `public/*.wav`, `trilha.mp3`).
2. `fontes.md` (2 fontes por fato) → `narracao.txt` (uma frase por linha, sem ponto final) → voz:
   `../programas/voz/.venv/Scripts/python ../programas/voz/falar_natural.py narracao.txt public/narracao.wav --voz antonio --velocidade +10% --pausa 0.22`, depois `python -I ../../linhas.py`
   (a partir de `canais/porque/videos/SLUG`, ajuste os `../`); ajuste a velocidade até a narração dar 62-90 s.
3. Trilha: ACE-Step **sozinha** (8 GB) ou uma de `../tamanho/trilhas/`; `python -I ../../../scripts/nivelar_trilha.py public/narracao.wav public/trilha.mp3`.
4. `src/Root.tsx`: `FRASES` (início de cada frase, do `transcript.json`), `CENAS` (cortes a cada ~2 s), `DESTAQUE`, cenas novas
   com as peças de `src/gente.tsx` e `src/arte.tsx`. `npx tsc --noEmit -p tsconfig.json`.
5. Efeitos: `sons/efeitos.py` com os mesmos `C` (cortes); `PYTHONPATH=../../../akylla/base python sons/efeitos.py`.
6. Prévia e folha: `npx remotion render videos/SLUG/src/index.ts Video C:/estudio-video/tmp/previa.mp4 --public-dir=videos/SLUG/public --scale=0.35 --muted`
   e `ffmpeg -i previa.mp4 -vf "fps=1,scale=189:-1,tile=10x5" -frames:v 1 folha.png`; corrija e repita.
7. Render: `npx remotion render videos/SLUG/src/index.ts Video ../../videos-prontos/porque/SLUG-bruto.mp4 --public-dir=videos/SLUG/public --codec=h264 --crf=20 --concurrency=4`;
   `-14 LUFS` (`loudnorm=I=-14:TP=-1.5:LRA=11`) em `videos-prontos/porque/SLUG.mp4`, bruto para a Lixeira; capa = 1º quadro em `SLUG.jpg`.
8. Medidor com `--min-dur 61 --max-dur 95` dando `ok`; legenda `python -I canais/scripts/srt_de_transcript.py ... videos-prontos/porque/SLUG.srt`.
9. `.txt` no modelo `producao/modelo-postagem-porque.txt` (`conferir-txt.mjs` ok) e painel
   (`node programas/painel/registrar.mjs SLUG "TÍTULO" revisao "notas" porque/SLUG.mp4 porque/SLUG.txt porque/SLUG.jpg`).
