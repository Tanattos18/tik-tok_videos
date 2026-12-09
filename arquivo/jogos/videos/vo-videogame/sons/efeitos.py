"""Efeitos do piloto vo-videogame: sons de videogame sintetizados (8-bit) + amostras CC0 da biblioteca (canais/sons/biblioteca).
Uso (na pasta do vídeo): PYTHONPATH=../../../akylla/base ../../../../programas/voz/.venv/Scripts/python sons/efeitos.py
Os tempos saem do public/falas.json, com as mesmas regras do src/Video.tsx (cortes, carimbos, selos)."""
import json
from pathlib import Path

import numpy as np
from sons import Mix

AQUI = Path(__file__).resolve().parent.parent
F = json.loads((AQUI / "public" / "falas.json").read_text(encoding="utf-8"))["falas"]
ini = lambda i: F[i]["ini"]
fim = lambda i: F[i]["fim"]


def wd(i, w):
    return next(p["start"] for p in F[i]["palavras"] if w.lower() in p["text"].lower())


D = 60.0
m = Mix(D, 5)
sr = m.sr


def quadrada(f0, f1, dur, g=0.5, dec=6.0):
    n = int(dur * sr)
    fr = np.linspace(f0, f1, n)
    q = np.arange(n) / sr
    return np.sign(np.sin(2 * np.pi * np.cumsum(fr) / sr)) * np.exp(-q * dec) * g


def arpejo(t, notas, passo=0.07, g=0.22):
    for k, f in enumerate(notas):
        m.bate(t + k * passo, quadrada(f, f, 0.16, 1, 10), g)


def miado(t, g=0.25):
    n = int(0.6 * sr)
    q = np.arange(n) / sr
    fr = np.interp(q, [0, 0.15, 0.45, 0.6], [620, 1050, 820, 560]) * (1 + 0.02 * np.sin(2 * np.pi * 7 * q))
    som = (np.sin(2 * np.pi * np.cumsum(fr) / sr) + 0.35 * np.sin(4 * np.pi * np.cumsum(fr) / sr)) * np.hanning(n)
    m.bate(t, som, g)


# 1) Whoosh em cada troca de plano (mesma lista do Video.tsx)
cortes = [wd(0, "jogar"), wd(0, "videogame"), ini(1), wd(1, "Me"), ini(2), ini(2) + 1.3, fim(2) + 0.1, ini(3), wd(3, "Ela"), wd(3, "controle"), wd(3, "baixo"),
          ini(4), wd(4, "televisão"), ini(5), wd(5, "fase"), fim(5) - 0.15, ini(6), wd(6, "errou"), fim(6) + 0.05, ini(7), wd(7, "zera"), wd(7, "fazendo"),
          wd(7, "crochê"), ini(8), ini(12), ini(13), wd(13, "fera"), ini(14), wd(14, "aparece"), wd(14, "Ela"), wd(14, "óculos"), ini(15), wd(15, "almoçou"),
          ini(16), wd(16, "senhora"), ini(17), wd(17, "melhor"), ini(18), wd(18, "vira"), wd(18, "número"), ini(19), fim(19) - 0.25, ini(20), wd(20, "Três"),
          wd(20, "manhã"), ini(21), wd(21, "dormir"), ini(22), wd(22, "partidinha"), ini(23), wd(23, "neto"), ini(24), ini(24) + 1.45, fim(24) + 0.3, 59.0]
for c in cortes:
    m.sopro(c - 0.1, 0.13, 0.32)

# 2) Gancho: brilho do controle e "plim"
m.bate(wd(0, "videogame"), m.tiro(0.9, 1568, 4, 0.0), 0.16)
m.bate(wd(0, "videogame") + 0.06, m.tiro(0.9, 2093, 4, 0.0), 0.12)
m.bate(wd(1, "Me") + 0.1, m.amostra("pop-7b1f829e.mp3"), 0.35)

# 3) Enquete: toque do dedo, barras subindo, resultado
m.bate(ini(2) + 0.8, m.tiro(0.05, 2600, 60, 0.3), 0.35)
for k in range(10):
    m.bate(ini(2) + 0.9 + k * 0.13, quadrada(500 + k * 60, 500 + k * 60, 0.08, 1, 30), 0.08)
m.bate(ini(6), m.amostra("pop-7b1f829e.mp3"), 0.3)
m.bate(wd(6, "errou"), quadrada(150, 120, 0.55, 1, 2), 0.18)  # buzina de erro
m.bate(wd(6, "errou"), m.tiro(0.3, 90, 14, 0.7, 60), 0.6)  # carimbo

# 4) Carimbos dos dias: pancada + brilho subindo
for i, t0 in enumerate([ini(3), ini(7), ini(14), ini(18), ini(20)]):
    m.bate(t0 + 0.05, m.tiro(0.35, 80, 12, 0.6, 50), 0.7)
    arpejo(t0 + 0.1, [523 * 2 ** (i / 12), 659 * 2 ** (i / 12), 784 * 2 ** (i / 12)], 0.06, 0.12)

# 5) Jogo: bipes dos botões, pulos e moedas
for t0, t1 in [(ini(3) + 0.3, ini(4)), (ini(5), fim(5)), (ini(7), wd(7, "fazendo"))]:
    for s in np.arange(t0, t1, 0.37):
        m.bate(float(s), quadrada(300, 900, 0.12, 1, 18), 0.07)  # pulo
for s in [ini(5) + 0.3, ini(5) + 0.6, wd(7, "zera") + 0.2, wd(7, "zera") + 0.45]:
    arpejo(s, [988, 1319], 0.05, 0.1)  # moeda
arpejo(wd(5, "fase"), [523, 659, 784, 1047, 784, 1047], 0.08, 0.16)  # fase completa
m.bate(fim(5) - 0.15, m.amostra("boing-52bfa506.mp3"), 0.4)  # "O QUÊ?!"
# crochê: tique-tique das agulhas
for s in np.arange(wd(7, "fazendo"), ini(8), 0.14):
    m.bate(float(s), m.tiro(0.025, 3200, 120, 0.5), 0.07)

# 6) Ache o gato: relógio correndo, bipes 3-2-1, achou + miado
for s in np.arange(ini(8) + 0.3, ini(12), 0.5):
    m.bate(float(s), m.tiro(0.03, 2400, 90, 0.4), 0.12)
for k, i in enumerate([9, 10, 11]):
    m.bate(ini(i), quadrada(880, 880, 0.22, 1, 8), 0.16)
arpejo(ini(12), [784, 1047, 1319, 1568], 0.06, 0.15)
miado(ini(12) + 0.35, 0.22)
m.bate(wd(13, "fera"), m.amostra("aplausos-baf7990c.mp3", dur=1.8), 0.28)
arpejo(wd(13, "fera"), [523, 659, 784, 1047], 0.09, 0.12)

# 7) Chefão: tremor subindo, rugido, óculos brilhando, prato
m.ruido(30, 180, [(0, 0), (wd(14, "chefão") - 0.2, 0), (wd(14, "chefão") + 0.2, 0.35), (wd(14, "Ela"), 0.25), (wd(14, "Ela") + 0.3, 0), (D, 0)])
n = int(1.1 * sr)
q = np.arange(n) / sr
rugido = (m.faixa(60, 500, n) * 0.7 + np.sin(2 * np.pi * np.cumsum(np.interp(q, [0, 1.1], [95, 60])) / sr) * 0.6) * np.exp(-q * 1.6)
m.bate(wd(14, "aparece"), rugido, 0.55)
m.bate(wd(14, "óculos"), m.tiro(0.8, 2637, 5, 0.0), 0.14)  # brilho dos óculos
m.bate(wd(15, "almoçou") + 0.05, m.amostra("pop-7b1f829e.mp3"), 0.35)
m.bate(wd(15, "almoçou") + 0.15, m.amostra("panela-chiando-00e50f85.mp3", dur=1.2), 0.12)
for k in range(6):  # corações do amigo
    m.bate(ini(17) + k * 0.22, m.tiro(0.4, 1400 + k * 120, 8, 0.0), 0.07)

# 8) Ranking e a galera
for k in range(5):
    m.sopro(wd(18, "vira") + 0.25 + k * 0.12, 0.08, 0.2)
arpejo(wd(18, "número"), [1047, 1319, 1568, 2093], 0.06, 0.13)
m.bate(ini(19) - 0.1, m.amostra("aplausos-baf7990c.mp3", dur=2.2), 0.3)
m.bate(ini(19) + 0.05, m.amostra("eba-a2211d5d.mp3"), 0.16)

# 9) Noite: grilos, bipe do relógio digital
m.fundo("noite-decbf6f4.mp3", [(0, 0), (ini(20) - 0.2, 0), (ini(20) + 0.3, 0.18), (ini(23) - 0.3, 0.18), (ini(23), 0), (D, 0)])
for k in range(4):
    m.bate(wd(20, "Três") + k * 0.25, quadrada(1760, 1760, 0.08, 1, 20), 0.09)
m.bate(wd(22, "partidinha"), m.amostra("pop-7b1f829e.mp3"), 0.3)

# 10) Castigo: trombone triste
for k, f in enumerate([392, 370, 349, 330]):
    m.bate(ini(23) + 0.2 + k * 0.32, m.tiro(0.45 if k < 3 else 0.9, f, 2.5, 0.05, f * 0.97), 0.13)

# 11) Comentário: teclas, enviar, corações
for s in [ini(24) + 0.55, ini(24) + 0.95]:
    m.bate(s, m.tiro(0.04, 1800, 80, 0.6), 0.3)
m.bate(ini(24) + 1.45, m.amostra("notificacao-8688d011.mp3"), 0.3)
for k in range(6):
    m.bate(ini(24) + 1.5 + k * 0.08, m.tiro(0.12, 1200 + k * 150, 25, 0.1), 0.06)
arpejo(fim(24) + 0.3, [784, 988, 1175], 0.07, 0.1)

m.salvar(AQUI)
