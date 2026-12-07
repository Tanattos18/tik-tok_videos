"""Efeitos do vídeo "vulcao" (sintetizados; nada de terceiros). Uso: PYTHONPATH=base python -I sons/efeitos.py (a partir de canais/akylla/videos/vulcao com PYTHONPATH=../../base)."""
import json
import math
from pathlib import Path

import numpy as np
from sons import Mix

AQUI = Path(__file__).resolve().parent.parent
tr = json.loads((AQUI / "public" / "transcript.json").read_text(encoding="utf-8"))
D = math.ceil((tr[-1]["end"] + 1.4) * 30) / 30
C = [0, 4.128, 8.385, 13.176, 14.756, 16.968, 20.532, 24.425, 28.183, 31.985, 36.709, 39.977, 44.814, 49.344, 53.192]
# cortes de câmera dentro das cenas (mesmos de src/camera.ts)
extra = [C[12] + 0.9, C[12] + 2.6, C[13] + 1.0, C[14] + 1.9, C[0] + 1.5, C[0] + 2.8, C[1] + 1.8, C[1] + 2.9, C[2] + 1.7, C[2] + 2.6, C[4] + 1.1, C[5] + 1.4, C[5] + 2.6, C[6] + 1.7, C[6] + 2.9,
         C[7] + 1.2, C[7] + 1.7, C[7] + 2.65, C[8] + 1.3, C[8] + 2.6, C[9] + 1.7, C[9] + 2.65, C[9] + 3.7, C[10] + 1.7, C[11] + 1.5, C[11] + 3.0,
         C[12] + 1.7, C[12] + 3.4, C[13] + 2.0]
m = Mix(D, 21)

# Whoosh em cada corte (o "chicote" da tela)
for c in C[1:] + extra:
    m.sopro(c - 0.12, 0.16, 0.35)

# Cama grave contínua (sem buracos de som): vento e rumor da terra, que cresce até a erupção
m.ruido(50, 500, [(0, 0.06), (C[5], 0.07), (C[8], 0.09), (C[10], 0.12), (C[11] + 1.5, 0.08), (C[12], 0.06), (D, 0.05)])
m.tom(np.full(m.n, 110.0), [(0, 0.03), (D, 0.03)])
# Tremores de fundo do vulcão acordando
m.ruido(25, 120, [(0, 0), (C[2] + 1.6, 0), (C[2] + 2.0, 0.12), (C[3] - 0.3, 0.12), (C[3], 0), (C[5], 0), (C[5] + 0.3, 0.12), (C[7] - 0.3, 0.14), (C[7], 0), (D, 0)])
# Ranger e pressão (subindo) nos cortes de pressão
m.tom(np.interp(m.tt, [C[8], C[9]], [60, 140]), [(0, 0), (C[8], 0), (C[8] + 0.5, 0.05), (C[9] - 0.3, 0.07), (C[9], 0), (D, 0)])
# Calendário (tique) enquanto os anos passam
for s in np.arange(C[2] + 3.0, C[2] + 3.9, 0.07):
    m.bate(float(s), m.tiro(0.03, 2600, 90, 0.4), 0.10)
# Carros indo embora (motor) e buzina
m.ruido(80, 500, [(0, 0), (C[3], 0), (C[3] + 0.2, 0.07), (C[4] - 0.2, 0.07), (C[4], 0), (D, 0)])
m.tom(np.full(m.n, 420.0), [(0, 0), (C[3] + 0.9, 0), (C[3] + 0.95, 0.05), (C[3] + 1.2, 0.05), (C[3] + 1.25, 0), (D, 0)])
# Cama arrastando no porão
m.ruido(60, 400, [(0, 0), (C[4], 0), (C[4] + 0.1, 0.1), (C[4] + 1.0, 0.1), (C[4] + 1.1, 0), (D, 0)])
# Borbulhar do magma subindo (bolhas) e do magma com gás
for s in np.sort(np.random.default_rng(3).uniform(C[5] + 0.3, C[5] + 3.4, 26)):
    m.bate(float(s), m.tiro(0.12, 220 + 300 * np.random.default_rng(int(s * 100)).random(), 22, 0.1), 0.2)
for s in np.sort(np.random.default_rng(5).uniform(C[7] + 0.1, C[7] + 1.7, 20)):
    m.bate(float(s), m.tiro(0.1, 500 + 500 * np.random.default_rng(int(s * 100)).random(), 30, 0.1), 0.14)
# Estalos da rocha empurrada (calombo crescendo)
for s in [C[6] + 0.9, C[6] + 1.8, C[6] + 2.4, C[6] + 3.1]:
    m.bate(s, m.tiro(0.25, 150, 14, 0.5, 70), 0.35)
# Refrigerante sacudindo, tampa e chiado
m.ruido(2500, 9000, [(0, 0), (C[7] + 2.68, 0), (C[7] + 2.75, 0.2), (C[7] + 3.6, 0.1), (C[8] - 0.1, 0), (D, 0)])
m.bate(C[7] + 2.68, m.tiro(0.12, 900, 30, 0.3, 300), 0.5)
# Pressão: batidas de coração sob a tensão
for s in np.arange(C[8] + 0.4, C[9] - 0.3, 0.55):
    m.bate(float(s), m.tiro(0.16, 70, 18, 0.1, 45), 0.35)
# Relógio: tique e o tremor
for s in np.arange(C[9] + 0.2, C[9] + 1.0, 0.33):
    m.bate(float(s), m.tiro(0.05, 1800, 70, 0.5), 0.25)
m.bate(C[9] + 1.0, m.tiro(0.4, 90, 8, 0.4, 40), 0.6)
# O lado inteiro se solta: rumor de deslizamento de pedras
m.ruido(30, 700, [(0, 0), (C[9] + 2.5, 0), (C[9] + 2.9, 0.22), (C[10] + 3.2, 0.25), (C[11] + 0.2, 0), (D, 0)])
for s in np.sort(np.random.default_rng(9).uniform(C[9] + 2.9, C[10] + 3.1, 40)):
    m.bate(float(s), m.tiro(0.18, 100 + 120 * np.random.default_rng(int(s * 100)).random(), 16, 0.5, 60), 0.2)
# A explosão (impacto grave + ruído largo que vai sumindo)
m.bate(C[11] - 0.02, m.tiro(1.8, 70, 2.2, 0.35, 28), 1.0)
m.ruido(40, 4000, [(0, 0), (C[11] - 0.02, 0), (C[11] + 0.1, 0.5), (C[11] + 1.5, 0.28), (C[11] + 3.2, 0.1), (C[12], 0.04), (D, 0)])
# Pão de Açúcar pousando (baque) e o silêncio pesado depois
m.bate(C[12] + 2.7, m.tiro(0.5, 80, 8, 0.3, 45), 0.6)
m.bate(C[13] + 2.0, m.tiro(0.7, 392, 3, 0.0, 370), 0.12)
m.bate(C[13] + 2.5, m.tiro(0.9, 330, 3, 0.0, 300), 0.12)
m.salvar(AQUI)
