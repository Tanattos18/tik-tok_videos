"""Sons de navio-combustivel-dia (sintetizados): sopros nos movimentos de câmera, buzina grave do navio, tique a cada
leva de carros, sinos nas marcas (100, 1.000, 2.000, 3.000, 4.000) e impacto grave na revelação.
Uso (a partir de canais/tamanho): PYTHONPATH=../akylla/base ../../programas/voz/.venv/Scripts/python videos/navio-combustivel-dia/sons/sintetizar.py"""
from pathlib import Path

import numpy as np

from sons import Mix

PASTA = Path(__file__).parent.parent
DUR = 44.6
m = Mix(DUR, semente=15)

for t, g, d in [(4.4, 0.14, 1.0), (10.6, 0.18, 1.2), (17.1, 0.18, 1.2), (23.6, 0.18, 1.6), (28.2, 0.2, 1.4), (38.2, 0.18, 1.8)]:
    m.sopro(t, g, d)

# buzina do navio (2 tons graves) em "navega dia e noite"
n = int(1.8 * m.sr)
x = np.arange(n) / m.sr
env = np.minimum(1, x / 0.08) * np.exp(-np.maximum(0, x - 1.1) * 3.5)
buz = (np.sin(2 * np.pi * 98 * x) + 0.7 * np.sin(2 * np.pi * 123 * x) + 0.3 * np.sin(2 * np.pi * 196 * x)) * env
m.bate(8.1, buz, 0.22)


def ding(t, f=880, g=0.06):
    k = int(1.0 * m.sr)
    xx = np.arange(k) / m.sr
    m.bate(t, (np.sin(2 * np.pi * f * xx) + 0.4 * np.sin(2 * np.pi * f * 2.01 * xx)) * np.exp(-xx * 4), g)


# carro herói: tique de tanque cheio
m.bate(15.2, m.tiro(0.12, 900, 40, 0.1), 0.2)
ding(15.3, 1046, 0.07)
# carros chegando: tique crescente a cada 0,22 s
t = 17.4
i = 0
while t < 28.9:
    m.bate(t, m.tiro(0.05, 900 + min(i, 40) * 25, 80, 0.1), 0.08)
    t += max(0.07, 0.3 - i * 0.006)
    i += 1
for t, f in [(21.8, 740), (23.9, 880), (26.3, 988), (27.2, 1108), (28.9, 1318)]:
    ding(t, f, 0.07)
m.bate(28.95, m.tiro(1.8, 50, 2.0, 0.2), 0.85)
m.bate(32.2, m.tiro(0.8, 120, 3, 0.1), 0.3)
m.salvar(PASTA)
