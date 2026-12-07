"""Efeitos do pulmao (sintetizados; nada de terceiros). Uso: PYTHONPATH=../../base python sons/efeitos.py"""
from pathlib import Path

import numpy as np
from sons import Mix

CENAS = [0, 2.0, 3.1, 4.5, 6.1, 8.1, 9.8, 11.1, 12.4, 14.3, 15.7, 17.5, 19.2, 21.9, 22.7, 23.7, 24.9, 26.05, 27.3, 29.0, 32.0, 33.7, 35.2, 36.95, 38.3, 39.95, 41.28, 43.0, 44.4, 46.4]
D = 49.0
m = Mix(D, 23)
for c in CENAS[1:-1]:
    m.sopro(c - 0.12, 0.16, 0.30)  # chicote leve de cada corte
# Enfermaria (0 a 19): zumbido de hospital e o suspiro curto da menina sem ar
m.ruido(60, 300, [(0, 0.03), (15.6, 0.03), (16.0, 0.05), (19.0, 0.05), (19.4, 0.0), (D, 0)])
m.bate(3.15, m.tiro(0.35, 600, 6, 0.8, 300), 0.18)
for s in (3.5, 4.0):
    m.bate(s, m.tiro(0.12, 900, 25, 0.7, 400), 0.1)
# Pulmão de aço: fole puxando o ar a cada 2,6 s (a partir de 15,7) e plim da menina respirando
t = 15.7
while t < 19.0:
    m.bate(float(t), m.tiro(0.5, 90, 8, 0.7, 50), 0.34); t += 2.62
for s in np.arange(41.3, 46.0, 2.62):
    m.bate(float(s), m.tiro(0.5, 90, 8, 0.7, 50), 0.24)
m.bate(17.55, m.tiro(0.9, 1175, 4, 0.0), 0.2); m.bate(17.7, m.tiro(0.9, 1568, 4, 0.0), 0.16)
# Vias aéreas (19,2 a 29): sopro do ar descendo
m.ruido(300, 2200, [(0, 0), (21.7, 0), (22.2, 0.05), (28.8, 0.05), (29.3, 0), (D, 0)])
m.bate(19.25, m.tiro(0.4, 120, 8, 0.6, 60), 0.3)
# Alvéolo: bolhas moles, plim do oxigênio (33,7) e do gás carbônico (35,2)
for s in np.arange(27.3, 33.6, 0.5):
    m.bate(float(s), m.tiro(0.1, 380 + 200 * np.random.RandomState(int(s * 10)).rand(), 30, 0.4, 200), 0.1)
m.bate(33.75, m.tiro(0.9, 1568, 4, 0.0), 0.2); m.bate(33.9, m.tiro(0.9, 2093, 4, 0.0), 0.16)
m.bate(35.25, m.tiro(0.6, 880, 4, 0.0), 0.2); m.bate(35.4, m.tiro(0.6, 659, 4, 0.0), 0.16)
m.bate(29.05, m.tiro(0.5, 150, 12, 0.8, 80), 0.32)  # os trezentos milhões
# Folha abrindo (36,95 a 38,5): papel e o carimbo do número
m.ruido(1500, 6000, [(0, 0), (36.9, 0), (37.1, 0.04), (38.4, 0.04), (38.6, 0), (D, 0)])
m.bate(38.35, m.tiro(0.5, 140, 10, 0.6, 70), 0.34)
m.bate(39.98, m.tiro(0.9, 1175, 4, 0.0), 0.18); m.bate(40.12, m.tiro(0.9, 1568, 4, 0.0), 0.16)
m.bate(44.5, m.tiro(0.9, 1568, 4, 0.0), 0.18)
m.ruido(80, 500, [(0, 0.035), (D, 0.035)])  # base contínua: sem buracos de som entre as frases
m.salvar(Path(__file__).parent.parent)
