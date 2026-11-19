"""Sons de navio-carros-cabem (sintetizados): sopros nos movimentos de câmera, buzina grave do navio, tique a cada
leva de carros, sinos nas marcas (650, 1.000, 3.000, 5.000, 7.000, 9.100) e impacto grave na revelação.
Uso (a partir de canais/tamanho): PYTHONPATH=../akylla/base ../../programas/voz/.venv/Scripts/python videos/navio-carros-cabem/sons/sintetizar.py"""
from pathlib import Path

import numpy as np

from sons import Mix

PASTA = Path(__file__).parent.parent
DUR = 48.6
m = Mix(DUR, semente=15)

for t, g, d in [(3.4, 0.14, 1.0), (6.2, 0.16, 1.2), (10.2, 0.16, 1.2), (14.5, 0.14, 1.0), (20.4, 0.18, 1.5), (28.8, 0.2, 1.6), (34.7, 0.18, 1.2), (43.6, 0.18, 1.8)]:
    m.sopro(t, g, d)

# buzina do navio (2 tons graves) na abertura
n = int(1.8 * m.sr)
x = np.arange(n) / m.sr
env = np.minimum(1, x / 0.08) * np.exp(-np.maximum(0, x - 1.1) * 3.5)
buz = (np.sin(2 * np.pi * 98 * x) + 0.7 * np.sin(2 * np.pi * 123 * x) + 0.3 * np.sin(2 * np.pi * 196 * x)) * env
m.bate(4.6, buz, 0.22)


def ding(t, f=880, g=0.06):
    k = int(1.0 * m.sr)
    xx = np.arange(k) / m.sr
    m.bate(t, (np.sin(2 * np.pi * f * xx) + 0.4 * np.sin(2 * np.pi * f * 2.01 * xx)) * np.exp(-xx * 4), g)


# carro herói e os primeiros: tique
m.bate(15.3, m.tiro(0.12, 900, 40, 0.1), 0.2)
ding(15.4, 1046, 0.07)
# carros chegando: tique que acelera até a lotação
t = 16.1
i = 0
while t < 28.6:
    m.bate(t, m.tiro(0.05, 900 + min(i, 40) * 25, 80, 0.1), 0.08)
    t += max(0.06, 0.4 - i * 0.012)
    i += 1
for t, f in [(19.5, 740), (22.5, 880), (23.8, 988), (24.7, 1108), (26.0, 1175), (28.6, 1318)]:
    ding(t, f, 0.07)
m.bate(28.65, m.tiro(1.8, 50, 2.0, 0.2), 0.85)
m.bate(32.0, m.tiro(0.8, 120, 3, 0.1), 0.3)
# fila: tique rápido enquanto enche (35,9 a 40,4 s) e impacto ao fechar
t = 35.9
while t < 40.4:
    m.bate(t, m.tiro(0.04, 1200, 60, 0.1), 0.05)
    t += 0.09
m.bate(40.7, m.tiro(1.0, 60, 2.5, 0.15), 0.5)
m.salvar(PASTA)
