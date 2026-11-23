"""Sons da direção elétrica: zumbido real de motor (CC0, Openverse; créditos em sons/biblioteca/creditos.json: turbina-71f6d617)
+ gemido sintetizado do motor, que acompanha o esforço de ajuda (mesma fórmula do Root.tsx), cliques de engrenagem e sopros nos cortes.
Uso (a partir de canais/akylla/): PYTHONPATH=base ../../programas/voz/.venv/Scripts/python videos/direcao-eletrica/sons/sintetizar.py"""
from pathlib import Path

import numpy as np

from sons import Mix

PASTA = Path(__file__).parent.parent
DUR = 79.8
LIN = [0.2, 5.14, 9.3, 11.78, 15.4, 19.92, 23.51, 27.71, 30.6, 36.3, 39.74, 43.27, 45.83, 51.27, 56.09, 62.18, 69.14, 74.2]


def liso(t, a, b):
    x = np.clip((t - a) / (b - a), 0, 1)
    return x * x * (3 - 2 * x)


m = Mix(DUR, 30)
t = np.arange(m.n) / m.sr
d = np.abs(np.cos(0.55 * t))
amp = 1 - 0.75 * liso(t, 56, 57) * (1 - liso(t, 62.2, 63.5))
falha = 1 - liso(t, 69.2, 69.8) * (1 - liso(t, 74.2, 74.8))
aj = liso(t, 45.8, 47.2) * amp * falha * d
# Tapete grave e gemido do motor (frequência sobe com o esforço)
m.ruido(80, 400, [(0, .02), (DUR, .02)])
m.x += np.sin(2 * np.pi * np.cumsum(260 + 520 * aj) / m.sr) * aj * 0.06
m.fundo("turbina-71f6d617.mp3", [(0, 0), (45.8, 0), (47.5, .05), (69, .05), (70, .015), (74, .015), (75, .05), (DUR, 0)])
# Cliques da cremalheira andando (a cada passada do volante) e sopros nos cortes
clique = m.tiro(.04, 2600, 110, .4)
for k in range(int(DUR / 0.55)):
    s = k * 0.55
    if 23.5 < s < 30 or 0.5 < s < 4:
        m.bate(s, clique, .1)
for s in LIN[1:]:
    m.sopro(s - 0.25, .12, .6)
m.salvar(PASTA)
