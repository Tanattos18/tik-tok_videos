"""Sons do catalisador: marcha lenta real (CC0, Openverse; créditos em sons/biblioteca/creditos.json) + sintetizados
(sopro do gás, chiado da reação, estalo de aquecimento, sopros nos cortes).
Uso (a partir de canais/akylla/): PYTHONPATH=base ../../programas/voz/.venv/Scripts/python videos/catalisador/sons/sintetizar.py"""
import json
from pathlib import Path

import numpy as np

from sons import Mix

PASTA = Path(__file__).parent.parent
DUR = 70.5
pal = json.loads((PASTA / "public" / "transcript.json").read_text(encoding="utf-8"))
LIN = [0.2, 5.07, 9.454, 11.327, 15.364, 21.82, 26.25, 31.236, 35.262, 40.722, 43.764, 49.572, 53.551, 57.09, 63.28]

m = Mix(DUR, 21)
m.fundo("motor-lenta-56f2dff2.mp3", [(0, .14), (LIN[4], .14), (LIN[4] + 1, .2), (LIN[5], .14), (LIN[11], .1), (LIN[12], .16), (DUR - 1.5, .14), (DUR, .1)], ini=8)
# Sopro do gás passando pelos canais (mais forte nas reações)
m.ruido(150, 900, [(0, .04), (LIN[5], .04), (LIN[5] + 1, .09), (LIN[10], .09), (LIN[11], .04), (DUR, .04)])
# Chiado das reações (platina, paládio, ródio)
for a, b in [(LIN[8] + .5, LIN[9] - .5), (LIN[10] + .5, LIN[11] - .8)]:
    m.ruido(2500, 6500, [(0, 0), (a, 0), (a + .4, .05), (b, .05), (b + .4, 0), (DUR, 0)])
# Estalinhos do metal aquecendo
clique = m.tiro(.08, 1400, 50, .6)
for k in range(6):
    m.bate(LIN[11] + 1.2 + k * .35, clique, .25)
# Carcaça abrindo e cortes de cena
for s in [LIN[1] + .6, LIN[2] + .4, LIN[11] - .3, LIN[13] - .3, LIN[14] - .3]:
    m.sopro(s, .16, 1.0)
m.salvar(PASTA)
