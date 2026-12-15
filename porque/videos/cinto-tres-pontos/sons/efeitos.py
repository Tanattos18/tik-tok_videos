"""Efeitos do "Por que o cinto do carro tem três pontos?": amostras CC0 da biblioteca (canais/sons/biblioteca, créditos em creditos.json)
+ sons sintetizados. Uso (a partir da pasta do vídeo): PYTHONPATH=../../../akylla/base python sons/efeitos.py"""
import json
from pathlib import Path

import numpy as np
from sons import Mix

AQUI = Path(__file__).parent.parent
P = json.load(open(AQUI / "public" / "transcript.json", encoding="utf-8"))
D = round(P[-1]["end"] + 0.6, 2)
C = [0, 2.5, 4.8, 6.2, 7.6, 9.7, 11.9, 13.7, 15.4, 17.9, 19.9, 21.4, 22.8, 24.4, 26.2, 28.0, 29.8, 31.4, 33.1, 34.8, 36.6, 38.0, 39.5, 41.3,
     43.0, 45.1, 46.8, 48.5, 50.3, 52.2, 54.4, 56.5, 58.4, 60.5, 62.2, 64.0, 67.4, 69.5, 71.6, 73.5, 75.5]
BLOCO = {1, 9, 12, 18, 25, 29, 35}
m = Mix(D, 17)
# ronco baixo de motor/estrada embaixo de tudo: nada de silêncio morto
m.ruido(70, 700, [(0, 0.06), (D, 0.06)])
m.fundo("motor-lenta-56f2dff2.mp3", [(0, 0.18), (C[1] - 0.2, 0.18), (C[1], 0), (C[39], 0), (C[39] + 0.3, 0.18), (D, 0.18)])
# chicote em cada corte, mais forte na troca de bloco
for k, c in enumerate(C[1:], 1):
    m.sopro(c - 0.12, 0.3 if k in BLOCO else 0.12, 0.35)
# chips de ano / palavras na tela
for k in (1, 4, 5, 7, 24, 25, 27, 32, 37):
    m.bate(C[k] + 0.2, m.amostra("pop-7b1f829e.mp3"), 0.45)
# escritório / oficina
m.fundo("escritorio-79e0c185.mp3", [(0, 0), (C[2], 0), (C[2] + 0.4, 0.12), (C[4] - 0.2, 0.12), (C[4], 0), (D, 0)])
m.bate(C[3] + 0.2, m.amostra("passos-assoalho-e6c7c7f3.mp3", dur=1.0, fade=0.2), 0.3)
# avião e assento ejetável
m.fundo("turbina-71f6d617.mp3", [(0, 0), (C[4], 0), (C[4] + 0.3, 0.3), (C[6] - 0.3, 0.3), (C[6], 0), (D, 0)])
m.bate(C[5] + 0.4, m.tiro(0.9, 300, 3, 0.8), 0.3)
m.bate(C[5] + 0.4, m.amostra("explosao-bd7a9db4.mp3", dur=1.0, fade=0.3), 0.3)
# carro andando de lado
for a, b in ((C[6], C[7]), (C[26], C[27]), (C[34], C[35])):
    m.fundo("carro-acelera-dda3987f.mp3", [(0, 0), (a, 0), (a + 0.2, 0.35), (b - 0.3, 0.35), (b, 0), (D, 0)])
m.fundo("vento-janela-90fa6e34.mp3", [(0, 0), (C[37], 0), (C[37] + 0.3, 0.3), (C[38], 0.3), (C[38] + 0.3, 0), (D, 0)])
# diagrama de 2 pontos: aperta, e a batida
m.bate(C[8] + 0.3, m.amostra("boing-52bfa506.mp3"), 0.3)
m.bate(C[9] + 0.1, m.amostra("pneu-chiando-de4f3e1c.mp3", dur=1.2, fade=0.3), 0.4)
m.bate(C[9] + 1.55, m.amostra("batida-carro-6fe536b2.mp3"), 0.85)
m.bate(C[9] + 1.55, m.tiro(0.4, 90, 12, 0.6), 0.5)
m.bate(C[10] + 1.5, m.amostra("batida-carro-6fe536b2.mp3", dur=0.8), 0.5)
m.bate(C[11] + 0.1, m.tiro(0.8, 220, 3, 0.0, 180), 0.25)
# cinto em 1 segundo: tique-taque e clique
for s in np.arange(C[13] + 0.2, C[13] + 1.4, 0.2):
    m.bate(float(s), m.tiro(0.04, 1800, 90, 0.8), 0.2)
m.bate(C[13] + 1.55, m.amostra("chave-clique-88d6dd16.mp3"), 0.8)
# desenhando e refazendo: lápis e papéis
for s in np.arange(C[16] + 0.2, C[17], 0.12):
    m.bate(float(s), m.tiro(0.05, 3500, 120, 0.9), 0.08)
for s in np.arange(C[17] + 0.2, C[18] - 0.2, 0.55):
    m.bate(float(s), m.amostra("rasgo-pano-7b73a3be.mp3", dur=0.3), 0.22)
# pontos numerados, forças e ossos
for k in (20, 21):
    for j in range(1 if k == 21 else 2):
        m.bate(C[k] + 0.15 * (j + 1) + 0.1, m.tiro(0.5, 1568 + 300 * j, 6, 0.0), 0.2)
m.bate(C[22] + 1.0, m.tiro(0.8, 392, 3, 0.0), 0.2)
m.bate(C[23] + 0.3, m.tiro(0.8, 784, 3, 0.0), 0.18)
m.bate(C[24] + 0.2, m.amostra("notificacao-8688d011.mp3"), 0.35)
# decisão estranha e patente grátis
m.bate(C[29] + 0.2, m.tiro(0.5, 262, 6, 0.0, 200), 0.25)
m.bate(C[32] + 0.3, m.amostra("pop-7b1f829e.mp3"), 0.4)
m.bate(C[33] + 0.55, m.amostra("batida-carro-6fe536b2.mp3", dur=0.3), 0.3)
m.bate(C[33] + 0.55, m.tiro(0.3, 140, 15, 0.5), 0.5)
# vidas: aplausos
m.bate(C[35] + 0.2, m.amostra("aplausos-baf7990c.mp3", dur=3.2, fade=0.6), 0.5)
m.bate(C[35] + 0.4, m.amostra("eba-a2211d5d.mp3"), 0.3)
# final: cliques do cinto
m.bate(C[38] + 0.2, m.amostra("chave-clique-88d6dd16.mp3"), 0.6)
m.bate(C[39] + 0.9, m.amostra("chave-clique-88d6dd16.mp3"), 0.7)
m.bate(C[39] + 0.2, m.amostra("eba-a2211d5d.mp3", dur=1.0), 0.2)
m.salvar(AQUI)
