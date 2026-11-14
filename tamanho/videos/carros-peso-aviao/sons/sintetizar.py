"""Sons do vídeo carros-peso-aviao: whooshes nos movimentos de câmera, baque de cada carro, chuva de blocos (CC0 real,
Openverse, crédito em canais/sons/biblioteca/creditos.json: blocos-caindo-da7667f9.mp3), rangido da viga, impacto grave
ao equilibrar e na revelação. Música: sons/musica.py.
Uso (a partir de canais/tamanho): PYTHONPATH=../akylla/base ../../programas/voz/.venv/Scripts/python videos/carros-peso-aviao/sons/sintetizar.py"""
from pathlib import Path

import numpy as np

from sons import Mix

PASTA = Path(__file__).parent.parent
DUR = 58.6
m = Mix(DUR, semente=7)

# tempos de n carros no prato (mesma tabela do Root.tsx)
CONT = [(26.4, 1), (27.5, 2), (28.1, 3), (29.0, 4), (30.3, 10), (31.9, 40), (33.3, 100), (34.8, 150), (35.5, 200), (37.0, 250), (38.9, 300), (40.0, 350), (41.5, 400), (44.3, 497)]


def t_de(n):
    for (t0, n0), (t1, n1) in zip(CONT, CONT[1:]):
        if n <= n1:
            return t0 + (t1 - t0) * (n - n0) / (n1 - n0)
    return CONT[-1][0]


def baque(t, g=0.5, f=95):
    m.bate(t, m.tiro(0.35, f, 12, 0.25), g)
    m.bate(t, m.faixa(300, 2500, int(0.08 * m.sr)) * np.exp(-np.arange(int(0.08 * m.sr)) / m.sr * 60), g * 0.5)


def tique(t, g=0.12):
    m.bate(t, m.tiro(0.05, 1800, 70, 0.1), g)


# whooshes nos movimentos de câmera
for t, g, d in [(0.1, 0.1, 1.0), (4.2, 0.18, 0.9), (5.7, 0.2, 0.9), (7.4, 0.18, 0.9), (8.9, 0.2, 0.9), (16.6, 0.18, 0.9), (18.0, 0.22, 1.0), (26.2, 0.2, 0.9), (46.3, 0.22, 1.2), (55.6, 0.18, 1.0)]:
    m.sopro(t, g, d)

# carros: baques individuais no começo, depois chuva de blocos + tiques a cada 10 carros
for n, g in [(2, 0.5), (3, 0.5), (4, 0.5)]:
    baque(t_de(n), g)
for n in range(10, 497, 10):
    tique(t_de(n), 0.1)
for n in (10, 50, 100, 150, 200, 250, 300, 350, 400, 450, 497):
    baque(t_de(n), 0.28, 80 - n * 0.02)
m.fundo("blocos-caindo-da7667f9.mp3", [(0, 0), (29.6, 0), (31.0, 0.35), (36.0, 0.5), (41.0, 0.55), (44.3, 0.4), (45.4, 0)], ini=0.0)

# viga estremecendo e assentando
m.ruido(60, 500, [(0, 0), (36.4, 0), (36.8, 0.18), (38.3, 0.12), (38.9, 0)])
m.tom(48, [(0, 0), (36.4, 0), (37.0, 0.12), (38.8, 0.05), (39.2, 0)])
m.ruido(300, 3000, [(0, 0), (44.2, 0), (44.5, 0.14), (46.5, 0.05), (47.2, 0)])
m.bate(44.4, m.tiro(1.8, 52, 2.6, 0.18), 0.85)
m.tom(np.interp(m.tt, [44.3, 47.5], [110, 90]), [(0, 0), (44.4, 0), (44.7, 0.07), (47.0, 0.02), (47.6, 0)])

# revelação: impacto grave + brilho
m.bate(47.1, m.tiro(2.2, 46, 1.9, 0.22), 0.95)
m.sopro(46.9, 0.25, 0.7)
tom_brilho = np.sin(2 * np.pi * 880 * np.arange(int(1.8 * m.sr)) / m.sr) * np.exp(-np.arange(int(1.8 * m.sr)) / m.sr * 2.6)
m.bate(47.3, tom_brilho, 0.05)
m.salvar(PASTA)
