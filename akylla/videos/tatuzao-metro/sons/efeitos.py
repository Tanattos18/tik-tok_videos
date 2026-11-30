"""Efeitos do tatuzao-metro (sintetizados; nada de terceiros). Uso: PYTHONPATH=../../base python sons/efeitos.py"""
from pathlib import Path

import numpy as np
from sons import Mix

CENAS = [0, 3.685, 6.59, 10.79, 13.979, 17.305, 21.857, 27.376, 31.224, 33.675, 36.489, 40.791, 44.003, 49.635, 51.654, 53.6]
# cortes dentro da cena (planos novos): (cena, dt)
INTERNOS = [(0, 2.0), (1, 1.5), (2, 1.4), (2, 2.8), (3, 1.6), (4, 1.6), (5, 1.5), (5, 3.0), (6, 1.8), (6, 3.6), (7, 1.9), (8, 1.3), (9, 1.4),
            (10, 1.4), (10, 2.8), (11, 1.6), (12, 1.9), (12, 3.7), (13, 1.0), (14, 1.0)]
D = 55.7
m = Mix(D, 17)
c = lambda k, dt=0.0: CENAS[k] + dt

# Whoosh em cada corte (cena nova e plano novo)
for k in range(1, len(CENAS)):
    m.sopro(CENAS[k] - 0.12, 0.16, 0.35)
for k, dt in INTERNOS:
    m.sopro(c(k, dt) - 0.1, 0.1, 0.3)

# 0: surpresa (plim) e o verme roendo (estalinhos)
m.bate(c(0, 0.5), m.tiro(0.5, 392, 3, 0.0, 330), 0.2)
for s in np.arange(c(0, 2.1), c(1) - 0.2, 0.16):
    m.bate(float(s + m.rng.random() * 0.05), m.tiro(0.04, 1800 + m.rng.random() * 900, 80, 0.5), 0.14)
# 1: porto: mar e gaivota
m.ruido(200, 1500, [(0, 0), (c(1), 0), (c(1) + 0.3, 0.06), (c(2) - 0.2, 0.06), (c(2), 0), (D, 0)])
m.bate(c(1, 0.8), m.tiro(0.5, 1900, 6, 0.0, 1500), 0.08)
# 2: verme rói a madeira (raspado contínuo + estalos)
m.ruido(1500, 6000, [(0, 0), (c(2), 0), (c(2) + 0.3, 0.05), (c(3) - 0.3, 0.05), (c(3), 0), (D, 0)])
for s in np.arange(c(2, 0.3), c(3) - 0.3, 0.2):
    m.bate(float(s + m.rng.random() * 0.08), m.tiro(0.05, 1200 + m.rng.random() * 800, 70, 0.6), 0.15)
# 3: giz na lousa e plim da ideia
for s in np.arange(c(3, 0.2), c(3, 1.2), 0.1):
    m.bate(float(s), m.tiro(0.03, 3000, 120, 0.8), 0.08)
m.bate(c(3, 1.5), m.tiro(0.9, 1568, 4, 0.0), 0.3)
m.bate(c(3, 1.6), m.tiro(0.9, 2093, 4, 0.0), 0.2)
# 4: carimbo
m.bate(c(4, 1.4), m.tiro(0.25, 110, 14, 0.6, 70), 0.7)
m.bate(c(4, 1.45), m.tiro(0.15, 900, 40, 0.5), 0.3)
# 5: chão fundo, picaretas
m.tom(np.interp(m.tt, [c(5), c(6)], [55, 60]), [(0, 0), (c(5), 0), (c(5) + 0.4, 0.05), (c(6) - 0.3, 0.05), (c(6), 0), (D, 0)])
for s in np.arange(c(5, 0.5), c(6) - 0.4, 0.55):
    m.bate(float(s), m.tiro(0.1, 700, 30, 0.5), 0.16)
# 6: o rio invade: jato d'água crescendo e alarme
m.ruido(500, 5000, [(0, 0), (c(6, 0.2), 0), (c(6, 1.0), 0.08), (c(6, 4.0), 0.2), (c(7) - 0.2, 0.2), (c(7), 0), (D, 0)])
m.bate(c(6, 0.3), m.tiro(0.5, 90, 6, 0.8, 50), 0.5)
for s in np.arange(c(6, 1.7), c(7) - 0.3, 0.5):
    m.bate(float(s), m.tiro(0.3, 880, 8, 0.0), 0.1)
# 7: povo comemora: murmúrio e palmas
m.ruido(300, 2000, [(0, 0), (c(7), 0), (c(7) + 0.3, 0.07), (c(8) - 0.2, 0.07), (c(8), 0), (D, 0)])
for s in np.arange(c(7, 1.0), c(8) - 0.2, 0.09):
    m.bate(float(s + m.rng.random() * 0.04), m.tiro(0.04, 1500 + m.rng.random() * 1500, 90, 0.8), 0.07)
# 8: motor do tatuzão ligando
m.tom(np.interp(m.tt, [c(8), c(8, 1.5)], [40, 70]), [(0, 0), (c(8), 0), (c(8) + 0.4, 0.09), (c(10), 0.1), (c(10) + 1.0, 0.06), (c(12), 0.06), (c(12) + 0.4, 0), (D, 0)])
# 9: roda esmagando terra
m.ruido(150, 2500, [(0, 0), (c(9), 0), (c(9) + 0.3, 0.12), (c(10) - 0.2, 0.12), (c(10), 0), (D, 0)])
for s in np.arange(c(9, 0.2), c(10) - 0.2, 0.17):
    m.bate(float(s + m.rng.random() * 0.06), m.tiro(0.08, 160 + m.rng.random() * 120, 25, 0.8), 0.25)
# 10: pistões: chiado hidráulico e batidas
for i in range(5):
    m.bate(c(10, 0.5 + i * 0.7), m.tiro(0.25, 70, 12, 0.7, 50), 0.4)
m.ruido(3000, 9000, [(0, 0), (c(10, 0.3), 0), (c(10, 0.6), 0.04), (c(11) - 0.2, 0.04), (c(11), 0), (D, 0)])
# 11: cada segmento do anel encaixa (clank)
for i in range(7):
    m.bate(c(11, 0.6 + i * 0.33), m.tiro(0.18, 520 + i * 40, 22, 0.4), 0.35)
    m.bate(c(11, 0.6 + i * 0.33), m.tiro(0.1, 90, 20, 0.7, 60), 0.4)
m.bate(c(11, 3.0), m.tiro(0.9, 1568, 4, 0.0), 0.2)
# 12: o "tcharan" do tamanho
m.bate(c(12, 3.4), m.tiro(0.5, 784, 5, 0.0), 0.2)
m.bate(c(12, 3.5), m.tiro(0.6, 1175, 5, 0.0), 0.16)
# 13: plim da revelação
m.bate(c(13, 0.4), m.tiro(0.9, 1568, 4, 0.0), 0.25)
# 15: plim de fechamento do loop
m.bate(c(15, 0.25), m.tiro(0.9, 1568, 4, 0.0), 0.25)
m.salvar(Path(__file__).parent.parent)
