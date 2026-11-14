"""Sons da fábrica do 747, sintetizados aqui. Uso: PYTHONPATH=base python videos/boeing-747/sons/sintetizar.py"""
from pathlib import Path

import numpy as np
from sons import Mix

m = Mix(76, 12)
m.ruido(150, 1200, [(0, .06), (7.9, .08), (60.6, .08), (60.8, .3), (70.6, .3), (70.8, .06), (76, .06)])
for i in range(4):
    m.bate(20 + i * 1.2 + 1.3, m.tiro(.3, 90, 10, .5, 50), .9)
for s in np.arange(26.7, 31.3, .09):
    m.bate(float(s), m.tiro(.03, 2600, 160, .7), .35)
for s in [33.9, 34.0]:
    m.bate(s, m.tiro(.4, 70, 8, .6, 40), .9)
m.bate(49.4, m.tiro(.3, 120, 10, .5, 60), .9)
for i in range(4):
    m.bate(54.7 + i * .4, m.tiro(.2, 300, 16, .4, 120), .6)
for s in [7.9, 60.8, 70.8]:
    m.sopro(s - .4, .14)
m.salvar(Path(__file__).parent.parent)
