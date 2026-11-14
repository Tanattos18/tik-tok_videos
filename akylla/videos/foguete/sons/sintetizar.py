"""Sons do foguete, sintetizados aqui. Uso: PYTHONPATH=base python videos/foguete/sons/sintetizar.py"""
from pathlib import Path

from sons import Mix

m = Mix(80, 10)
# Ronco grave: motor ligado no corte, no céu e no pouso; decolagem no fim
m.ruido(25, 260, [(0, .04), (30, .04), (31.5, .5), (48, .5), (48.7, .6), (58, .6), (58.3, .15), (61.1, .15), (61.6, .45), (64.8, .45), (65, .6), (68.6, .6), (68.9, .05), (69.5, .25), (74.4, .25), (75.5, .1), (76.5, .9), (80, .9)])
m.ruido(800, 4000, [(0, .0), (26.3, .0), (26.6, .12), (30.5, .12), (31, .03), (80, .03)])
for s in [7.7, 48.7, 64.9, 69.5, 74.5]:
    m.sopro(s - .4, .14)
m.bate(30.8, m.tiro(.5, 120, 6, .8, 60), 1.0)
m.bate(58.2, m.tiro(.25, 600, 14, .6, 200), 1.1)
m.bate(61.1, m.tiro(.5, 140, 6, .8, 70), 1.0)
m.bate(68.6, m.tiro(.3, 180, 10, .5, 80), 1.0)
m.salvar(Path(__file__).parent.parent)
