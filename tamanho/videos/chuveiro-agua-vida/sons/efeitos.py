"""Efeitos do chuveiro-agua-vida (sintetizados; nada de terceiros). Uso (a partir do vídeo): PYTHONPATH=../../../akylla/base python sons/efeitos.py"""
import json
from pathlib import Path

import numpy as np
from sons import Mix

CENAS = [0, 2.4, 5.6, 9.0, 12.2, 14.8, 17.4, 21.2, 22.8, 27.4, 30.2, 33.7, 35.8, 39.4, 43.2, 44.9, 48.8]
D = json.loads((Path(__file__).parent.parent / "public" / "transcript.json").read_text(encoding="utf-8"))[-1]["end"] + 1.4
m = Mix(D, 7)
# Whoosh em cada corte (o "chicote" da tela) e nos planos internos
for c in CENAS[1:] + [CENAS[0] + 1.3, CENAS[1] + 1.5, CENAS[2] + 1.8, CENAS[3] + 1.8, CENAS[4] + 1.8, CENAS[5] + 1.8, CENAS[6] + 1.8, CENAS[8] + 2.0, CENAS[9] + 2.0, CENAS[10] + 2.5, CENAS[14] + 1.8, CENAS[15] + 2.2]:
    m.sopro(c - 0.12, 0.16, 0.35)
# Chuveiro ligado: chiado de água (cenas 0-2), fraco na 12, some quando ela fecha o registro (cena 13)
m.ruido(2500, 9000, [(0, 0.05), (CENAS[3] - 0.3, 0.05), (CENAS[3], 0), (CENAS[12], 0), (CENAS[12] + 0.2, 0.012), (CENAS[13] - 0.1, 0.012), (CENAS[13], 0.05),
                      (CENAS[13] + 2.0, 0.05), (CENAS[13] + 2.3, 0), (CENAS[16], 0), (CENAS[16] + 0.1, 0.012), (CENAS[16] + 0.6, 0), (D, 0)])
# Baldes: "plop" a cada balde que aparece (cena 2)
for i in range(14):
    m.bate(CENAS[2] + 0.35 + i * 0.1, m.tiro(0.12, 520 + 30 * (i % 5), 24, 0.1), 0.1)
# Sete gotas: plim em escala (cena 3)
for i in range(7):
    m.bate(CENAS[3] + 0.4 + i * 0.28, m.tiro(0.35, 660 + 80 * i, 7, 0.0), 0.07)
# Caixas aparecendo: tique rápido em cada campo (4, 5, 6, 8)
for k, (a, b, passo, g) in {4: (0.3, 2.6, 0.05, 0.05), 5: (0.2, 2.4, 0.03, 0.04), 6: (0.2, 3.0, 0.02, 0.035), 8: (0.4, 4.0, 0.02, 0.035)}.items():
    for s in np.arange(CENAS[k] + a, CENAS[k] + b, passo):
        m.bate(float(s), m.tiro(0.03, 900 + 600 * np.random.default_rng(int(s * 100)).random(), 80, 0.3), g)
# Folhas do calendário passando (cena 7)
m.ruido(1500, 6000, [(0, 0), (CENAS[7], 0), (CENAS[7] + 0.2, 0.05), (CENAS[8] - 0.2, 0.04), (CENAS[8], 0), (D, 0)])
# Tique do contador de litros (cena 8) e batida grave quando chega a 3,7 milhões
for s in np.arange(CENAS[8] + 0.6, CENAS[8] + 3.7, 0.07):
    m.bate(float(s), m.tiro(0.03, 2400, 90, 0.3), 0.04)
m.bate(CENAS[8] + 3.7, m.tiro(0.7, 90, 6, 0.0, 200), 0.3)
# Piscina enchendo: água corrente (9, 10, 15) e esvaziando (14)
m.ruido(300, 3500, [(0, 0), (CENAS[9] + 0.5, 0), (CENAS[9] + 1.0, 0.07), (CENAS[9] + 3.0, 0.05), (CENAS[9] + 3.4, 0), (CENAS[10] + 0.2, 0), (CENAS[10] + 0.4, 0.07), (CENAS[10] + 2.7, 0.05),
                    (CENAS[10] + 3.0, 0), (CENAS[14] + 0.3, 0), (CENAS[14] + 0.5, 0.06), (CENAS[14] + 1.4, 0.03), (CENAS[14] + 1.6, 0), (CENAS[15] + 0.1, 0), (CENAS[15] + 0.3, 0.06), (CENAS[15] + 1.7, 0), (D, 0)])
m.bate(CENAS[9] + 3.0, m.tiro(0.6, 100, 6, 0.0, 190), 0.28)
m.bate(CENAS[10] + 2.6, m.tiro(0.6, 100, 6, 0.0, 190), 0.25)
# Meia piscina (14): nota que cai; resumo (15): fanfarra curta
m.bate(CENAS[14] + 1.4, m.tiro(0.8, 330, 3, 0.0, 200), 0.16)
for n, f in enumerate([523, 659, 784]):
    m.bate(CENAS[15] + 2.4 + n * 0.2, m.tiro(0.5, f, 3, 0.0), 0.14)
# Registro fechando (13): rangido curto e silêncio
m.bate(CENAS[13] + 2.0, m.tiro(0.3, 300, 14, 0.6, 180), 0.15)
# Gotejar da torneira no fim (loop) e plim final
for s in np.arange(CENAS[16] + 0.5, D - 1.4, 0.7):
    m.bate(float(s), m.tiro(0.14, 1400, 22, 0.1, 900), 0.08)
m.bate(CENAS[16] + 0.1, m.tiro(0.6, 1568, 4, 0.0), 0.12)
m.salvar(Path(__file__).parent.parent)
