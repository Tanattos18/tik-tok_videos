"""Sons da suspensão: motor em marcha lenta (real, CC0, Openverse) + boing de mola real + sintetizados
(rodar sobre a pista, batida da lombada, chiado do óleo passando pelos furos, gotas, pancadas do carro).
Créditos em sons/biblioteca/creditos.json.
Uso (a partir de canais/akylla/): PYTHONPATH=base ../../programas/voz/.venv/Scripts/python videos/suspensao/sons/sintetizar.py"""
from pathlib import Path

import numpy as np

from sons import Mix

PASTA = Path(__file__).parent.parent
DUR = 68
LIN = [0.2, 4.13, 8.79, 13.07, 15.07, 19.53, 24.31, 28.64, 32.87, 36.51, 41.23, 45.54, 51.1, 56.12, 62.68]
BUMPS = [1.6, 16.5, 29.6, 34.0, 38.6, 46.6, 55.5, 64.2]

m = Mix(DUR, 21)
m.fundo("motor-lenta-56f2dff2.mp3", [(0, .1), (DUR - 1.5, .1), (DUR, .06)], ini=6)
# Rodando na pista: ruído grave constante
m.ruido(60, 400, [(0, .035), (DUR, .035)])
thump = m.tiro(.22, 80, 20, .5, 45)
clique = m.tiro(.08, 900, 50, .5)
boing = m.amostra("boing-52bfa506.mp3")
for i, tb in enumerate(BUMPS):
    m.bate(tb - .15, thump, .5)
    m.bate(tb + .35, thump, .3)
    sem_amort = tb < LIN[6] + 1 or (LIN[12] + 1.3 < tb < LIN[14] - 0.4)
    if sem_amort:
        # mola solta: boings que vão baixando
        for k in range(4):
            m.bate(tb + .25 + k * .7, boing, .30 * (.7 ** k))
    else:
        # amortecedor: chiado curto do óleo passando
        m.ruido(2200, 6500, [(0, 0), (tb, 0), (tb + .1, .07), (tb + .7, .0), (DUR, 0)])
# Amortecedor entra na cena
m.sopro(LIN[6], .16, .8)
m.bate(LIN[6] + .9, clique, .4)
# Cortes de cena
for s in [LIN[6] - .3, LIN[10] - .3, LIN[11] - .3, LIN[13] - .3]:
    m.sopro(s, .16, .8)
# Gotas de óleo
for k in range(8):
    m.bate(LIN[12] + .8 + k * .45, m.tiro(.06, 1500 + 150 * (k % 3), 60, .3), .2)
# Teste: a mão aperta e solta
m.bate(56.1 + 1.45, thump, .4)
m.bate(58.72, thump, .5)
for k in range(3):
    m.bate(58.9 + k * .75, boing, .26 * (.7 ** k))
m.salvar(PASTA)
