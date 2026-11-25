"""Efeitos do radar-velocidade (sintetizados; nada de terceiros). Uso: PYTHONPATH=../../base python sons/efeitos.py"""
from pathlib import Path

import numpy as np
from sons import Mix

C = [0.2, 3.75, 10.09, 14.61, 18.59, 22.95, 26.78, 30.47, 32.84, 38.27, 43.43, 47.0, 51.19, 56.09, 60.55, 63.77, 69.32]
D = 73.5
m = Mix(D, 17)
# Whoosh em cada corte (o "chicote" da tela)
for c in C[1:] + [C[0] + 1.4, C[2] + 2.0, C[4] + 1.8, C[5] + 2.0, C[6] + 1.6, C[16] + 1.3]:
    m.sopro(c - 0.12, 0.16, 0.35)
# Motor de carro passando (ruído grave que sobe e desce) nas cenas em que ele cruza a tela
for a, b in [(C[0], C[0] + 3.2), (C[2], C[2] + 5), (C[3] + 0.3, C[3] + 3.5), (C[4] + 0.6, C[4] + 3.6), (C[6] + 0.2, C[6] + 3.3),
             (C[12] + 0.2, C[12] + 3.3), (C[14] + 0.2, C[14] + 2.6), (C[16], C[16] + 3.2)]:
    mid = (a + b) / 2
    m.ruido(60, 420, [(0, 0), (a, 0), (mid, 0.1), (b, 0), (D, 0)])
# Clique do laço quando o carro passa (cenas 8 a 11): dois estalos por passagem
for a in (C[8] + 3.1, C[9] + 1.0, C[10] + 1.0, C[11] + 1.0):
    m.bate(a, m.tiro(0.12, 1800, 30, 0.3), 0.22)
    m.bate(a + 0.9, m.tiro(0.12, 2400, 30, 0.3), 0.22)
# Obturador + flash da câmera
for a in (C[12] + 1.9, C[14] + 1.3, C[7] + 1.3):
    m.bate(a, m.tiro(0.09, 3200, 40, 0.6), 0.3)
    m.bate(a + 0.07, m.tiro(0.12, 2000, 30, 0.6), 0.25)
# Plim da ideia (empresa) e do número
m.bate(C[5] + 0.9, m.tiro(0.9, 1568, 4, 0.0), 0.25)
m.bate(C[11] + 0.3, m.tiro(0.5, 2637, 6, 0.1), 0.22)
m.bate(C[16] - 0.1, m.tiro(0.4, 392, 6, 0.0), 0.2)
m.salvar(Path(__file__).parent.parent)
