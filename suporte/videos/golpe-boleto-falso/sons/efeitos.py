"""Efeitos do golpe-boleto-falso (sintetizados; nada de terceiros). Uso: PYTHONPATH=../../../akylla/base python sons/efeitos.py"""
from pathlib import Path

import numpy as np
from sons import Mix

CENAS = [0, 5.29, 9.81, 12.25, 16.56, 19.71, 25.44, 28.37, 34.38, 36.95, 39.85, 43.95]
D = 51.0
m = Mix(D, 7)
# Som de sala (ar-condicionado e escritório) o tempo todo: sem buracos de silêncio entre as frases
m.ruido(120, 1400, [(0, 0.1), (D, 0.1)])
# Whoosh suave em cada corte de cena e nos planos
cortes = CENAS[1:] + [1.6, 3.3, CENAS[1] + 1.7, CENAS[1] + 3.1, CENAS[3] + 1.6, CENAS[3] + 2.6, CENAS[4] + 1.7, CENAS[5] + 1.9, CENAS[5] + 3.6, CENAS[5] + 4.8, CENAS[6] + 1.5, CENAS[7] + 1.7, CENAS[7] + 3.3, CENAS[7] + 4.7, CENAS[8] + 1.3, CENAS[9] + 1.4, CENAS[10] + 2.0, CENAS[11] + 1.9, CENAS[11] + 3.7]
for c in cortes:
    m.sopro(c - 0.12, 0.14, 0.28)
# E-mail chegando (plim duplo) e susto no começo
m.bate(0.6, m.tiro(0.5, 1319, 5, 0.0), 0.2); m.bate(0.75, m.tiro(0.5, 1760, 5, 0.0), 0.2)
m.bate(CENAS[0] + 2.4, m.tiro(0.3, 220, 8, 0.0), 0.3)
# Moedas tilintando indo para a conta errada
for s in np.arange(CENAS[1] + 0.5, CENAS[1] + 4.0, 0.35):
    m.bate(float(s), m.tiro(0.25, 2349, 14, 0.0), 0.1)
# Passo: plim em cada chip numerado
for c in (CENAS[3], CENAS[5], CENAS[7]):
    m.bate(c + 0.05, m.tiro(0.5, 1568, 5, 0.0), 0.2)
# Cliques
for s in (CENAS[3] + 1.2, CENAS[5] + 1.2, CENAS[7] + 1.1):
    m.bate(s, m.tiro(0.04, 1800, 80, 0.4), 0.4)
# Alertas de erro (nomes diferentes, banco diferente, não pague)
for s in (CENAS[4] + 1.0, CENAS[6] + 0.1, CENAS[8] + 0.1):
    m.bate(s, m.tiro(0.3, 196, 6, 0.0), 0.3); m.bate(s + 0.18, m.tiro(0.3, 165, 6, 0.0), 0.3)
# Telefone chamando
for s in (CENAS[7] + 1.4, CENAS[7] + 2.2):
    m.bate(s, m.tiro(0.35, 880, 4, 0.0), 0.16); m.bate(s + 0.12, m.tiro(0.35, 1100, 4, 0.0), 0.16)
# Pagamento certo: plim de sucesso
m.bate(CENAS[9], m.tiro(0.6, 1047, 4, 0.0), 0.22)
m.bate(CENAS[9] + 0.12, m.tiro(0.7, 1568, 4, 0.0), 0.2)
m.salvar(Path(__file__).parent.parent)
