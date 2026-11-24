"""Efeitos do catalisador-historia (sintetizados; nada de terceiros). Uso: PYTHONPATH=../../base python sons/efeitos.py"""
from pathlib import Path

import numpy as np
from sons import Mix

CENAS = [0, 4.03, 8.25, 13.06, 17.62, 21.17, 25.38, 28.31, 32.6, 35.82, 38.3, 57.58, 65.52, 68.83, 73.98]
L = [0.2, 4.03, 8.25, 13.06, 17.62, 21.17, 25.38, 28.31, 32.6, 35.82, 38.3, 42.16, 45.7, 50.31, 57.58, 60.79, 65.52, 68.83, 73.98]
D = 79.0
m = Mix(D, 11)
# Whoosh em cada corte (o "chicote" da tela)
cortes = CENAS[1:] + [CENAS[0] + 1.45, CENAS[0] + 2.9, CENAS[14] + 1.45, CENAS[14] + 2.9, CENAS[1] + 1.6, CENAS[2] + 2.2, L[3] + 2.0,
                      CENAS[7] + 2.0, L[10] + 1.9, L[11], L[12], L[12] + 2.4, L[13], L[13] + 3.4, L[15]]
for c in cortes:
    m.sopro(c - 0.12, 0.16, 0.35)
# Serra do ladrão (ruído agudo que vibra), nas duas cenas de rua
for t0 in (CENAS[0], CENAS[14]):
    n0, n1 = int((t0 + 1.5) * m.sr), int((t0 + 2.85) * m.sr)
    x = m.faixa(1800, 6000, n1 - n0) * (0.6 + 0.4 * np.sign(np.sin(np.arange(n1 - n0) / m.sr * 2 * np.pi * 9)))
    m.x[n0:n1] += x * 0.22
    m.bate(t0 + 2.95, m.tiro(0.25, 180, 12, 0.6, 90), 0.5)  # a peça solta
    for s in np.arange(t0 + 3.3, t0 + 4.0, 0.16):
        m.bate(float(s), m.tiro(0.06, 120, 40, 0.8), 0.25)  # passos correndo
# Cidade dos anos 50: trânsito antigo e buzina
m.ruido(80, 600, [(0, 0), (CENAS[1], 0), (CENAS[1] + 0.3, 0.06), (CENAS[4] - 0.3, 0.06), (CENAS[4], 0), (D, 0)])
m.tom(np.full(m.n, 420.0), [(0, 0), (CENAS[1] + 2.2, 0), (CENAS[1] + 2.25, 0.05), (CENAS[1] + 2.6, 0.05), (CENAS[1] + 2.65, 0), (D, 0)])
# Tosse da multidão
for s in np.arange(L[2] + 1.9, CENAS[3] - 0.3, 0.32):
    m.bate(float(s + m.rng.random() * 0.12), m.tiro(0.09, 300 + m.rng.random() * 200, 25, 0.85), 0.18)
# Plim da ideia e carimbo da patente
m.bate(L[4] + 1.25, m.tiro(0.9, 1568, 4, 0.0), 0.3)
m.bate(L[4] + 1.32, m.tiro(0.9, 2093, 4, 0.0), 0.2)
m.bate(CENAS[5] + 2.45, m.tiro(0.3, 90, 14, 0.7, 60), 0.9)
# Tristeza (2 notas descendo) e o chumbo (chiado grave)
m.bate(CENAS[6] + 0.3, m.tiro(0.6, 392, 3, 0.0, 370), 0.2)
m.bate(CENAS[6] + 0.8, m.tiro(0.9, 330, 3, 0.0, 300), 0.2)
m.ruido(60, 400, [(0, 0), (CENAS[7] + 1.4, 0), (CENAS[7] + 1.8, 0.08), (CENAS[8] - 0.2, 0.08), (CENAS[8], 0), (D, 0)])
# Calendário passando (tique a tique)
for s in np.arange(CENAS[8] + 0.3, CENAS[9] - 0.5, 0.17):
    m.bate(float(s), m.tiro(0.03, 2600, 90, 0.4), 0.12)
# Elevador do carro e por dentro: fluxo de gás, calor
m.ruido(150, 900, [(0, 0), (CENAS[10], 0), (CENAS[10] + 0.5, 0.07), (CENAS[11] - 0.3, 0.07), (CENAS[11], 0), (D, 0)])
m.tom(np.interp(m.tt, [L[12], L[12] + 2], [70, 95]), [(0, 0), (L[12], 0), (L[12] + 1.5, 0.05), (L[13], 0.05), (L[13] + 1, 0), (D, 0)])
for s in [L[11] + 1.2, L[11] + 1.8, L[11] + 2.6]:
    m.bate(s, m.tiro(0.5, 2400, 7, 0.1), 0.18)  # brilho de cada metal
# Barras empilhando e o cha-ching
for i in range(16):
    s = L[15] + 1.0 + 2.6 * (i / 16) ** 0.8
    m.bate(s, m.tiro(0.12, 1900 + i * 40, 22, 0.25), 0.16)
m.bate(CENAS[12] + 0.15, m.tiro(0.5, 2637, 6, 0.1), 0.25)
m.bate(CENAS[12] + 0.25, m.tiro(0.6, 3520, 6, 0.1), 0.2)
# Fábrica: máquina e o carro saindo
m.ruido(50, 300, [(0, 0), (CENAS[13], 0), (CENAS[13] + 0.4, 0.09), (CENAS[14] - 0.3, 0.09), (CENAS[14], 0), (D, 0)])
m.salvar(Path(__file__).parent.parent)
