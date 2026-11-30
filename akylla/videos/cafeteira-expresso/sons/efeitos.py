"""Efeitos do cafeteira-expresso (sintetizados; nada de terceiros). Uso: PYTHONPATH=../../base python sons/efeitos.py"""
from pathlib import Path

import numpy as np
from sons import Mix

CENAS = [0, 4.61, 8.16, 10.49, 14.96, 18.04, 21.95, 25.48, 29.18, 31.61, 35.89, 40.69, 44.24, 50.08, 53.36, 55.43]
# cortes dentro da cena (planos novos): c(k, dt)
INTERNOS = [(0, 2.0), (1, 1.7), (2, 1.1), (3, 2.2), (4, 1.5), (5, 1.5), (5, 2.4), (6, 1.7), (7, 1.6), (8, 1.0), (9, 1.9), (10, 2.0), (11, 1.6), (12, 2.4), (13, 1.6), (14, 1.2)]
D = 59.4
m = Mix(D, 17)
c = lambda k, dt=0.0: CENAS[k] + dt

# Whoosh em cada corte (cena nova e plano novo)
for k in range(1, len(CENAS)):
    m.sopro(CENAS[k] - 0.12, 0.16, 0.35)
for k, dt in INTERNOS:
    m.sopro(c(k, dt) - 0.1, 0.1, 0.3)

# Bar de 1901: murmúrio, vapor da caldeira, tosse do cliente
m.ruido(300, 1200, [(0, 0.03), (c(1), 0.03), (c(1) + 0.3, 0), (c(15), 0), (c(15) + 0.3, 0.03), (D, 0.03)])
for t0 in (0.35, c(15) + 0.35):
    for s in np.arange(t0, t0 + 1.2, 0.3):
        m.bate(float(s + m.rng.random() * 0.08), m.tiro(0.09, 300 + m.rng.random() * 200, 25, 0.85), 0.2)
m.ruido(2000, 7000, [(0, 0), (c(1), 0), (c(1) + 0.3, 0.07), (c(2) - 0.2, 0.07), (c(2), 0), (D, 0)])
m.ruido(2000, 6000, [(0, 0.03), (c(0, 2.0), 0.03), (c(0, 2.4), 0.05), (c(1) - 0.2, 0.05), (c(1), 0), (D, 0)])
# Manômetro de 1,5 bar treme (tique-tique)
for s in np.arange(c(1, 1.8), c(2) - 0.2, 0.14):
    m.bate(float(s), m.tiro(0.03, 2400, 90, 0.4), 0.1)
# Café queimado: chiado e careta (ai)
m.ruido(1500, 5000, [(0, 0), (c(2), 0), (c(2) + 0.2, 0.06), (c(2, 1.1), 0.06), (c(2, 1.2), 0), (D, 0)])
for s in np.arange(c(2, 1.3), c(3) - 0.3, 0.32):
    m.bate(float(s + m.rng.random() * 0.1), m.tiro(0.09, 300 + m.rng.random() * 200, 25, 0.85), 0.2)
# Gaggia em Milão: sino da porta
m.bate(c(3, 0.3), m.tiro(0.9, 1568, 4, 0.0), 0.22)
m.bate(c(3, 0.4), m.tiro(0.9, 2093, 4, 0.0), 0.16)
# Ideia: plim; mola: boing
m.bate(c(4, 1.3), m.tiro(0.9, 1568, 4, 0.0), 0.3)
m.bate(c(4, 1.38), m.tiro(0.9, 2093, 4, 0.0), 0.2)
for i, s in enumerate(np.arange(c(4, 0.3), c(4, 1.2), 0.3)):
    m.bate(float(s), m.tiro(0.4, 520 + 40 * i, 7, 0.0, 440 + 40 * i), 0.14)
# Alavanca: engate metálico, mola esticando, água saindo
m.bate(c(5, 0.7), m.tiro(0.12, 900, 40, 0.5), 0.5)
m.bate(c(5, 1.0), m.tiro(0.6, 360, 5, 0.1, 280), 0.2)
m.bate(c(5, 1.7), m.tiro(0.25, 120, 14, 0.6, 70), 0.6)
m.ruido(900, 4500, [(0, 0), (c(5, 1.8), 0), (c(5, 2.0), 0.06), (c(6) - 0.2, 0.06), (c(6), 0), (D, 0)])
# Crema nascendo: espuma e brilho
m.ruido(1500, 6000, [(0, 0), (c(6, 0.4), 0), (c(6, 0.7), 0.05), (c(6, 1.7), 0.04), (c(6, 1.9), 0), (D, 0)])
m.bate(c(6, 1.6), m.tiro(0.9, 2637, 5, 0.0), 0.25)
m.bate(c(6, 1.7), m.tiro(0.9, 3520, 5, 0.0), 0.2)
# Manômetro subindo até 9, interrogação
for s in np.arange(c(7, 0.3), c(7, 1.5), 0.1):
    m.bate(float(s), m.tiro(0.03, 2000 + (s - c(7, 0.3)) * 700, 90, 0.4), 0.12)
m.bate(c(7, 1.55), m.tiro(0.35, 98, 12, 0.7, 60), 0.5)
m.bate(c(7, 1.65), m.tiro(0.4, 392, 3, 0.0, 330), 0.18)
m.bate(c(7, 2.05), m.tiro(0.5, 330, 3, 0.0, 280), 0.16)
# Abrir a máquina
m.bate(c(8, 0.95), m.tiro(0.25, 140, 12, 0.6, 80), 0.6)
m.bate(c(8, 1.1), m.tiro(0.5, 1200, 7, 0.2, 800), 0.18)
# Dentro: calor subindo, água caindo, pó
m.tom(np.interp(m.tt, [c(9, 0.2), c(9, 1.4)], [160, 520]), [(0, 0), (c(9, 0.2), 0), (c(9, 0.6), 0.05), (c(9, 1.5), 0.05), (c(9, 1.8), 0), (D, 0)])
m.ruido(1200, 5000, [(0, 0), (c(9, 1.6), 0), (c(9, 2.0), 0.06), (c(10) - 0.3, 0.06), (c(10), 0), (D, 0)])
# Pressão: socador, 9 batidas, água forçando
m.bate(c(10, 1.1), m.tiro(0.3, 80, 11, 0.7, 50), 0.7)
for i in range(9):
    m.bate(c(10, 1.0 + i * 0.28), m.tiro(0.1, 700 + i * 80, 30, 0.3), 0.18)
m.ruido(300, 3000, [(0, 0), (c(10, 1.0), 0), (c(10, 3.6), 0.09), (c(11) - 0.2, 0.09), (c(11), 0), (D, 0)])
# Óleo virando crema: gotas
for s in np.arange(c(11, 0.2), c(12) - 0.3, 0.11):
    m.bate(float(s), m.tiro(0.07, 1100 + m.rng.random() * 500, 45, 0.15), 0.1)
m.bate(c(11, 3.0), m.tiro(0.9, 2637, 5, 0.0), 0.2)
# Faema 1961: motor da bomba
m.tom(np.interp(m.tt, [c(12, 1.0), c(12, 2.6)], [60, 105]), [(0, 0), (c(12, 1.0), 0), (c(12, 1.6), 0.07), (c(13) - 0.3, 0.07), (c(13), 0), (D, 0)])
m.bate(c(12, 0.4), m.tiro(0.3, 90, 14, 0.7, 60), 0.6)
# Bares do mundo: murmúrio e xícaras
m.ruido(300, 1500, [(0, 0), (c(13), 0), (c(13) + 0.3, 0.07), (c(14) - 0.2, 0.07), (c(14), 0), (D, 0)])
for s in np.arange(c(13, 0.4), c(14) - 0.3, 0.45):
    m.bate(float(s + m.rng.random() * 0.1), m.tiro(0.25, 2800 + m.rng.random() * 600, 18, 0.1), 0.08)
# Dado rolando e parando
for s in [0.1, 0.3, 0.55, 0.85, 1.2]:
    m.bate(c(14, s), m.tiro(0.07, 220, 40, 0.7), 0.35)
m.bate(c(14, 1.6), m.tiro(0.5, 1568, 4, 0.0), 0.2)
# Final: plim de fechamento do loop
m.bate(c(15, 0.25), m.tiro(0.9, 1568, 4, 0.0), 0.25)
m.salvar(Path(__file__).parent.parent)
