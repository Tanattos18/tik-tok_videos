"""Efeitos da caixa-preta (sintetizados; nada de terceiros). Uso: PYTHONPATH=../../base python sons/efeitos.py  (a partir de videos/caixa-preta)"""
import json
from pathlib import Path

import numpy as np
from sons import Mix

AQUI = Path(__file__).resolve().parent.parent
pal = json.loads((AQUI / "public" / "transcript.json").read_text(encoding="utf-8"))
def quando(txt, de=0.0):
    return next((p["start"] for p in pal if p["start"] >= de and p["text"].lower().startswith(txt)), de)
CENAS = [0, 1.7, 4.3, 7.9, 11.7, 14.1, 18.2, 20.7, 24.2, 26.0, 28.0, 31.4, 34.9]
CORTES = [1.7, 3.0, 4.3, 6.0, 7.9, 9.5, 11.7, 12.95, 14.1, 15.6, 16.9, 18.2, 19.5, 20.7, 22.0, 23.0, 24.2, 25.2, 26.0, 27.1, 28.0, 29.5, 31.4, 32.9, 34.0, 34.9, 36.7]
D = pal[-1]["end"] + 1.2
m = Mix(D, 23)
for c in CORTES:
    m.sopro(c - 0.12, 0.14, 0.35)  # chicote em cada corte
sub = [(CENAS[1], CENAS[2]), (CENAS[5], CENAS[6]), (CENAS[10], CENAS[12])]
for a, b in sub:  # fundo do mar: zumbido grave
    m.ruido(40, 320, [(0, 0), (a - 0.1, 0), (a + 0.3, 0.07), (b - 0.2, 0.07), (b, 0), (D, 0)])
# 0: mar e vento no convés, plim da caixa
m.ruido(300, 2500, [(0, 0.04), (CENAS[1] - 0.2, 0.04), (CENAS[1], 0), (D, 0)])
m.bate(0.45, m.tiro(0.5, 1568, 5, 0.0), 0.16)
# 1: sonar grave (ping da caixa esquecida)
m.bate(CENAS[1] + 0.15, m.tiro(1.0, 880, 4, 0.0, 860), 0.2)
m.bate(CENAS[1] + 1.4, m.tiro(0.9, 740, 4, 0.0, 720), 0.14)
# 2: avião passando, bipes do radar, ponto some
m.ruido(200, 1800, [(0, 0), (CENAS[2], 0), (CENAS[2] + 0.8, 0.09), (CENAS[2] + 1.9, 0.05), (CENAS[2] + 1.9, 0), (D, 0)])
for s in np.arange(CENAS[2] + 1.9, CENAS[3] - 0.9, 0.85):
    m.bate(float(s), m.tiro(0.18, 1200, 18, 0.0), 0.13)
sumiu = quando("sumiu", CENAS[2])
m.bate(sumiu + 0.05, m.tiro(0.9, 300, 3, 0.0, 120), 0.3)
# 3: mar, ping sem resposta, bipe fraquinho
m.ruido(150, 1200, [(0, 0), (CENAS[3], 0), (CENAS[3] + 0.4, 0.05), (CENAS[4] - 0.2, 0.05), (CENAS[4], 0), (D, 0)])
for s in (CENAS[3] + 0.6, CENAS[3] + 1.9, CENAS[3] + 3.1):
    m.bate(s, m.tiro(0.8, 1000, 5, 0.0, 980), 0.11)
# 4: rachar e erro
m.bate(CENAS[4] + 0.08, m.tiro(0.12, 3200, 40, 0.8), 0.3)
m.bate(CENAS[4] + 0.3, m.tiro(0.5, 160, 6, 0.4, 100), 0.45)
m.bate(CENAS[4] + 0.85, m.tiro(0.4, 140, 6, 0.2, 100), 0.3)
# 5: motor do robô e descoberta
m.tom(np.full_like(m.tt, 85.0), [(0, 0), (CENAS[5], 0), (CENAS[5] + 0.3, 0.05), (CENAS[6] - 1.4, 0.05), (CENAS[6] - 1.2, 0), (D, 0)])
descoberta = CENAS[5] + 2.8
m.bate(descoberta, m.tiro(0.8, 1568, 4, 0.0), 0.22)
m.bate(descoberta + 0.12, m.tiro(0.8, 2093, 4, 0.0), 0.16)
# 6: abrir a caixa
m.bate(CENAS[6] + 0.1, m.tiro(0.6, 1047, 5, 0.0), 0.18)
# 7: tampas e plim de cada camada
for t0, f in [(quando("memória", CENAS[7]), 1319), (quando("cofre", CENAS[7]), 1047), (quando("isolante", CENAS[7]), 880)]:
    m.bate(t0 - 0.05, m.tiro(0.6, f, 5, 0.0), 0.2)
for t0 in (CENAS[7] + 0.5, CENAS[7] + 0.8, CENAS[7] + 1.05):
    m.sopro(t0, 0.5, 0.5); m.bate(t0 + 0.5, m.tiro(0.08, 2500, 60, 0.5), 0.18)
# 8: trilho acelerando e batida
bate = CENAS[8] + 1.1
m.ruido(300, 4000, [(0, 0), (CENAS[8], 0), (bate, 0.14), (bate + 0.05, 0), (D, 0)])
m.bate(bate, m.tiro(0.5, 70, 8, 0.9, 40), 1.0)
m.bate(bate + 0.02, m.tiro(0.4, 400, 10, 0.9), 0.5)
m.ruido(200, 5000, [(0, 0), (bate, 0), (bate + 0.05, 0.2), (bate + 0.6, 0), (D, 0)])
# 9: fogo (crepitar + rumor)
m.ruido(120, 2200, [(0, 0), (CENAS[9] - 0.05, 0), (CENAS[9] + 0.3, 0.12), (CENAS[10] - 0.2, 0.12), (CENAS[10], 0), (D, 0)])
for s in np.arange(CENAS[9] + 0.3, CENAS[10] - 0.2, 0.11):
    m.bate(float(s + m.rng.random() * 0.05), m.tiro(0.03, 2200 + m.rng.random() * 2500, 90, 0.5), 0.1)
# 10: pings regulares e a bateria acabando
for i, s in enumerate(np.arange(CENAS[10] + 0.1, CENAS[11] - 0.4, 1.11)):
    m.bate(float(s), m.tiro(0.5, 2200, 6, 0.0), 0.16 * (1 - 0.15 * i))
dura = quando("dura", CENAS[10])
m.tom(np.interp(m.tt, [dura, CENAS[11] - 0.2], [400, 90]), [(0, 0), (dura, 0), (dura + 0.2, 0.07), (CENAS[11] - 0.3, 0.07), (CENAS[11] - 0.15, 0), (D, 0)])
# 11: a laranja aparece
m.bate(CENAS[11] + 0.25, m.tiro(0.7, 2093, 4, 0.0), 0.2)
m.bate(CENAS[11] + 1.5, m.tiro(0.9, 1568, 4, 0.0), 0.15)
m.bate(CENAS[11] + 1.62, m.tiro(0.9, 1976, 4, 0.0), 0.12)
# 12: comentário
m.bate(CENAS[12] + 0.2, m.tiro(0.6, 2093, 5, 0.0), 0.15)
for a in (13.85, 34.65):
    m.ruido(100, 900, [(0, 0), (a, 0), (a + 0.15, 0.05), (a + 0.5, 0.05), (a + 0.65, 0), (D, 0)])
m.salvar(AQUI)
print("sons ok", round(D, 2))
