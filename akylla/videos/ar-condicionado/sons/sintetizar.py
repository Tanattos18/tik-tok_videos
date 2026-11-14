"""Sons do ar-condicionado, sintetizados aqui. Uso: PYTHONPATH=base python videos/ar-condicionado/sons/sintetizar.py"""
from pathlib import Path

import numpy as np
from sons import Mix

m = Mix(118, 97)
# Ar soprando na sala
m.ruido(500, 4000, [(0, .1), (34, .1), (34.4, .3), (52, .3), (56, .1), (67.9, .1), (72, .06), (88.5, .08), (118, .08)])
# Compressor e motor
for f, a in [(60, 1), (120, .5), (180, .2)]:
    m.tom(f, [(0, .02 * a), (67.9, .03 * a), (72.2, .34 * a), (88.4, .34 * a), (88.6, .06 * a), (118, .05 * a)])
# Ventilador de fora
m.ruido(80, 500, [(72, 0), (73, .24), (88.4, .3), (88.6, .05), (118, .05)])
# Gotas: a abertura e a cena de perto
for s in np.arange(.3, 9.3, .9):
    m.bate(float(s), m.tiro(.11, 900, 34, 0, 1700), .7)
for s in m.rng.uniform(52.6, 67.5, 24):
    m.bate(float(s), m.tiro(.09, 800 + m.rng.random() * 300, 38, 0, 1600), .42)
# Válvula: chiado da pressão caindo
m.ruido(2500, 8000, [(88.5, 0), (90, .05), (92.5, .32), (94, .04), (118, 0)])
# Válvula inversora
m.bate(103.9, m.tiro(.14, 220, 22, .4, 90), 1.1)
for s in [9.4, 34.4, 67.9, 72.2, 88.5]:
    m.sopro(s - .4, .14)
m.salvar(Path(__file__).parent.parent)
