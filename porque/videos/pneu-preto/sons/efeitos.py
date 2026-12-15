"""Efeitos do "Por que o pneu é preto?": amostras CC0 da biblioteca (canais/sons/biblioteca, créditos em creditos.json)
+ sons sintetizados. Uso (a partir da pasta do vídeo): PYTHONPATH=../../../akylla/base python sons/efeitos.py"""
import json
from pathlib import Path

import numpy as np
from sons import Mix

AQUI = Path(__file__).parent.parent
P = json.load(open(AQUI / "public" / "transcript.json", encoding="utf-8"))
D = round(P[-1]["end"] + 0.6, 2)
C = [0, 1.8, 3.3, 4.9, 6.4, 8.0, 9.5, 10.9, 13.6, 15.4, 17.7, 19.6, 21.0, 22.7, 24.8, 27.0, 29.0, 31.8, 33.6, 35.6, 37.2, 38.9, 41.45, 43.4,
     45.7, 47.8, 50.1, 52.0, 54.1, 56.1, 58.0, 60.2, 62.0, 63.9, 65.6, 67.3, 69.3, 71.6, 73.5]
BLOCO = {1, 10, 17, 22, 28, 33}
m = Mix(D, 17)
m.ruido(70, 700, [(0, 0.06), (D, 0.06)])
m.fundo("motor-lenta-56f2dff2.mp3", [(0, 0.12), (D, 0.12)])
for k, c in enumerate(C[1:], 1):
    m.sopro(c - 0.12, 0.3 if k in BLOCO else 0.12, 0.35)
# carro andando de lado / estrada
for a, b in ((1, 2), (9, 10), (27, 28), (31, 32), (36, 37)):
    m.fundo("carro-acelera-dda3987f.mp3", [(0, 0), (C[a], 0), (C[a] + 0.2, 0.3), (C[b] - 0.3, 0.3), (C[b], 0), (D, 0)])
# chips na tela
for k in (1, 2, 3, 4, 8, 9, 10, 12, 13, 14, 15, 16, 19, 20, 22, 23, 25, 26, 30, 31, 32, 34, 35):
    m.bate(C[k] + 0.2, m.amostra("pop-7b1f829e.mp3"), 0.4)
# pneu gastando e careca
m.bate(C[5] + 0.2, m.amostra("pneu-chiando-de4f3e1c.mp3", dur=2.0, fade=0.4), 0.4)
m.bate(C[6] + 0.3, m.amostra("estouro-55f51151.mp3", dur=0.8, fade=0.2), 0.3)
m.bate(C[8] + 0.2, m.amostra("pneu-chiando-de4f3e1c.mp3", dur=1.6, fade=0.4), 0.3)
# Binney andando e fornalha
for s in np.arange(C[10] + 0.2, C[10] + 1.8, 0.4):
    m.bate(float(s), m.amostra("passos-assoalho-e6c7c7f3.mp3", dur=0.3, fade=0.1), 0.25)
m.fundo("fogao-gas-65d76f16.mp3", [(0, 0), (C[13], 0), (C[13] + 0.3, 0.35), (C[14] - 0.2, 0.35), (C[14], 0), (D, 0)])
m.bate(C[14] + 0.2, m.amostra("cascalho-9de64e12.mp3", dur=1.5, fade=0.4), 0.3)
# tinta e giz
m.bate(C[15] + 0.4, m.amostra("splash-bce7f4bc.mp3", dur=0.6, fade=0.2), 0.25)
for i in range(7):
    m.bate(C[16] + 0.1 + 0.12 * i, m.tiro(0.12, 700 + 120 * i, 20, 0.2), 0.14)
# misturador e a mudança de cor
for a in (4, 18, 19):
    m.fundo("turbo-lenta-6c0ddbc4.mp3", [(0, 0), (C[a], 0), (C[a] + 0.3, 0.18), (C[a + 1] - 0.2, 0.18), (C[a + 1], 0), (D, 0)])
m.bate(C[20] + 0.3, m.tiro(0.6, 523, 5, 0.0), 0.25)
m.bate(C[20] + 0.7, m.tiro(0.6, 784, 5, 0.0), 0.25)
# durabilidade: barra cresce
m.bate(C[21] + 0.4, m.amostra("eba-a2211d5d.mp3", dur=1.2, fade=0.3), 0.3)
m.bate(C[21] + 1.9, m.amostra("notificacao-8688d011.mp3"), 0.35)
# sacos e toneladas
m.bate(C[23] + 0.2, m.amostra("blocos-caindo-da7667f9.mp3", dur=1.2, fade=0.3), 0.3)
# discussão e dúvida
m.bate(C[24] + 0.2, m.amostra("boing-52bfa506.mp3"), 0.3)
m.bate(C[25] + 0.3, m.tiro(0.8, 392, 3, 0.0), 0.2)
# calendário passando
for s in np.arange(C[26] + 0.3, C[26] + 1.9, 0.32):
    m.bate(float(s), m.tiro(0.04, 1800, 90, 0.8), 0.18)
m.bate(C[26] + 2.0, m.amostra("notificacao-8688d011.mp3"), 0.3)
# força e faixa branca
m.bate(C[30] + 0.3, m.tiro(0.5, 262, 6, 0.0, 200), 0.25)
# receita e fecho
m.bate(C[33] + 0.3, m.amostra("pop-7b1f829e.mp3"), 0.4)
m.bate(C[35] + 0.3, m.tiro(0.5, 1568, 6, 0.0), 0.2)
m.bate(C[37] + 0.9, m.amostra("chave-clique-88d6dd16.mp3"), 0.6)
m.bate(C[37] + 0.2, m.amostra("eba-a2211d5d.mp3", dur=1.0), 0.2)
m.salvar(AQUI)
