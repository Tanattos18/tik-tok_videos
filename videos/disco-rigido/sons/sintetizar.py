"""Sons do HD, sintetizados aqui. Uso: PYTHONPATH=base python videos/disco-rigido/sons/sintetizar.py"""
from pathlib import Path

import numpy as np
from sons import Mix

m = Mix(125.5, 61)
# Motor: 7200 rpm são 120 voltas por segundo
g = [(0, .1), (9, .08), (20.6, .02), (23, .22), (33, .22), (51, .1), (84.9, .1), (85, .24), (114, .24), (116, .08), (125.5, 0)]
for f, a in [(120, 1), (240, .5), (480, .22)]:
    m.tom(f, [(p, v * a) for p, v in g])
m.ruido(800, 5000, [(0, .12), (9, .1), (20.6, .02), (23, .1), (51, .14), (51.4, .03), (85, .03), (85.1, .1), (125.5, 0)])
# Tec-tec: o braço pulando
for k in np.arange(87.5, 102.6, 1 / 2.2):
    m.bate(float(k), m.tiro(.03, 1700, 150, .5), .5)
# Crash
m.bate(109.2, m.tiro(.5, 2600, 7, .6, 500), .9)
m.ruido(2000, 8000, [(109.2, 0), (109.4, .4), (113.5, .3), (114, 0), (125.5, 0)])
# Trocas de cena
for s in [9, 33.2, 51.4, 84.9]:
    m.sopro(s - .4, .2)
m.salvar(Path(__file__).parent.parent)
