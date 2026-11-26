"""Efeitos do bateria-carro (sintetizados; nada de terceiros). Uso: PYTHONPATH=../../base python sons/efeitos.py"""
import json
from pathlib import Path

import numpy as np
from sons import Mix

AQUI = Path(__file__).parent.parent
P = json.loads((AQUI / "public" / "transcript.json").read_text(encoding="utf-8"))
D = float(np.ceil((P[-1]["end"] + 1.4) * 30) / 30)
CENAS = [0, 3.97, 9.74, 14.85, 17.67, 22.77, 28.47, 32.36, 36.36, 39.36, 44.45, 50.88, 53.87, 57.43]
NPLANOS = [3, 4, 4, 2, 4, 4, 3, 3, 2, 4, 5, 2, 3, 3]


def quando(txt, depois=0.0):
    for p in P:
        if p["start"] >= depois and "".join(c for c in p["text"].lower() if c.isalnum()).startswith(txt):
            return p["start"]
    return depois


m = Mix(D, 17)
cortes = []
for k, n in enumerate(NPLANOS):
    fim = CENAS[k + 1] if k + 1 < len(CENAS) else D
    d = (fim - CENAS[k]) / n
    cortes += [CENAS[k] + i * d for i in range(n)]
for i, c in enumerate(cortes):
    if c > 0.1:
        m.sopro(c - 0.12, 0.15, 0.3)
    # tique leve no soco do meio do plano (nunca silêncio)
    prox = cortes[i + 1] if i + 1 < len(cortes) else D
    m.bate(c + (prox - c) / 2, m.tiro(0.05, 900, 60, 0.5), 0.12)
# cama de som contínua (sem buracos): ar de ambiente + zumbido grave
m.ruido(60, 700, [(0, 0.03), (D, 0.03)])
m.tom(55, [(0, 0.015), (D, 0.015)])
# rua de Detroit (cenas 0-2 e 13): trânsito antigo + buzina
m.ruido(80, 600, [(0, 0.05), (CENAS[3] - 0.3, 0.05), (CENAS[3], 0), (CENAS[13], 0), (CENAS[13] + 0.3, 0.05), (D, 0.05)])
m.tom(420, [(0, 0), (1.2, 0), (1.25, 0.05), (1.6, 0.05), (1.65, 0), (D, 0)])
# manivela: catraca (cena 1) e coice (cena 2)
coice = quando("coice", CENAS[2]) - 0.1
for s in np.arange(CENAS[1] + 0.4, coice, 0.12):
    m.bate(float(s), m.tiro(0.04, 1500 + 500 * (int(s * 10) % 2), 70, 0.5), 0.2)
m.bate(coice, m.tiro(0.5, 120, 9, 0.7, 50), 0.9)
m.bate(coice + 0.02, m.tiro(0.3, 2500, 25, 0.8), 0.5)  # estalo
m.bate(coice + 0.35, m.tiro(0.5, 200, 7, 0.6, 90), 0.5)  # queda
for s in np.arange(coice + 0.6, CENAS[3] - 0.2, 0.3):
    m.bate(float(s), m.tiro(0.09, 320, 25, 0.85), 0.2)  # tosse
# cena 3: bipe de hospital, lento
for s in np.arange(CENAS[3] + 0.2, CENAS[4] - 0.2, 0.9):
    m.bate(float(s), m.tiro(0.12, 1000, 12, 0.02), 0.18)
m.bate(CENAS[3] + 0.3, m.tiro(0.8, 392, 3, 0.0, 370), 0.22)
m.bate(CENAS[3] + 0.9, m.tiro(1.0, 330, 3, 0.0, 300), 0.22)
# Leland quebra a manivela (cena 4)
q = CENAS[4] + 3.0
m.bate(q, m.tiro(0.25, 2800, 28, 0.9), 0.6)
m.bate(q + 0.05, m.tiro(0.3, 160, 14, 0.6, 80), 0.7)
# Kettering: plim da ideia e partida elétrica zumbindo (cena 5)
m.bate(CENAS[5] + 0.6, m.tiro(0.9, 1568, 4, 0.0), 0.3)
m.bate(CENAS[5] + 0.68, m.tiro(0.9, 2093, 4, 0.0), 0.2)
pe = quando("eletrica", CENAS[5]) - 0.5
m.tom(np.interp(m.tt, [pe, pe + 0.5, pe + 1.5], [150, 420, 430]), [(0, 0), (pe, 0), (pe + 0.1, 0.08), (pe + 1.8, 0.08), (pe + 2.1, 0), (D, 0)])
# cena 6: motor de partida forçando (grave com tremor)
m.tom(np.interp(m.tt, [CENAS[6], CENAS[7]], [90, 130]), [(0, 0), (CENAS[6], 0), (CENAS[6] + 0.3, 0.06), (CENAS[7] - 0.2, 0.06), (CENAS[7], 0), (D, 0)])
m.ruido(300, 3000, [(0, 0), (CENAS[6], 0), (CENAS[6] + 0.3, 0.05), (CENAS[7] - 0.2, 0.05), (CENAS[7], 0), (D, 0)])
# cena 7: bateria (tum de peso) e abrir
m.bate(CENAS[7] + 0.3, m.tiro(0.3, 85, 12, 0.5, 55), 0.6)
m.bate(34.85, m.tiro(0.5, 600, 8, 0.5, 200), 0.3)
# cena 8: borbulhar do ácido
for s in np.arange(CENAS[8] + 0.1, CENAS[9], 0.07):
    m.bate(float(s), m.tiro(0.05, 500 + 700 * m.rng.random(), 70, 0.1), 0.1)
# cena 9: chave gira (clique) e eletricidade
m.bate(CENAS[9] + 0.2, m.tiro(0.06, 1800, 80, 0.5), 0.5)
m.bate(CENAS[9] + 1.3, m.tiro(0.08, 1200, 70, 0.5), 0.6)
m.ruido(1500, 7000, [(0, 0), (CENAS[9] + 1.6, 0), (CENAS[9] + 2.0, 0.09), (CENAS[10] - 0.2, 0.09), (CENAS[10], 0), (D, 0)])
m.tom(np.interp(m.tt, [CENAS[9] + 1.6, CENAS[10]], [100, 300]), [(0, 0), (CENAS[9] + 1.6, 0), (CENAS[9] + 2.0, 0.07), (CENAS[10] - 0.2, 0.07), (CENAS[10], 0), (D, 0)])
# cena 10: contagem 300 e 12 chuveiros ligando (plim + chuvisco)
for s in np.arange(CENAS[10] + 0.1, CENAS[10] + 1.7, 0.08):
    m.bate(float(s), m.tiro(0.05, 1500 + 1200 * (s - CENAS[10]), 60, 0.2), 0.12)
t0 = quando("chuveiros", CENAS[10]) - 3.0
for i in range(12):
    m.bate(t0 + i * 0.22, m.tiro(0.15, 1800 + i * 90, 22, 0.15), 0.2)
m.ruido(3000, 9000, [(0, 0), (t0, 0), (t0 + 2.6, 0.07), (CENAS[11] - 0.2, 0.07), (CENAS[11], 0), (D, 0)])
# cena 11: motor pega (tosse + ronco)
m.bate(CENAS[11] + 0.2, m.tiro(0.3, 90, 10, 0.5, 50), 0.6)
m.tom(np.interp(m.tt, [CENAS[11] + 0.2, CENAS[11] + 1.2, CENAS[12]], [50, 85, 80]), [(0, 0), (CENAS[11] + 0.2, 0), (CENAS[11] + 0.6, 0.1), (CENAS[12] - 0.2, 0.1), (CENAS[12], 0), (D, 0)])
m.ruido(80, 500, [(0, 0), (CENAS[11] + 0.6, 0), (CENAS[11] + 1.0, 0.07), (CENAS[12] - 0.2, 0.07), (CENAS[12], 0), (D, 0)])
# cena 12: manivela no lixo e brilho
m.bate(CENAS[12] + 0.9, m.tiro(0.4, 160, 10, 0.6, 70), 0.6)
m.bate(CENAS[12] + 1.0, m.tiro(0.5, 2637, 6, 0.1), 0.2)
m.bate(CENAS[12] + 1.1, m.tiro(0.6, 3520, 6, 0.1), 0.16)
# final: plim do pedido de comentário
m.bate(CENAS[13] + 0.1, m.tiro(0.5, 1568, 6, 0.0), 0.25)
m.salvar(AQUI)
