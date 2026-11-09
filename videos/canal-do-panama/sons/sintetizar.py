"""Sons das eclusas, sintetizados aqui. Uso: PYTHONPATH=base python videos/canal-do-panama/sons/sintetizar.py"""
from pathlib import Path

from sons import Mix

m = Mix(68, 13)
m.ruido(120, 900, [(0, .08), (27.5, .08), (28.5, .45), (37.6, .45), (38.4, .06), (48.9, .06), (49.2, .35), (50.4, .06), (58.2, .06), (58.8, .3), (61.4, .3), (62, .06), (68, .06)])
porta = m.tiro(.6, 70, 6, .5, 40)
for s in [25.2, 40.5, 47.5, 50.4, 51.7, 52.6]:
    m.bate(s, porta, .8)
m.sopro(12.6, .14)
m.sopro(57.8, .14)
m.salvar(Path(__file__).parent.parent)
