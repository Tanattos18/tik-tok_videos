"""Efeitos do amazonia-paises (sintetizados). Uso (a partir do vídeo): PYTHONPATH=../../../akylla/base python sons/efeitos.py"""
import json, re
from pathlib import Path
import numpy as np
from sons import Mix

W = json.loads((Path(__file__).parent.parent / "public" / "transcript.json").read_text(encoding="utf-8"))
D = np.ceil((W[-1]["end"] + 1.4) * 30) / 30
def tp(x, n=0):
    return [p["start"] for p in W if re.sub(r"[^\wÀ-ÿ]", "", p["text"].lower()) == x][n]
S = [0.2, 2.91, 5.83, 8.57, 11.57, 13.14, 15.82, 19.45, 21.17, 24.06, 26.54, 30.84, 33.16, 35.92, 39.28, 43.47, 46.12]
CORTES = [0, 1.55, S[1], 4.3, S[2], 7.1, S[3], 10.0, S[4], 12.4, S[5], 14.5, S[6], 17.7, S[7], 20.4, S[8], 22.7, S[9], 25.3, S[10], 28.5,
          S[11], 32.0, S[12], 34.5, S[13], 37.7, S[14], 41.3, S[15], 44.9, S[16], 47.7]
m = Mix(D, 11)
for c in CORTES[1:]:
    m.sopro(c - 0.1, 0.14, 0.3)
m.ruido(150, 900, [(0, 0.12), (D - 0.4, 0.12), (D, 0)])  # colchão de floresta
m.tom(110, [(0, 0.1), (D - 0.4, 0.1), (D, 0)])
m.tom(165, [(0, 0.05), (D - 0.4, 0.05), (D, 0)])
for c in S:
    m.sopro(c - 0.3, 0.2, 0.3)  # subida antes de cada frase: nenhum buraco
for s in np.arange(0.6, D - 1, 2.3):  # pássaros de vez em quando
    f = 2200 + 400 * (int(s * 10) % 4)
    for k in range(3):
        m.bate(float(s + k * 0.13), m.tiro(0.1, f, 30, 0.02, f * 1.3), 0.03)
# países caindo: pancada na pousada
pousos = [tp("portugal"), tp("reino"), tp("itália"), tp("alemanha"), tp("espanha"), tp("frança"), tp("união")]
for p in pousos:
    m.bate(p - 0.1 + 0.5, m.tiro(0.4, 110, 9, 0.15, 55), 0.3)
    m.bate(p - 0.1, m.tiro(0.5, 500, 5, 0.3, 120), 0.07)
# contadores
for a, b in [(S[8] + 0.1, 23.0), (S[10] + 0.1, 27.5), (28.7, 29.8), (S[14] + 0.1, 41.0)]:
    for s in np.arange(a, b, 0.06):
        m.bate(float(s), m.tiro(0.03, 1800 + 500 * (s - a) / (b - a), 90, 0.3), 0.03)
    m.bate(b + 0.02, m.tiro(0.6, 90, 6, 0.0, 200), 0.2)
    m.bate(b + 0.02, m.tiro(0.5, 784, 4, 0.0), 0.08)
# surpresa: sininho; fim: plim do comentário e fecho
for c in [10.0, S[6], 34.5]:
    m.bate(c, m.tiro(0.5, 880, 6, 0.0, 1320), 0.1)
m.bate(S[15] + 0.35, m.tiro(0.6, 1175, 4, 0.0), 0.12)
m.bate(D - 1.2, m.tiro(0.7, 1568, 4, 0.0), 0.1)
m.salvar(Path(__file__).parent.parent)
