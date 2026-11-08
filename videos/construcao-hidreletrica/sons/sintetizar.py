"""Sons da construção da hidrelétrica, sintetizados aqui. Uso: PYTHONPATH=base python videos/construcao-hidreletrica/sons/sintetizar.py"""
from pathlib import Path

import numpy as np
from sons import Mix

D = 100.6
m = Mix(D, 23)
# Rio correndo o tempo todo, mais forte no fim (água nas turbinas)
m.ruido(200, 900, [(0, .1), (60, .08), (86, .14), (D, .12)])
# Escavação do canal: marteletes
batida = m.tiro(.05, 420, 60, .5, 260)
for s in np.arange(5.2, 15, .19):
    m.bate(float(s), batida, .32)
# Explosão
m.bate(18.2, m.tiro(1.8, 70, 2.2, 1, 40), 1.6)
m.bate(18.25, m.tiro(.6, 900, 6, .8, 300), .9)
# Ensecadeiras e caminhões
for s in np.arange(31.2, 38, .5):
    m.bate(float(s), m.tiro(.3, 90, 6, .6, 60), .35)
# Blocos de concreto assentando
for s in np.linspace(39, 66.5, 46):
    m.bate(float(s + m.rng.random() * .1), m.tiro(.12, 160, 20, .5, 110), .45)
# Gelo caindo
for s in np.linspace(60.4, 62.6, 14):
    m.bate(float(s), m.tiro(.05, 3200, 120, .4), .3)
# Turbinas descendo e comportas fechando
for s in [73.7, 74.4, 75.1, 75.8]:
    m.bate(s, m.tiro(.25, 600, 14, .4, 380), .55)
m.bate(80.9, m.tiro(.9, 120, 3.5, .9, 70), 1.2)
# Turbina girando: zumbido que sobe
m.tom(np.interp(m.tt, [92.1, 95, D], [55, 110, 115]), [(0, 0), (92.1, 0), (94, .22), (D, .2)])
for s in [9.97, 16.93, 21.64, 31.16, 38.41, 44.75, 52.86, 63.59, 67.66, 77.7, 86.56, 94.81]:
    m.sopro(s - .4, .1)
m.salvar(Path(__file__).parent.parent)
