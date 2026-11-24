"""Efeitos do motor-moto (sintetizados; nada de terceiros). Uso: PYTHONPATH=../../base python sons/efeitos.py"""
from pathlib import Path

import numpy as np
from sons import Mix

CENAS = [0, 4.21, 10.21, 16.62, 21.61, 26.95, 29.46, 34.35, 39.07, 45.45, 51.2, 54.25, 61.41, 64.74, 68.96, 72.91, 76.53]
D = 79.4
m = Mix(D, 11)
# Whoosh em cada corte (o "chicote" da tela)
for c in CENAS[1:]:
    m.sopro(c - 0.12, 0.16, 0.35)
# Motorzinho da moto na rua (cenas 1 e 16): zumbido que sobe
for a, b in ((CENAS[1], CENAS[2]), (CENAS[16], D)):
    m.tom(np.interp(m.tt, [a, b], [95, 130]), [(0, 0), (a, 0), (a + 0.3, 0.05), (b - 0.2, 0.05), (b, 0), (D, 0)])
# Passos do entregador (cena 0)
for s in np.arange(0.5, 3.6, 0.28):
    m.bate(float(s), m.tiro(0.06, 120, 40, 0.8), 0.2)
# Pratos balançando e a queda da bandeja (cena 3)
m.bate(CENAS[3] + 3.3, m.tiro(0.5, 1800, 9, 0.6), 0.4)
m.bate(CENAS[3] + 3.45, m.tiro(0.4, 1400, 11, 0.6), 0.3)
m.bate(CENAS[3] + 3.8, m.tiro(0.4, 90, 12, 0.7, 60), 0.5)
# Plim da ideia (Honda)
m.bate(CENAS[4] + 2.0, m.tiro(0.9, 1568, 4, 0.0), 0.3)
m.bate(CENAS[4] + 2.07, m.tiro(0.9, 2093, 4, 0.0), 0.2)
# Abrir a tampa (cena 5)
m.bate(CENAS[5] + 0.7, m.tiro(0.25, 300, 14, 0.6, 140), 0.5)
# Motor de 4 tempos: aspira, comprime, explode, escapa
for t0, f in ((31.01, 700), (31.69, 500), (32.51, 160), (32.99, 900)):
    m.bate(t0, m.tiro(0.3, f, 9, 0.7, f * 0.5), 0.45)
m.bate(32.51, m.tiro(0.4, 70, 10, 0.5, 45), 0.8)
# Motor girando (cena 7) e embreagem (cena 8)
m.tom(np.interp(m.tt, [CENAS[7], CENAS[8]], [60, 190]), [(0, 0), (CENAS[7], 0), (CENAS[7] + 0.4, 0.08), (CENAS[8] - 0.2, 0.08), (CENAS[8], 0), (D, 0)])
m.tom(np.interp(m.tt, [CENAS[8], CENAS[9]], [90, 230]), [(0, 0), (CENAS[8], 0), (CENAS[8] + 0.4, 0.06), (CENAS[9] - 0.2, 0.06), (CENAS[9], 0), (D, 0)])
m.bate(CENAS[8] + 3.6, m.tiro(0.25, 180, 14, 0.5, 90), 0.6)  # discos travam
# Câmbio: cada troca é um "clack" metálico
for s in (46.85, 48.35, 49.85):
    m.bate(s, m.tiro(0.12, 900, 30, 0.5, 400), 0.6)
    m.bate(s + 0.05, m.tiro(0.08, 2400, 45, 0.3), 0.3)
# Corrente: tique-tique rápido
for s in np.arange(CENAS[10] + 0.2, CENAS[11] - 0.3, 0.06):
    m.bate(float(s), m.tiro(0.02, 3200, 150, 0.3), 0.07)
# Barra crescendo (cena 11) e plim ao chegar em 4,5
for i in range(10):
    m.bate(CENAS[11] + 0.5 + 2.7 * (i / 10), m.tiro(0.12, 1500 + i * 70, 22, 0.25), 0.15)
m.bate(CENAS[11] + 3.2, m.tiro(0.6, 2637, 6, 0.1), 0.25)
# Confete e tadá da Super Cub
m.bate(CENAS[12] + 0.15, m.tiro(0.5, 2093, 6, 0.1), 0.25)
m.bate(CENAS[12] + 0.25, m.tiro(0.6, 3136, 6, 0.1), 0.2)
# Blocos empilhando (cena 13)
for i in range(30):
    s = CENAS[13] + 0.3 + 3.4 * (i / 30) ** 0.8
    m.bate(s, m.tiro(0.1, 1700 + i * 35, 24, 0.25), 0.12)
m.bate(CENAS[14] + 0.1, m.tiro(0.6, 3520, 6, 0.1), 0.25)
# Multidão (cena 14) e vapor do macarrão
m.ruido(200, 1500, [(0, 0), (CENAS[14], 0), (CENAS[14] + 0.3, 0.04), (CENAS[15] - 0.2, 0.04), (CENAS[15], 0), (D, 0)])
m.ruido(1500, 6000, [(0, 0), (CENAS[15], 0), (CENAS[15] + 0.3, 0.03), (CENAS[16] - 0.2, 0.03), (CENAS[16], 0), (D, 0)])
m.salvar(Path(__file__).parent.parent)
