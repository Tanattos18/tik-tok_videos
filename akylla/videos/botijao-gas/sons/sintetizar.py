"""Sons do botijão: fogão a gás real (CC0, Openverse; créditos em sons/biblioteca/creditos.json), bolhas reais
+ sintetizados (sopro do gás, chiado da válvula, estalo do gelo, sopros nos cortes).
Uso (a partir de canais/akylla/): PYTHONPATH=base ../../programas/voz/.venv/Scripts/python videos/botijao-gas/sons/sintetizar.py"""
from pathlib import Path

import numpy as np

from sons import Mix

PASTA = Path(__file__).parent.parent
DUR = 70.4
LIN = [0.0, 4.58, 8.76, 11.04, 14.74, 19.62, 24.8, 28.16, 31.94, 33.98, 37.48, 40.82, 42.62, 45.76, 51.5, 56.94, 63.02, 66.78]

m = Mix(DUR, 30)
# Zumbido grave e suave da cena (tapete)
m.ruido(80, 400, [(0, .02), (DUR, .02)])
# Registro abrindo: chiado do gás saindo + fogão real
m.ruido(2500, 7000, [(0, 0), (LIN[8] + .8, 0), (LIN[8] + 1.3, .07), (LIN[14], .07), (LIN[15], .035), (LIN[16], .02), (LIN[16] + 1, 0), (DUR, 0)])
fogao = m.amostra("fogao-gas-65d76f16.mp3", 0.0, 3.2)
m.bate(LIN[8] + .6, fogao, .55)
# Bolhas do líquido fervendo (real)
bolhas = m.amostra("panela-bolhas-d815f669.mp3", 4.0, 9.0, fade=.4)
m.bate(LIN[11] + .6, bolhas, .35)
# Estalinhos do gelo se formando
clique = m.tiro(.05, 3200, 90, .5)
for k in range(7):
    m.bate(LIN[13] + 3.9 + k * .27, clique, .22)
# Pop do botijão abrindo e cortes de cena
for s in [LIN[2] + .6, LIN[14] - .3, LIN[15] - .3, LIN[17] - .3]:
    m.sopro(s, .16, 1.0)
m.salvar(PASTA)
