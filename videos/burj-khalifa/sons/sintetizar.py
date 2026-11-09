"""Sons do Burj Khalifa, sintetizados aqui. Uso: PYTHONPATH=base python videos/burj-khalifa/sons/sintetizar.py"""
from pathlib import Path

import numpy as np
from sons import Mix

m = Mix(77, 11)
m.ruido(200, 1800, [(0, .1), (8.6, .1), (8.8, .03), (40.4, .03), (40.8, .25), (54.5, .25), (54.7, .05), (70.4, .08), (77, .08)])
baque = m.tiro(.22, 110, 12, .5, 60)
for s in 11.2 + np.arange(40) * .15:
    m.bate(float(s + .55), baque, .35)
m.bate(22.4, m.tiro(.5, 80, 6, .7, 40), 1.0)
for s in [8.8, 26.5, 35.3, 40.4, 54.7, 70.4]:
    m.sopro(s - .4, .14)
for s in np.arange(66.5, 70, .5):
    m.bate(float(s), m.tiro(.15, 300, 20, .4, 140), .5)
m.salvar(Path(__file__).parent.parent)
