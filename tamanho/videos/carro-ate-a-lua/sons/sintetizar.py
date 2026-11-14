"""Sons do vídeo carro-ate-a-lua (todos sintetizados, sem crédito externo): whooshes nos movimentos de câmera, ronco suave do
motor enquanto o carro anda, 'ding' ao passar cada marco de dias, subida no anel da volta na Terra, tique a cada volta
da revelação e impactos graves na chegada e na revelação. Música: sons/musica.py.
Uso (a partir de canais/tamanho): PYTHONPATH=../akylla/base ../../programas/voz/.venv/Scripts/python videos/carro-ate-a-lua/sons/sintetizar.py"""
from pathlib import Path

import numpy as np

from sons import Mix

PASTA = Path(__file__).parent.parent
DUR = 48.6
m = Mix(DUR, semente=9)

for t, g, d in [(3.5, 0.2, 1.2), (9.9, 0.18, 1.0), (14.5, 0.16, 1.2), (16.8, 0.16, 1.0), (20.5, 0.2, 1.0), (29.9, 0.18, 1.4), (34.3, 0.2, 1.6), (36.2, 0.2, 1.2)]:
    m.sopro(t, g, d)

# motor: tom grave que sobe de leve enquanto o carro anda (11 s a 33,6 s)
m.tom(np.interp(m.tt, [10.4, 14, 33.6], [62, 70, 74]), [(0, 0), (10.4, 0), (11.2, 0.05), (33.0, 0.05), (33.8, 0)])
m.ruido(80, 600, [(0, 0), (10.4, 0), (11.2, 0.03), (33.0, 0.03), (33.8, 0)])

# subida do anel em volta da Terra
m.tom(np.interp(m.tt, [17.5, 19.9], [260, 620]), [(0, 0), (17.5, 0), (17.9, 0.06), (19.6, 0.06), (20.1, 0)])


def ding(t, f=880, g=0.07):
    n = int(1.2 * m.sr)
    x = np.arange(n) / m.sr
    m.bate(t, (np.sin(2 * np.pi * f * x) + 0.4 * np.sin(2 * np.pi * f * 2.01 * x)) * np.exp(-x * 3.5), g)


for t, f in [(21.2, 660), (24.3, 740), (26.9, 830), (30.0, 880)]:
    ding(t, f)

# chegada na Lua e revelação das voltas
m.bate(33.7, m.tiro(1.8, 52, 2.4, 0.2), 0.9)
m.sopro(33.5, 0.25, 0.8)
for i in range(10):
    t = 37.9 + i * 0.27
    m.bate(t, m.tiro(0.05, 1500 + i * 60, 70, 0.1), 0.12)
    ding(t, 520 + i * 40, 0.04)
m.bate(40.6, m.tiro(2.2, 46, 1.9, 0.22), 0.95)
m.sopro(40.4, 0.22, 0.7)
m.salvar(PASTA)
