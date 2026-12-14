# "Por que?" (formato do Akylla Studio, 13/12/2026)

Shorts de 62-90 s com bonecos 2D de cabeça grande respondendo "Por que [coisa do dia a dia é assim]?" com uma história
verdadeira e a ligação com hoje. Posta no Akylla Studio (YouTube e TikTok). Atalho: `Fazer video PorQue.bat` na raiz do estúdio.

| Arquivo | O que tem |
| --- | --- |
| `POLITICAS.md` | Nicho, roteiro, visual, som, conferência (`node scripts/politicas.mjs --porque`) |
| `PROCESSO.md` | Passo a passo técnico |
| `temas/temas.json` | Fila (`node scripts/fila.mjs --porque ...`) |
| `videos/janela-aviao-redonda-v2/` | **Modelo** (a v1, `janela-aviao-redonda`, foi reprovada): `src/gente.tsx` (bonecos), `src/cenario.tsx` (fundo desfocado, luz, câmera que anda), `src/arte.tsx` (peças), `src/Root.tsx` (cenas e legendas), `sons/efeitos.py` |
