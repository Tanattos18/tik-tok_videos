"""Efeitos do motor-moto (sintetizados; nada de terceiros). Uso: PYTHONPATH=../../base python sons/efeitos.py"""
from pathlib import Path

import numpy as np
from sons import Mix

C = [0, 4.51, 8.03, 12.61, 15.4, 17.9, 22.32, 27.18, 29.66, 33.79, 38.5, 43.92, 48.7, 51.68, 56.55, 60.51, 66]
D = 70.8
m = Mix(D, 12)
# Whoosh em cada corte
extras = [1.7, 3.0, 1.8, 3.0, 2.0, 1.4, 2.2, 2.2, 1.2, 2.1, 1.6, 2.4, 2.6, 2.2, 2.4]
for c in C[1:] + [66 + 1.7, 66 + 3.0, 1.7, 3.0, 4.51 + 1.8, 8.03 + 2.0, 12.61 + 1.4, 15.4 + 1.3, 17.9 + 2.2, 22.32 + 2.2, 27.18 + 1.2, 29.66 + 2.1, 38.5 + 2.6, 43.92 + 2.4, 48.7 + 1.6, 51.68 + 2.6, 56.55 + 2.2, 60.51 + 2.4]:
    m.sopro(c - 0.12, 0.16, 0.35)
# Trânsito/ambiente do Japão e rua da Super Cub
m.ruido(80, 600, [(0, 0), (C[1], 0), (C[1] + 0.3, 0.05), (C[2] - 0.3, 0.05), (C[2], 0), (D, 0)])
# Martelo da fábrica
for s in np.arange(C[5] + 0.4, C[6] - 0.4, 0.45):
    m.bate(float(s), m.tiro(0.12, 900, 30, 0.6, 400), 0.22)
# Surpresa dos engenheiros e "por mês" (carimbo)
m.bate(C[3] + 1.0, m.tiro(0.5, 392, 3, 0.0, 330), 0.2)
m.bate(C[4] + 0.9, m.tiro(0.3, 90, 14, 0.7, 60), 0.8)
# Buzina e moto passando
m.tom(np.full(m.n, 520.0), [(0, 0), (C[6] + 0.4, 0), (C[6] + 0.45, 0.05), (C[6] + 0.8, 0.05), (C[6] + 0.85, 0), (D, 0)])
m.ruido(120, 900, [(0, 0), (C[6], 0), (C[6] + 1.8, 0.07), (C[7] - 0.3, 0.05), (C[7], 0), (D, 0)])
# Motor ligando (abrir o motor) e as explosões do pistão (a cada 4π a 7 rad/s ≈ 1,8 s)
m.tom(np.interp(m.tt, [C[7] + 0.6, C[7] + 2.2], [60, 110]), [(0, 0), (C[7] + 0.6, 0), (C[7] + 1.2, 0.06), (C[8] - 0.2, 0.06), (C[8], 0), (D, 0)])
for s in np.arange(C[8] + 1.3, C[9] - 0.2, 4 * np.pi / 7.0):
    m.bate(float(s), m.tiro(0.3, 110, 12, 0.6, 70), 0.55)
m.tom(np.full(m.n, 95.0), [(0, 0), (C[8], 0), (C[8] + 0.4, 0.04), (C[9] - 0.2, 0.04), (C[9], 0), (D, 0)])
# Corrente (tique rápido)
for s in np.arange(C[9] + 0.3, C[10] - 0.3, 0.07):
    m.bate(float(s), m.tiro(0.02, 3000, 120, 0.3), 0.07)
# Embreagem: rotação subindo e engate
m.tom(np.interp(m.tt, [C[10] + 0.6, C[10] + 3.0], [70, 220]), [(0, 0), (C[10] + 0.6, 0), (C[10] + 1.0, 0.07), (C[10] + 3.0, 0.07), (C[10] + 3.3, 0), (D, 0)])
m.bate(C[10] + 2.9, m.tiro(0.25, 180, 14, 0.7, 120), 0.6)
m.bate(C[10] + 3.0, m.tiro(0.5, 1568, 5, 0.1), 0.2)
# Troca de marcha: clique mecânico a cada pisada
for s in (C[11] + 1.3, C[11] + 2.5, C[11] + 3.6):
    m.bate(s, m.tiro(0.1, 700, 40, 0.5, 300), 0.5)
    m.bate(s + 0.05, m.tiro(0.4, 2093, 6, 0.1), 0.18)
# Ferramentas e cifrão
m.bate(C[12] + 0.8, m.tiro(0.4, 2637, 6, 0.1), 0.2)
m.bate(C[12] + 0.95, m.tiro(0.5, 3520, 6, 0.1), 0.18)
# Esteira de fábrica e contagem de cem milhões
m.ruido(50, 300, [(0, 0), (C[13], 0), (C[13] + 0.4, 0.08), (C[14] - 0.3, 0.08), (C[14], 0), (D, 0)])
for i in range(30):
    s = C[13] + 0.7 + 3.0 * (i / 30) ** 0.8
    m.bate(s, m.tiro(0.08, 1800 + i * 25, 25, 0.25), 0.1)
# Campo de motos aparecendo
for i in range(14):
    m.bate(C[14] + 0.1 + 2.6 * i / 14, m.tiro(0.1, 500 + i * 30, 30, 0.4), 0.12)
m.bate(C[14] + 2.8, m.tiro(0.6, 2637, 6, 0.1), 0.25)
# Blocos Brasil
for i in range(17):
    m.bate(C[15] + 0.3 + 3.1 * i / 17, m.tiro(0.1, 1500 + i * 40, 25, 0.3), 0.14)
m.bate(C[16] + 0.9, m.tiro(0.5, 2637, 6, 0.1), 0.22)
m.salvar(Path(__file__).parent.parent)
