"""Efeitos do lampada-led (sintetizados; nada de terceiros). Uso: PYTHONPATH=../../base python sons/efeitos.py"""
import json
from pathlib import Path

import numpy as np
from sons import Mix

AQUI = Path(__file__).parent.parent
P = json.loads((AQUI / "public" / "transcript.json").read_text(encoding="utf-8"))
D = float(np.ceil((P[-1]["end"] + 1.4) * 30) / 30)
CENAS = [0, 4.53, 9.79, 13.78, 16.48, 19.51, 23.7, 27.18, 32.73, 34.82, 38.51, 43.19, 47.85, 52.34, 56.05, 58.47]
NPLANOS = [2, 3, 2, 1, 2, 2, 2, 3, 1, 2, 3, 3, 3, 2, 1, 2]
C = CENAS

m = Mix(D, 23)
cortes = []
for k, n in enumerate(NPLANOS):
    fim = C[k + 1] if k + 1 < len(C) else D
    d = (fim - C[k]) / n
    cortes += [C[k] + i * d for i in range(n)]
for i, c in enumerate(cortes):
    if c > 0.1:
        m.sopro(c - 0.12, 0.15, 0.3)
    prox = cortes[i + 1] if i + 1 < len(cortes) else D
    m.bate(c + (prox - c) / 2, m.tiro(0.05, 900, 60, 0.5), 0.12)  # tique leve no meio do plano (nunca silêncio)
# cama de som contínua: ar de laboratório + zumbido de lâmpada
m.ruido(60, 700, [(0, 0.03), (D, 0.03)])
m.tom(120, [(0, 0.012), (D, 0.012)])
# cena 0/15: moedinha caindo (o bônus de miséria)
for s in (C[0] + 2.8, C[15] + 0.4):
    m.bate(s, m.tiro(0.4, 2400, 8, 0.0), 0.2); m.bate(s + 0.12, m.tiro(0.4, 3100, 8, 0.0), 0.14)
# cena 1: passos leves e pássaros curtos
for s in np.arange(C[1] + 0.3, C[2] - 0.3, 0.5):
    m.bate(float(s), m.tiro(0.05, 260, 40, 0.8), 0.1)
# cena 2: LED vermelho e verde acendendo (plim), azul não acende (tom grave baixando)
m.bate(C[2] + 0.4, m.tiro(0.5, 1568, 6, 0.0), 0.28); m.bate(C[2] + 0.9, m.tiro(0.5, 1976, 6, 0.0), 0.28)
m.bate(C[2] + 2.6, m.tiro(0.8, 330, 3, 0.0, 200), 0.25)
# cena 3: o azul entra e fecha o branco
m.bate(C[3] + 1.0, m.tiro(0.9, 1175, 4, 0.0), 0.25); m.bate(C[3] + 1.1, m.tiro(0.9, 1568, 4, 0.0), 0.2); m.bate(C[3] + 1.2, m.tiro(1.0, 2349, 4, 0.0), 0.18)
# cena 4: bronca (grave seco) e "tum" de teimosia
m.bate(C[4] + 0.3, m.tiro(0.3, 150, 12, 0.6, 90), 0.5); m.bate(C[4] + 1.8, m.tiro(0.25, 110, 14, 0.5, 70), 0.45)
# cena 5: 1993, o azul acende (faísca crescente + plim)
a = C[5] + 0.7
m.tom(np.interp(m.tt, [a - 0.5, a], [200, 1400]), [(0, 0), (a - 0.5, 0), (a - 0.4, 0.06), (a, 0.06), (a + 0.05, 0), (D, 0)])
m.bate(a, m.tiro(1.0, 2093, 4, 0.0), 0.3); m.bate(a + 0.05, m.tiro(1.2, 3136, 3, 0.0), 0.2)
# cena 6: moedas empilhando e o plink de uma só
for i, s in enumerate(np.arange(C[6] + 0.1, C[6] + 1.7, 0.1)):
    m.bate(float(s), m.tiro(0.12, 2600 + 120 * (i % 5), 22, 0.1), 0.14)
m.bate(C[6] + 2.4, m.tiro(0.3, 2200, 14, 0.0), 0.16)
# cena 7: martelo do juiz, aplauso suave e brilho da medalha
m.bate(C[7] + 0.95, m.tiro(0.1, 180, 40, 0.7, 120), 0.8); m.bate(C[7] + 1.0, m.tiro(0.2, 900, 30, 0.8), 0.4)
m.bate(C[7] + 4.0, m.tiro(0.5, 2637, 5, 0.1), 0.2); m.bate(C[7] + 4.1, m.tiro(0.6, 3520, 5, 0.1), 0.16)
m.ruido(2500, 6500, [(0, 0), (C[7] + 3.6, 0), (C[7] + 4.0, 0.06), (C[8] - 0.2, 0.06), (C[8], 0), (D, 0)])
# cena 8: clique do interruptor e a LED acende
m.bate(C[8] + 0.25, m.tiro(0.05, 1800, 90, 0.5), 0.5); m.bate(C[8] + 0.3, m.tiro(0.7, 1760, 5, 0.0), 0.22)
# cena 9: corrente zumbindo
m.tom(np.interp(m.tt, [C[9], C[10]], [180, 260]), [(0, 0), (C[9], 0), (C[9] + 0.3, 0.05), (C[10] - 0.2, 0.05), (C[10], 0), (D, 0)])
# cena 10: cada elétron que cai faz um plim (período 2,2 s, 7 elétrons)
for i in range(7):
    for c in range(30):
        t = 1.43 - 0.37 * i + 2.2 * c
        if C[10] <= t < C[11] - 0.1:
            m.bate(float(t), m.tiro(0.4, 1800 + 140 * i, 7, 0.0), 0.1)
# cena 11: camada amarela desce (whoosh) e vira branca (acorde)
m.sopro(C[11] + 2.3, 0.2, 0.8)
m.bate(C[11] + 3.1, m.tiro(1.0, 1568, 4, 0.0), 0.22); m.bate(C[11] + 3.15, m.tiro(1.0, 1976, 4, 0.0), 0.18)
# cena 12: fio esquentando (chiado crescente)
m.ruido(2500, 9000, [(0, 0), (C[12] + 0.3, 0), (C[12] + 1.4, 0.06), (C[13] - 0.2, 0.06), (C[13], 0), (D, 0)])
m.tom(np.interp(m.tt, [C[12] + 0.3, C[12] + 1.4], [120, 330]), [(0, 0), (C[12] + 0.3, 0), (C[12] + 0.5, 0.05), (C[13] - 0.2, 0.05), (C[13], 0), (D, 0)])
# cena 13: duas luzes acendem juntas
m.bate(C[13] + 0.2, m.tiro(0.5, 1760, 6, 0.0), 0.25); m.bate(C[13] + 0.3, m.tiro(0.5, 1319, 6, 0.0), 0.2)
# cena 14: barras crescendo e carimbo final
for s in np.arange(C[14] + 0.1, C[14] + 0.8, 0.07):
    m.bate(float(s), m.tiro(0.05, 600 + 900 * (s - C[14]), 70, 0.2), 0.1)
m.bate(C[14] + 1.1, m.tiro(0.35, 120, 12, 0.5, 70), 0.6)
# final: plim do pedido de comentário
m.bate(C[15] + 0.1, m.tiro(0.5, 1568, 6, 0.0), 0.25)
m.salvar(AQUI)
