"""Efeitos do elevador (sintetizados; nada de terceiros). Uso: PYTHONPATH=../../base python sons/efeitos.py"""
from pathlib import Path

import numpy as np
from sons import Mix

CENAS = [0, 2.2, 3.6, 5.4, 7.0, 8.6, 10.0, 11.6, 13.0, 14.2, 15.4, 16.6, 17.9, 18.8, 20.0, 21.6, 23.1, 24.9, 26.6, 27.7, 29.9, 32.1, 34.0, 36.4, 38.0, 39.6, 41.2, 43.0, 44.9, 46.0, 47.1, 48.1, 49.1, 51.1, 52.8, 54.4]
CORTE, ROMPE, GARRA = 18.25, 37.6, 43.5
D = 56.0
m = Mix(D, 11)
for c in CENAS[1:]:
    m.sopro(c - 0.12, 0.16, 0.30)  # chicote leve de cada corte
# Feira: burburinho da plateia (0 a 24,9) e o silêncio tenso antes do corte
m.ruido(300, 1800, [(0, 0.03), (16.5, 0.03), (17.4, 0.012), (18.9, 0.012), (19.5, 0.05), (21.5, 0.03), (23.0, 0.03), (24.6, 0.0), (D, 0)])
# Plataforma subindo: rangidos de madeira
for s in np.arange(9.8, 11.7, 0.22):
    m.bate(float(s), m.tiro(0.16, 160 + 60 * np.random.RandomState(int(s * 10)).rand(), 22, 0.5, 110), 0.2)
# Armazém: cabo rangendo e esticando (14 a 15,75), arrebenta, caixote bate no chão
for s in np.arange(14.0, 15.7, 0.17):
    m.bate(float(s), m.tiro(0.1, 700 + 400 * np.random.RandomState(int(s * 100)).rand(), 30, 0.7, 500), 0.12)
m.bate(15.75, m.tiro(0.12, 3200, 70, 0.9), 0.5)
m.bate(16.3, m.tiro(0.5, 80, 8, 0.6, 40), 0.75)
m.bate(16.32, m.tiro(0.3, 220, 14, 0.8, 120), 0.45)
# Machado: pancada na corda, estalo, catraca das garras e suspiro da plateia
m.bate(CORTE, m.tiro(0.22, 120, 16, 0.8, 70), 0.55)
m.bate(CORTE + 0.02, m.tiro(0.08, 3000, 60, 0.9), 0.45)
for i, dt in enumerate(np.arange(0.28, 0.62, 0.045)):
    m.bate(CORTE + float(dt), m.tiro(0.03, 1800 + i * 90, 90, 0.5), 0.25)
m.bate(CORTE + 0.65, m.tiro(0.25, 140, 12, 0.7, 80), 0.35)
m.ruido(500, 3200, [(0, 0), (CORTE + 0.4, 0), (CORTE + 0.7, 0.06), (CORTE + 1.8, 0.05), (CORTE + 2.6, 0), (D, 0)])
# Aplausos (23,1 a 24,9)
for s in np.arange(23.2, 24.8, 0.035):
    m.bate(float(s), m.tiro(0.04, 2500 + 3000 * np.random.RandomState(int(s * 1000)).rand(), 60, 0.9), 0.07)
# Entra o elevador: plim e zumbido do motor (25 a 37,6), cabo rompe, queda
m.bate(24.95, m.tiro(0.9, 1568, 4, 0.0), 0.22); m.bate(25.1, m.tiro(0.9, 2093, 4, 0.0), 0.14)
m.ruido(50, 220, [(0, 0), (24.9, 0), (25.4, 0.07), (ROMPE, 0.07), (ROMPE + 0.2, 0), (D, 0)])
m.bate(31.0, m.tiro(0.15, 520, 25, 0.5, 300), 0.18)  # contrapeso encaixa
m.bate(ROMPE, m.tiro(0.1, 3400, 60, 0.9), 0.55)       # cabo estala
m.bate(ROMPE + 0.05, m.tiro(0.5, 200, 10, 0.9, 90), 0.4)
m.ruido(300, 2800, [(0, 0), (ROMPE + 0.2, 0.0), (ROMPE + 1.5, 0.03), (GARRA, 0.13), (GARRA + 0.05, 0), (D, 0)])  # vento da queda
# Limitador: cliques cada vez mais rápidos (39,6 a 43,5)
t = 39.6
while t < GARRA:
    m.bate(float(t), m.tiro(0.03, 2200, 90, 0.4), 0.2); t += max(0.04, 0.2 - (t - 39.6) * 0.04)
m.bate(41.05, m.tiro(0.6, 880, 5, 0.1), 0.18)  # alarme do limitador
m.bate(41.05, m.tiro(0.6, 1320, 5, 0.1), 0.1)
# Garras mordem os trilhos: guincho de metal, pancada e alívio
m.ruido(1500, 6500, [(0, 0), (GARRA - 0.02, 0), (GARRA + 0.05, 0.15), (GARRA + 0.8, 0.1), (GARRA + 0.95, 0), (D, 0)])
m.bate(GARRA, m.tiro(0.3, 150, 12, 0.8, 80), 0.6)
m.bate(GARRA + 0.95, m.tiro(0.5, 90, 8, 0.7, 50), 0.6)
m.bate(45.6, m.tiro(0.8, 1568, 4, 0.0), 0.2); m.bate(45.75, m.tiro(0.8, 2093, 4, 0.0), 0.16)
# Balança: bloco cai no prato, Fusca pousa
m.bate(47.6, m.tiro(0.6, 70, 6, 0.6, 40), 0.7); m.bate(47.62, m.tiro(0.2, 900, 30, 0.8, 300), 0.3)
m.bate(49.9, m.tiro(0.3, 210, 12, 0.7, 120), 0.4); m.bate(49.92, m.tiro(0.1, 1400, 40, 0.5), 0.12)
m.bate(51.25, m.tiro(0.9, 1568, 4, 0.0), 0.16)
m.salvar(Path(__file__).parent.parent)
