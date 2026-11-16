"""Sons de terra-bola-futebol-lua (sintetizados, sem crédito externo): whooshes nos movimentos de câmera, toque suave a cada
passo da bola de tênis, impacto na parada, tique em cada bola da fila e impacto grave na revelação.
Uso (a partir de canais/tamanho): PYTHONPATH=../akylla/base ../../programas/voz/.venv/Scripts/python videos/terra-bola-futebol-lua/sons/sintetizar.py"""
from pathlib import Path

import numpy as np

from sons import Mix

PASTA = Path(__file__).parent.parent
DUR = 44.6
m = Mix(DUR, semente=14)

for t, g, d in [(4.2, 0.16, 1.0), (14.6, 0.18, 1.4), (18.3, 0.16, 1.0), (28.2, 0.16, 1.2), (31.6, 0.2, 1.4), (38.4, 0.2, 1.8)]:
    m.sopro(t, g, d)


def ding(t, f=880, g=0.06):
    n = int(1.0 * m.sr)
    x = np.arange(n) / m.sr
    m.bate(t, (np.sin(2 * np.pi * f * x) + 0.4 * np.sin(2 * np.pi * f * 2.01 * x)) * np.exp(-x * 4), g)


# passos da bola de tênis: marcas em 75 cm; toque seco + rolar suave
for t in [19.0, 20.0, 20.9, 21.8, 22.6, 23.4, 24.2, 25.0, 25.8, 26.6, 27.4, 28.2]:
    m.bate(t, m.tiro(0.07, 220, 60, 0.15), 0.1)
m.ruido(200, 900, [(0, 0), (18.5, 0), (19.0, 0.03), (28.0, 0.03), (28.5, 0)])
for t, f in [(19.0, 660), (21.8, 740), (23.8, 830), (28.4, 990)]:
    ding(t, f)
m.bate(28.5, m.tiro(1.2, 70, 3, 0.15), 0.6)

# fita e revelação dos 6,6 m
m.bate(29.4, m.tiro(1.6, 52, 2.2, 0.2), 0.8)
# fila de bolas: tique a cada bola
for i in range(29):
    t = 32.5 + i * (1.8 / 28)
    m.bate(t, m.tiro(0.05, 1200 + i * 40, 80, 0.1), 0.1)
ding(34.5, 1180, 0.05)
m.bate(35.4, m.tiro(2.0, 46, 1.9, 0.22), 0.8)
m.salvar(PASTA)
