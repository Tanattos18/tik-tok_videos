# Canal de jogos (piloto, nome ainda não escolhido) — EM ESPERA desde 30/11/2026 (foco só no Akylla e na Lumi)

Formato "E se...?" com humor de família, 9:16, 60 s, desenho 2D em código (Remotion), sem IA paga.
Receita estudada em 26/11/2026 (vídeo de referência sobre canal de Shorts de jogos): copiar a **estrutura**, nunca o vídeo.

1. A pergunta é o título e a primeira frase ("E se sua vó começasse a jogar videogame?"); rosto grande no 1º quadro.
2. Escalada em 5 dias, cada um mais absurdo, e uma virada no fim.
3. Ritmo: um corte a cada 1,5-2,5 s mostrando algo novo, trocas de expressão e interface; rosto em close boa parte do tempo.
   Nada de zoom de repente nem flash branco (reprovados pelo usuário em 26/11/2026: "não dá pra entender nada").
4. Som sem buracos entre as falas (trilha + efeito em cada ação).
5. Interação: aposta/enquete, desafio com contagem ("ache o gato"), barra dos dias, e no fim **um comentário de uma palavra**.
6. Nada de pedido de inscrição no meio. O último quadro emenda no primeiro (loop).
7. Personagens, jogo e cenários originais: nada de logo, avatar ou textura de jogo real (nem do Roblox/Minecraft).
8. Não marcar "para crianças" sem ser: isso desliga os comentários. Classificar com honestidade.

Conferir antes de entregar: `python -I canais/scripts/medir_video.py VIDEO.mp4` (ritmo e buracos de som).

| Arquivo | O que é |
| --- | --- |
| `videos/vo-videogame/` | Piloto: `roteiro.json` (falas e vozes), `sons/vozes.py` (Edge + afinação), `sons/efeitos.py`, `sons/trilha.py` (ACE-Step), `src/` (personagens, cenários, interface, planos) |

Comandos (na pasta do vídeo; `node_modules` é junção para `canais/akylla/node_modules`):
```
../../../../programas/voz/.venv/Scripts/python sons/vozes.py
PYTHONPATH=../../../akylla/base ../../../../programas/voz/.venv/Scripts/python sons/efeitos.py
npx remotion render src/index.ts VoVideogame saida.mp4 --codec=h264 --crf=18 --concurrency=4
ffmpeg -i saida.mp4 -c:v copy -af "loudnorm=I=-14:TP=-2:LRA=11,alimiter=limit=0.82:level=false" -c:a aac -b:a 192k final.mp4
```
