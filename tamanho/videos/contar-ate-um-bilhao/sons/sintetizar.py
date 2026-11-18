"""Sons de contar-ate-um-bilhao (sintetizados): tique por segundo, tiques acelerando, sinos nas marcas, impactos nas revelações.
Uso (a partir de canais/tamanho): PYTHONPATH=../akylla/base ../../programas/voz/.venv/Scripts/python videos/contar-ate-um-bilhao/sons/sintetizar.py"""
from pathlib import Path

import numpy as np

from sons import Mix

PASTA = Path(__file__).parent.parent
DUR = 50
m = Mix(DUR, semente=21)

for t, g, d in [(3.4, 0.14, 0.9), (8.1, 0.16, 1.0), (13.0, 0.16, 1.0), (19.9, 0.18, 1.2), (27.5, 0.18, 1.2), (35.5, 0.16, 1.0), (39.2, 0.16, 1.0), (43.3, 0.18, 1.2)]:
    m.sopro(t, g, d)


def ding(t, f=880, g=0.06):
    k = int(1.0 * m.sr)
    xx = np.arange(k) / m.sr
    m.bate(t, (np.sin(2 * np.pi * f * xx) + 0.4 * np.sin(2 * np.pi * f * 2.01 * xx)) * np.exp(-xx * 4), g)


# 1 tique por segundo (3.5 a 8.2), depois acelerando até 9.7
for s in np.arange(3.5, 8.2, 1.0):
    m.bate(s, m.tiro(0.05, 1200, 80, 0.1), 0.12)
t, i = 8.2, 0
while t < 9.7:
    m.bate(t, m.tiro(0.04, 1000 + i * 30, 80, 0.1), 0.09)
    t += max(0.03, 0.5 - i * 0.045)
    i += 1
ding(9.75, 1046, 0.08)
# acelera até o milhão
t, i = 13.0, 0
while t < 14.5:
    m.bate(t, m.tiro(0.04, 900 + i * 25, 80, 0.1), 0.08)
    t += max(0.025, 0.4 - i * 0.04)
    i += 1
ding(14.6, 1175, 0.08)
# grade de dias enchendo
for k in range(12):
    ding(14.4 + k * 0.22, 660 + k * 40, 0.035)
m.bate(18.0, m.tiro(1.6, 50, 2.0, 0.2), 0.8)
ding(23.0, 880, 0.06)
ding(24.5, 1318, 0.07)
# boneco crescendo: tique a cada ano
for k in range(32):
    ding(28.0 + 3.4 * (1 - (1 - k / 31) ** 3 if k else 0), 523 + 12 * k, 0.025)
m.bate(30.3, m.tiro(1.8, 50, 2.0, 0.2), 0.85)
ding(36.1, 784, 0.07)
ding(37.4, 1046, 0.08)
m.bate(37.5, m.tiro(0.9, 70, 2.5, 0.15), 0.45)
ding(40.2, 659, 0.06)
ding(41.9, 988, 0.07)
m.bate(44.5, m.tiro(1.4, 45, 2.0, 0.2), 0.6)
m.bate(45.4, m.tiro(2.0, 40, 1.8, 0.2), 0.85)
m.salvar(PASTA)
