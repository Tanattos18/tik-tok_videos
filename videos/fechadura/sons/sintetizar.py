"""Sons da fechadura, sintetizados aqui. Uso: PYTHONPATH=base python videos/fechadura/sons/sintetizar.py"""
from pathlib import Path

import numpy as np
from sons import Mix

m = Mix(114, 71)
m.ruido(100, 500, [(0, .1), (114, .08)])
clique = m.tiro(.03, 3100, 170, .6)
metal = m.tiro(.12, 880, 34, .25, 620)
# Pinos caindo no toque da chave entrando
for s in np.linspace(52, 55.8, 22):
    m.bate(float(s + m.rng.random() * .05), clique, .55)
for s in np.linspace(70.2, 71.7, 12):
    m.bate(float(s), clique, .45)
for s in np.linspace(80.3, 81.9, 12):
    m.bate(float(s), clique, .45)
# Os cinco pinos no lugar
m.bate(56.05, m.tiro(.2, 1400, 18, .3, 900), .6)
# Giro e lingueta
m.bate(65.4, metal, .9)
m.bate(67.2, m.tiro(.16, 300, 22, .3, 120), 1)
m.bate(85.1, metal, .9)
m.bate(87.2, m.tiro(.2, 240, 18, .3, 90), 1.1)
m.bate(92, m.tiro(.18, 260, 18, .3, 100), 1.1)
# Chave errada insistindo
for s in np.arange(75.3, 79, .28):
    m.bate(float(s), m.tiro(.04, 900, 90, .4), .65)
for s in [9.4, 84.6, 92.1, 96.9]:
    m.sopro(s - .4, .14)
m.salvar(Path(__file__).parent.parent)
