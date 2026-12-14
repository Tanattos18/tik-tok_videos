"""Efeitos do backup-3-2-1 (sintetizados; nada de terceiros). Uso: PYTHONPATH=../../../akylla/base python sons/efeitos.py"""
from pathlib import Path

import numpy as np
from sons import Mix

CENAS = [0, 5.11, 18.74, 23.58, 30.49, 33.63, 37.2, 43.81, 46.98, 50.7, 55.5, 60.84, 66.06]
D = 70.2
m = Mix(D, 7)
m.ruido(120, 1400, [(0, 0.1), (D, 0.1)])
cortes = [0, 2.9, 5.11, 8.0, 10.52, 13.9, 16.4, 18.74, 21.0, 23.58, 26.8, 30.49, 33.63, 37.2, 39.9, 42.0, 43.81, 46.98, 50.7, 52.9, 55.5, 58.0, 60.84, 63.0, 66.06, 68.2]
for c in cortes:
    if c > 0.1:
        m.sopro(c - 0.12, 0.14, 0.28)
# Erro de disco no começo
m.bate(0.6, m.tiro(0.3, 196, 6, 0.0), 0.3); m.bate(0.78, m.tiro(0.3, 165, 6, 0.0), 0.3)
# Por dentro: o HD gira (tiques) e para
for i in range(14):
    m.bate(CENAS[1] + 0.4 + i * 0.3, m.tiro(0.08, 300, 40, 0.3), 0.12)
for s in (CENAS[1] + 5.4, CENAS[1] + 5.6):
    m.bate(s, m.tiro(0.4, 150, 5, 0.0), 0.3)
# Arquivos sumindo: um plim descendente por arquivo
for i in range(8):
    m.bate(CENAS[1] + 6.2 + i * 0.7, m.tiro(0.2, 900 - i * 80, 14, 0.0), 0.12)
# Passos: plim no chip
for c in (CENAS[3], CENAS[5], CENAS[7]):
    m.bate(c + 0.05, m.tiro(0.5, 1568, 5, 0.0), 0.2)
# Cartões 3, 2, 1
for i in range(3):
    m.bate(CENAS[2] + 0.4 + i * 0.9, m.tiro(0.3, 880 + i * 220, 8, 0.0), 0.2)
# Cópias surgindo (cena 3), falha (cena 4)
for s in (CENAS[3] + 0.6, CENAS[3] + 2.2, CENAS[3] + 3.8):
    m.bate(s, m.tiro(0.04, 1800, 80, 0.4), 0.4)
m.bate(CENAS[4] + 0.6, m.tiro(0.3, 196, 6, 0.0), 0.3)
m.bate(CENAS[4] + 1.6, m.tiro(0.5, 1319, 5, 0.0), 0.2)
# Dois tipos, backup andando, fora, casa, pior, teste, resumo
for s in (CENAS[5] + 0.5, CENAS[5] + 1.6, CENAS[6] + 0.5, CENAS[6] + 2.4, CENAS[7] + 0.6, CENAS[8] + 0.4, CENAS[8] + 1.8, CENAS[9] + 0.3, CENAS[10] + 1.0):
    m.bate(s, m.tiro(0.04, 1800, 80, 0.4), 0.4)
for s in (CENAS[6] + 2.7, CENAS[6] + 4.6):
    m.bate(s, m.tiro(0.5, 1319, 5, 0.0), 0.2)
m.bate(CENAS[9] + 0.3, m.tiro(0.3, 196, 6, 0.0), 0.3)
m.bate(CENAS[9] + 2.0, m.tiro(0.5, 1319, 5, 0.0), 0.2)
m.bate(CENAS[10] + 1.8, m.tiro(0.6, 1047, 4, 0.0), 0.22)
for i in range(3):
    m.bate(CENAS[11] + 0.4 + i * 1.4, m.tiro(0.4, 1047 + i * 260, 5, 0.0), 0.2)
m.bate(CENAS[11] + 4.4, m.tiro(0.6, 1047, 4, 0.0), 0.22)
m.bate(CENAS[11] + 4.52, m.tiro(0.7, 1568, 4, 0.0), 0.2)
m.salvar(Path(__file__).parent.parent)
