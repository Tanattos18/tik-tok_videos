"""Efeitos do relogio-mecanico (sintetizados; nada de terceiros). Uso: PYTHONPATH=../../base python sons/efeitos.py"""
from pathlib import Path

import numpy as np
from sons import Mix

CENAS = [0, 1.9, 4.15, 6.5, 8.0, 9.93, 11.6, 13.54, 15.1, 16.76, 18.4, 19.92, 21.6, 23.61, 25.4, 27.0, 29.2, 30.4, 31.72, 33.8, 35.82, 37.2, 38.78, 41.54, 43.8, 46.58, 48.6, 51.13, 52.8, 54.51, 56.2, 58.07, 60.2]
D = 62.4
m = Mix(D, 7)
for c in CENAS[1:]:
    m.sopro(c - 0.12, 0.16, 0.30)  # chicote leve de cada corte
# Mar e chuva (noite): ruído grave nas cenas 0-4
m.ruido(60, 500, [(0, 0.07), (8.5, 0.07), (9.5, 0), (59.5, 0), (60.2, 0.07), (D, 0.07)])
m.ruido(2000, 6000, [(0, 0.035), (8.5, 0.035), (9.5, 0), (59.5, 0), (60.2, 0.035), (D, 0.035)])
# Naufrágio: estalo de madeira e rocha
for i, dt in enumerate([0.0, 0.08, 0.22]):
    m.bate(4.15 + 1.4 + dt, m.tiro(0.35, 110 + i * 40, 11, 0.7, 70), 0.55)
m.bate(4.15 + 1.45, m.tiro(0.6, 70, 7, 0.8, 40), 0.7)
# Moedas tilintando (prêmio)
for i in range(14):
    m.bate(15.1 + 0.25 + i * 0.1 + m.rng.random() * 0.05, m.tiro(0.25, 2500 + m.rng.random() * 1500, 14, 0.15), 0.12)
m.bate(13.54 + 0.2, m.tiro(0.5, 1568, 5, 0.0), 0.2)
# Oficina: serrote/martelinho leve e calendário correndo
for s in np.arange(16.9, 19.0, 0.55):
    m.bate(float(s), m.tiro(0.07, 900, 40, 0.5), 0.14)
for s in np.arange(19.95, 23.0, 0.16):
    m.bate(float(s), m.tiro(0.03, 2600, 90, 0.4), 0.09)
# Mar de dia
m.ruido(60, 700, [(0, 0), (23.5, 0), (23.7, 0.05), (29.0, 0.05), (29.3, 0), (D, 0)])
# Tampa abrindo (dobradiça + clique)
m.bate(30.0, m.tiro(0.18, 520, 25, 0.5, 300), 0.35)
m.bate(30.5, m.tiro(0.25, 160, 14, 0.6, 90), 0.4)
# Tique-taque: a cada 0,4 s no mecanismo (29,2 a 58) e o tac mais leve
for s in np.arange(30.6, 57.9, 0.4):
    forte = 1.0 if 41.5 <= s <= 51.2 else 0.5
    if 38.8 <= s < 41.5:
        continue
    m.bate(float(s), m.tiro(0.035, 3100, 80, 0.3), 0.16 * forte)
    m.bate(float(s) + 0.2, m.tiro(0.03, 2300, 90, 0.3), 0.09 * forte)
# Mola solta de uma vez: chocalhar rápido
for s in np.arange(38.85, 41.4, 0.045):
    m.bate(float(s), m.tiro(0.025, 3400 + 800 * np.sin(s * 30), 90, 0.4), 0.10)
m.ruido(1200, 5000, [(0, 0), (38.7, 0), (39.0, 0.06), (41.2, 0.06), (41.5, 0), (D, 0)])
# Plim da ideia no corte do final feliz + 5 estádios aparecendo
for i in range(5):
    m.bate(54.51 + 0.15 + i * 0.35, m.tiro(0.2, 220, 18, 0.5, 120), 0.35)
    m.bate(54.51 + 0.15 + i * 0.35, m.tiro(0.3, 1319 + i * 110, 6, 0.1), 0.12)
m.bate(51.13 + 0.1, m.tiro(0.6, 2093, 4, 0.0), 0.12)
m.bate(58.2, m.tiro(0.7, 1568, 4, 0.0), 0.18)
m.salvar(Path(__file__).parent.parent)
