"""Sons da hidrelétrica, sintetizados aqui. Uso: PYTHONPATH=base python videos/usina-hidreletrica/sons/sintetizar.py"""
from pathlib import Path

from sons import Mix

m = Mix(124, 83)
m.ruido(60, 180, [(0, .05), (12.9, .05), (16, .15), (35, .3), (55.9, .45), (83, .35), (91.9, .1), (107.6, .1), (108, .3), (119, .3), (119.4, 0), (124, 0)])
# Água descendo e correndo
m.ruido(300, 3500, [(12.9, 0), (14, .12), (27.8, .14), (35, .45), (55.9, .32), (56.2, .05), (83, .05), (83.2, .35), (91.9, .35), (92.2, 0), (107.6, 0), (108, .28), (113, .28), (116, .48), (119, .4), (119.4, 0), (124, 0)])
# Zumbido do gerador em 60 Hz
for f, a in [(60, 1), (120, .5), (240, .2)]:
    m.tom(f, [(55.9, 0), (57, .08 * a), (65.6, .1 * a), (67, .34 * a), (83, .3 * a), (83.3, .04 * a), (91.9, .04 * a), (92, .2 * a), (107.5, .16 * a), (108, .08 * a), (124, 0)])
# Vento e linhas de alta tensão
m.ruido(1500, 6000, [(91.9, 0), (93, .08), (107.4, .08), (107.6, 0), (124, 0)])
# Clique do interruptor
m.bate(0.02, m.tiro(.05, 2100, 110, .5), .7)
for s in [12.9, 35.6, 55.9, 83.1, 91.9, 107.6, 119.2]:
    m.sopro(s - .4, .15)
m.salvar(Path(__file__).parent.parent)
