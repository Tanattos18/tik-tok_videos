"""Sons do vídeo pneu-caminhao-mineracao: whooshes nos movimentos de câmera, pop ao surgir pessoa/carro/carros da fila,
impacto grave na revelação do caminhão e motor diesel em marcha lenta (CC0 real, Openverse/Freesound, TRP, crédito em
canais/sons/biblioteca/creditos.json: motor-lenta-56f2dff2.mp3). Música: sons/musica.py.
Uso (a partir de canais/tamanho): PYTHONPATH=../akylla/base ../../programas/voz/.venv/Scripts/python videos/pneu-caminhao-mineracao/sons/sintetizar.py"""
from pathlib import Path

import numpy as np

from sons import Mix

PASTA = Path(__file__).parent.parent
m = Mix(50.4, semente=11)


def baque(t, g=0.4, f=90):
    m.bate(t, m.tiro(0.35, f, 12, 0.25), g)


def tique(t, g=0.1):
    m.bate(t, m.tiro(0.05, 1800, 70, 0.1), g)


for t, g, d in [(0.1, 0.1, 1.0), (5.4, 0.2, 0.8), (9.3, 0.16, 0.8), (12.4, 0.2, 0.9), (22.4, 0.2, 0.9), (30.8, 0.22, 1.2), (34.5, 0.18, 1.4), (37.4, 0.22, 1.2), (45.3, 0.18, 1.0)]:
    m.sopro(t, g, d)

# surgem: pessoa, carro, carro empilhado, fila de 5 carros
for t, g in [(5.65, 0.3), (9.0, 0.45), (17.8, 0.45)] + [(x, 0.4) for x in (40.5, 40.95, 41.35, 41.75, 42.15)]:
    baque(t, g)
    tique(t + 0.02, 0.08)

# o pneu: impacto grave ao dizer "pneu" (13,6) e tiques do número
baque(13.6, 0.7, 60)
m.bate(13.6, m.tiro(1.6, 48, 2.2, 0.15), 0.5)
for t0 in (14.5, 17.1, 22.7, 38.0):
    for k in range(8):
        tique(t0 + 0.08 * k, 0.07)

# revelação do caminhão: impacto grave + brilho
m.bate(36.7, m.tiro(2.2, 44, 1.9, 0.22), 0.95)
m.sopro(36.4, 0.25, 0.7)
tom_brilho = np.sin(2 * np.pi * 740 * np.arange(int(1.8 * m.sr)) / m.sr) * np.exp(-np.arange(int(1.8 * m.sr)) / m.sr * 2.6)
m.bate(36.9, tom_brilho, 0.05)
# motor diesel em marcha lenta, sobe com a revelação (CC0)
m.fundo("motor-lenta-56f2dff2.mp3", [(0, 0), (31.0, 0), (33.5, 0.22), (44.0, 0.28), (48.0, 0.12), (50.4, 0)], ini=3.0)
m.salvar(PASTA)
print("ok sons")
