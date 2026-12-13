"""Efeitos da v2 do piloto "Por que a janela do avião é redonda?": amostras CC0 da biblioteca (canais/sons/biblioteca, créditos em
creditos.json) + sons sintetizados. Uso (a partir desta pasta): PYTHONPATH=../../../akylla/base python sons/efeitos.py"""
import json
from pathlib import Path

import numpy as np
from sons import Mix

AQUI = Path(__file__).parent.parent
P = json.load(open(AQUI / "public" / "transcript.json", encoding="utf-8"))
D = round(P[-1]["end"] + 0.6, 2)
C = [0, 2.5, 4.6, 7.15, 8.94, 11.1, 13.2, 15.72, 17.6, 20.33, 22.68, 24.3, 26.3, 28.4, 31.21, 32.99, 34.4, 36.12, 38.81, 41.74, 44.4, 46.2, 47.59, 50.5, 52.4, 53.99]
BLOCO = {5, 8, 17, 22, 24}
m = Mix(D, 13)
# ronco leve de cabine de avião embaixo de tudo: nada de silêncio morto entre as frases
m.ruido(60, 900, [(0, 0.07), (D, 0.07)])

# chicote leve em cada corte, mais forte na troca de bloco
for k, c in enumerate(C[1:], 1):
    m.sopro(c - 0.12, 0.3 if k in BLOCO else 0.12, 0.35)
# jato passando (1952, 1954 e hoje)
for a, b in ((C[1], C[2]), (C[5], C[6]), (C[22], C[23])):
    m.fundo("turbina-71f6d617.mp3", [(0, 0), (a, 0), (a + 0.3, 0.35), (b - 0.3, 0.35), (b, 0), (D, 0)])
# chips de ano
for s in (C[1] + 0.15, C[5] + 0.15, C[22] + 0.15):
    m.bate(s, m.amostra("pop-7b1f829e.mp3"), 0.5)
# festa na pista
m.bate(C[2] + 0.1, m.amostra("aplausos-baf7990c.mp3", dur=2.4, fade=0.4), 0.45)
m.bate(C[2] + 0.4, m.amostra("eba-a2211d5d.mp3"), 0.35)
# o avião se parte (rasgo + estouro abafado), depois duas notas tristes
m.bate(C[6] + 0.25, m.amostra("rasgo-pano-7b73a3be.mp3", dur=1.2), 0.6)
m.bate(C[6] + 0.45, m.amostra("estouro-55f51151.mp3"), 0.4)
m.bate(C[8] + 0.2, m.tiro(0.6, 392, 3, 0.0, 370), 0.22)
m.bate(C[8] + 0.7, m.tiro(0.9, 330, 3, 0.0, 300), 0.22)
# tanque: splash quando o avião entra, bolhas embaixo d'água
m.bate(C[12] + 1.3, m.amostra("splash-bce7f4bc.mp3"), 0.7)
m.fundo("panela-bolhas-d815f669.mp3", [(0, 0), (C[12] + 1.3, 0), (C[12] + 1.6, 0.25), (C[14] + 1.5, 0.25), (C[15], 0), (D, 0)])
# bomba enchendo a cabine no ritmo do ponteiro (5 rad/s)
for s in np.arange(C[13] + 0.2, C[14] - 0.1, 2 * np.pi / 5):
    m.bate(float(s), m.amostra("bomba-ar-893e7f96.mp3", dur=0.6), 0.35)
# o metal rasga
m.bate(C[14] + 0.15, m.amostra("rasgo-pano-7b73a3be.mp3", dur=1.2), 0.75)
# mar e guindaste
m.fundo("ondas-42a94c71.mp3", [(0, 0), (C[10], 0), (C[10] + 0.3, 0.3), (C[11] - 0.2, 0.3), (C[11], 0), (D, 0)])
m.bate(C[10] + 0.2, m.amostra("gaivotas-cdb7c546.mp3", dur=1.4, fade=0.3), 0.3)
# jornal girando e o avião sendo remontado (batidas de metal)
m.bate(C[7] + 0.55, m.amostra("pop-7b1f829e.mp3"), 0.45)
for i in range(11):
    m.bate(C[11] + i * 0.12 + 0.3, m.tiro(0.12, 900 + i * 35, 30, 0.5), 0.18)
# passos do Hall entrando no hangar
m.bate(C[8], m.amostra("passos-assoalho-e6c7c7f3.mp3", dur=1.0, fade=0.2), 0.35)
# a rachadura crescendo na lupa (estalinhos)
for s in np.arange(C[16] + 0.4, C[16] + 1.9, 0.25):
    m.bate(float(s), m.tiro(0.05, 2400, 80, 0.7), 0.18)
# balão enchendo (tom subindo)
m.tom(np.interp(m.tt, [C[17], C[17] + 1.6], [180, 320]), [(0, 0), (C[17], 0), (C[17] + 0.3, 0.06), (C[17] + 1.6, 0.06), (C[17] + 2.0, 0), (D, 0)])
# curva = plim (bom); canto = dois bipes de alerta
m.bate(C[18] + 0.3, m.tiro(0.8, 1568, 4, 0.0), 0.22)
m.bate(C[18] + 0.38, m.tiro(0.8, 2093, 4, 0.0), 0.16)
for s in (C[19] + 0.3, C[19] + 0.6):
    m.bate(s, m.tiro(0.18, 880, 10, 0.0), 0.2)
# clipe: rangido a cada dobra, depois o estalo
for s in np.arange(C[20] + 0.1, C[21], np.pi / 7):
    m.bate(float(s), m.amostra("porta-rangendo-668b58ba.mp3", dur=0.35), 0.18)
m.bate(C[21] + 0.08, m.amostra("chave-clique-88d6dd16.mp3"), 0.7)
m.bate(C[21] + 0.08, m.tiro(0.25, 3000, 25, 0.6), 0.35)
# janelas de hoje e a porta
m.bate(C[23] + 0.2, m.amostra("pop-7b1f829e.mp3"), 0.35)
m.bate(C[23] + 0.3, m.tiro(0.8, 1319, 4, 0.0), 0.2)
# a briga pela janela
m.fundo("correndo-40db5408.mp3", [(0, 0), (C[25], 0), (C[25] + 0.2, 0.25), (D - 0.6, 0.25), (D, 0)])
m.bate(C[25] + 0.6, m.amostra("eba-a2211d5d.mp3"), 0.3)
m.salvar(AQUI)
