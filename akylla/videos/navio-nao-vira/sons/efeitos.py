"""Efeitos do navio-nao-vira: mar de fundo (CC0), casco sendo montado, andares encaixando, tombo, rebobinar, água do lastro.
Tudo baixo: a voz vem na frente. Uso (na pasta do vídeo): PYTHONPATH=../../base ../../../../programas/voz/.venv/Scripts/python sons/efeitos.py"""
import json
import re
import unicodedata
from pathlib import Path

import numpy as np
from sons import Mix

AQUI = Path(__file__).resolve().parent.parent
P = json.loads((AQUI / "public" / "transcript.json").read_text(encoding="utf-8"))
LIN = json.loads((AQUI / "src" / "linhas.json").read_text(encoding="utf-8"))
L = lambda i: LIN[i]["ini"]
D = float(np.ceil((P[-1]["end"] + 1.6) * 30) / 30)
limpa = lambda s: re.sub(r"[^a-z0-9]", "", unicodedata.normalize("NFD", s.lower()))
quando = lambda txt, depois=0: next((p["start"] for p in P if p["start"] >= depois and limpa(p["text"]).startswith(limpa(txt))), depois)

m = Mix(D, 3)
# mar o tempo todo, baixinho (some no começo do "Você quer levar...": o mar fica vazio e calmo)
m.fundo("ondas-42a94c71.mp3", [(0, 0), (0.5, 0.10), (D - 1, 0.10), (D, 0)])
# casco "impresso": batidas metálicas abafadas
for s in np.arange(L(4) + 0.3, L(4) + 2.6, 0.22):
    m.bate(float(s), m.tiro(0.12, 220 + (s * 37) % 80, 30, 0.5), 0.10)
# andares encaixando, um a um
for i in range(18):
    m.bate(L(6) + 0.15 + i * 0.12 + 0.2, m.tiro(0.08, 160 + i * 6, 40, 0.4), 0.08)
# a onda e o tombo: chiado subindo + respingo
t = quando("primeira", L(7))
m.ruido(300, 3000, [(0, 0), (t, 0), (t + 1.2, 0.10), (t + 1.6, 0.02), (D, 0)])
m.bate(t + 1.1, m.amostra("splash-bce7f4bc.mp3"), 0.22)
# rebobinar: varredura que sobe
n = int(0.55 * m.sr)
q = np.arange(n) / m.sr
m.bate(L(8) - 0.02, np.sin(2 * np.pi * np.cumsum(np.linspace(180, 1400, n)) / m.sr) * np.hanning(n), 0.07)
# casco alargando: rangido grave
m.tom(np.interp(m.tt, [L(8) + 0.35, L(8) + 1.7], [70, 95]), [(0, 0), (L(8) + 0.35, 0), (L(8) + 0.6, 0.05), (L(8) + 1.6, 0.05), (L(8) + 1.8, 0), (D, 0)])
# água entrando nos tanques de lastro
m.bate(L(13) - 1.6, m.amostra("ralo-glug-9e5715ff.mp3", dur=1.8), 0.10)
# o "joão-bobo": batida de água quando empurra
m.bate(quando("empurra", L(13)), m.tiro(0.3, 90, 10, 0.7, 60), 0.12)
# aletas saindo
for k in range(4):
    m.bate(L(15) + 0.5 + k * 0.18, m.tiro(0.1, 600 + k * 80, 25, 0.3), 0.06)
# plim final
m.bate(L(17) + 0.1, m.tiro(0.9, 1568, 4, 0.0), 0.06)
m.bate(L(17) + 0.16, m.tiro(0.9, 2093, 4, 0.0), 0.05)
m.salvar(AQUI)
