"""Sons da turbina 100% sintetizados aqui, sem amostras nem serviços.
Uso: python sons/sintetizar.py (precisa de numpy)."""
import wave
from pathlib import Path

import numpy as np

SR = 32000
DUR = 146.5
N = int(SR * DUR)
rng = np.random.default_rng(11)
base = Path(__file__).parent
tt = np.arange(N) / SR


def faixa(f0, f1, n=N):
    sp = np.fft.rfft(rng.standard_normal(n))
    f = np.fft.rfftfreq(n, 1 / SR)
    sp *= ((f >= f0) & (f <= f1)).astype(float) * (1 / np.maximum(f, 40) ** 0.35)
    x = np.fft.irfft(sp, n)
    return x / (np.abs(x).max() + 1e-9)


def env(pts):
    x, y = zip(*pts)
    return np.interp(tt, x, y)


def tom(fr, g):
    return np.sin(2 * np.pi * np.cumsum(fr) / SR) * g


def bate(saida, t, som, g=1.0):
    i = int(t * SR)
    if 0 <= i < N:
        fim = min(N, i + len(som))
        saida[i:fim] += som[: fim - i] * g


def vara(d):
    n = int(d * SR)
    return faixa(200, 3500, n) * np.hanning(n)


mix = np.zeros(N)

# Fogo em volta da pá: abertura, close e final
fogo = env([(0, .46), (9.6, .4), (10, 0), (60.5, 0), (62, .3), (75, .42), (79.2, .5), (88, .36), (107.6, .3), (108, 0), (139.3, 0), (139.7, .42), (145, .34), (146.5, 0)])
mix += faixa(50, 900) * fogo

# Ronco grave contínuo do motor, mais baixo quando estamos dentro dele
mix += faixa(35, 160) * env([(0, .1), (10, .1), (10.3, .35), (22, .45), (26.8, .42), (40, .32), (60, .28), (79, .3), (108, .18), (124, .3), (127.8, .55), (136, .5), (139.3, .2), (146.5, 0)])

# Vento na entrada e por fora
mix += faixa(500, 5000) * env([(10, 0), (15, .12), (20, .3), (23, .4), (26.8, .28), (40, .16), (42, .03), (124, 0), (125, .34), (127.6, .4), (128, .22), (136, .2), (139.3, 0), (146.5, 0)])

# Assobio do fan: sobe enquanto a câmera se aproxima da entrada
fr_fan = np.interp(tt, [10, 22.9, 40, 124, 136], [1650, 1800, 1800, 1800, 1800])
mix += tom(fr_fan, env([(10, 0), (17, .025), (23, .12), (26.8, .1), (40, .04), (43, 0), (108, 0), (112, .03), (124, .03), (128, .05), (136, .05), (139.3, 0), (146.5, 0)]))
mix += tom(fr_fan * 2, env([(17, 0), (23, .05), (26.8, .03), (40, 0), (146.5, 0)]))

# Compressor: tom subindo e ficando mais agudo a cada fileira
fr_comp = np.interp(tt, [40, 43, 60.3], [1100, 1400, 5200])
g_comp = env([(40, 0), (43, .05), (55, .16), (60.3, .22), (61, 0), (146.5, 0)])
mix += tom(fr_comp, g_comp) + tom(fr_comp * 1.5, g_comp * .4)
mix += faixa(1500, 7000) * env([(41, 0), (46, .08), (60, .2), (61, 0), (146.5, 0)])

# Passagem pelas fileiras: um sopro por pá que a câmera atravessa
for s in np.linspace(43.2, 60, 24):
    bate(mix, s, vara(.18), .08 + .1 * (s - 43) / 17)

# Borrifo de querosene
mix += faixa(3500, 9000) * env([(62.6, 0), (63.3, .1), (66.3, .1), (67, 0), (146.5, 0)])

# Película de ar na pá: chiado frio
mix += faixa(2500, 8000) * env([(90.6, 0), (92, .05), (96.4, .15), (104, .13), (105.5, .03), (108, 0), (146.5, 0)])

# Pulso do fogo até o fan
fr_p = np.interp(tt, [120.8, 122.8], [160, 900])
mix += tom(fr_p, env([(120.7, 0), (121, .2), (122.7, .25), (123.2, 0), (146.5, 0)]))

# Trocas de cena pelo metal
for s, g in [(9.5, .22), (26.4, .22), (39.5, .22), (78.9, .28), (107.5, .2), (124, .22), (127.3, .22), (135.6, .16), (139, .2)]:
    bate(mix, s, vara(.75), g)

mix = np.tanh(mix * 1.3)
mix = mix / np.abs(mix).max() * .9
saida = base.parent / "public" / "sons.wav"
with wave.open(str(saida), "wb") as w:
    w.setnchannels(1)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((mix * 32767).astype(np.int16).tobytes())
print("ok", round(N / SR, 1), "s; rms", round(float(np.sqrt((mix ** 2).mean())), 3))
