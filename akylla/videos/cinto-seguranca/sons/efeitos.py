"""Efeitos do cinto-seguranca (sintetizados; nada de terceiros). Uso: PYTHONPATH=../../base python sons/efeitos.py"""
import json
from pathlib import Path

import numpy as np
from sons import Mix

AQUI = Path(__file__).parent.parent
P = json.loads((AQUI / "public" / "transcript.json").read_text(encoding="utf-8"))
D = float(np.ceil((P[-1]["end"] + 1.4) * 30) / 30)
C = [0, 3.65, 10.59, 13.78, 18.08, 21.69, 26.61, 31.27, 33.27, 36.14, 39.07, 42.2, 45.37, 49.7]
NPLANOS = [2, 3, 2, 2, 2, 2, 3, 1, 2, 2, 2, 2, 2, 2]  # igual ao camera.ts (MINIMO 1,4 s)

m = Mix(D, 31)
cortes = []
for k, n in enumerate(NPLANOS):
    fim = C[k + 1] if k + 1 < len(C) else D
    n = max(1, min(n, int((fim - C[k]) // 1.4)))
    d = (fim - C[k]) / n
    cortes += [C[k] + i * d for i in range(n)]
for i, c in enumerate(cortes):
    if c > 0.1:
        m.sopro(c - 0.12, 0.15, 0.3)
    prox = cortes[i + 1] if i + 1 < len(cortes) else D
    m.bate(c + (prox - c) / 2, m.tiro(0.05, 900, 60, 0.5), 0.12)  # tique leve no meio do plano (nunca silêncio)
# cama contínua: ar leve + zumbido grave de motor
m.ruido(60, 700, [(0, 0.03), (D, 0.03)])
m.tom(95, [(0, 0.012), (D, 0.012)])
# cena 0: clique do fecho do cinto
m.bate(C[0] + 0.5, m.tiro(0.05, 1800, 90, 0.5), 0.45); m.bate(C[0] + 0.56, m.tiro(0.08, 1200, 70, 0.4), 0.3)
# cena 1: motor ao longe e passos
for s in np.arange(C[1] + 0.3, C[2] - 0.3, 0.5):
    m.bate(float(s), m.tiro(0.05, 260, 40, 0.8), 0.1)
# cena 2: "tum" seco do cinto antigo
m.bate(C[2] + 0.4, m.tiro(0.2, 140, 14, 0.5, 80), 0.35)
# cena 3: batida (impacto grave + chiado) a 1,1 s
m.bate(C[3] + 1.1, m.tiro(0.4, 90, 8, 0.7, 50), 0.9); m.bate(C[3] + 1.12, m.tiro(0.25, 1200, 25, 0.9), 0.4)
m.ruido(800, 5000, [(0, 0), (C[3] + 1.08, 0), (C[3] + 1.15, 0.12), (C[3] + 1.9, 0), (D, 0)])
# cena 4: clique e plim ao fechar a faixa em V
m.bate(C[4] + 0.55, m.tiro(0.05, 1800, 90, 0.5), 0.5); m.bate(C[4] + 0.6, m.tiro(0.7, 1568, 5, 0.0), 0.22)
# cena 5: carimbo da patente grátis
m.bate(C[5] + 0.4, m.tiro(0.1, 180, 40, 0.7, 120), 0.7); m.bate(C[5] + 2.4, m.tiro(0.5, 1976, 5, 0.0), 0.2)
# cena 6: aplauso suave da multidão
m.ruido(2500, 6500, [(0, 0), (C[6] + 0.2, 0), (C[6] + 0.8, 0.07), (C[7] - 0.3, 0.07), (C[7], 0), (D, 0)])
m.bate(C[6] + 0.4, m.tiro(0.6, 2093, 4, 0.0), 0.2)
# cena 7: tampa saindo (whoosh)
m.sopro(C[7] + 0.4, 0.5, 0.5)
# cena 8: carretel girando (catraca leve)
for s in np.arange(C[8] + 0.2, C[9] - 0.2, 0.17):
    m.bate(float(s), m.tiro(0.03, 2200, 120, 0.3), 0.09)
# cena 9: fita saindo devagar (catraca mais lenta)
for s in np.arange(C[9] + 0.2, C[10] - 0.2, 0.25):
    m.bate(float(s), m.tiro(0.03, 2000, 120, 0.3), 0.08)
# cena 10: freada (chiado de pneu) e esfera rolando
m.ruido(1500, 6000, [(0, 0), (C[10] + 0.9, 0), (C[10] + 1.1, 0.1), (C[10] + 2.0, 0.1), (C[10] + 2.2, 0), (D, 0)])
m.tom(np.interp(m.tt, [C[10] + 1.0, C[10] + 1.7], [300, 180]), [(0, 0), (C[10] + 1.0, 0), (C[10] + 1.1, 0.05), (C[10] + 1.7, 0.05), (C[10] + 1.8, 0), (D, 0)])
# cena 11: catraca frenando e TRAVA (clac seco)
for s in np.arange(C[11] + 0.1, C[11] + 0.55, 0.11):
    m.bate(float(s), m.tiro(0.03, 2200, 120, 0.3), 0.1)
m.bate(C[11] + 0.58, m.tiro(0.12, 700, 40, 0.8, 300), 0.8); m.bate(C[11] + 0.6, m.tiro(0.4, 2637, 8, 0.0), 0.25)
# cena 12: segura (tum) e alívio
m.bate(C[12] + 0.5, m.tiro(0.2, 120, 14, 0.5, 70), 0.45); m.bate(C[12] + 2.0, m.tiro(0.6, 1568, 5, 0.0), 0.2)
# final: plim do pedido de comentário
m.bate(C[13] + 0.1, m.tiro(0.5, 1568, 6, 0.0), 0.25)
m.salvar(AQUI)
