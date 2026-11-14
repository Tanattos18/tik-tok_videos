"""Mixa a trilha (canais/tamanho/trilhas/curiosidade-1.mp3) com a voz: música uns 20 dB abaixo da fala (sobe um pouco nas
pausas), entra suave em t=0 e sai com fade no fim. Gera public/musica.wav (mono 32 kHz, já no nível final).
Uso (a partir de canais/tamanho): ../../programas/voz/.venv/Scripts/python videos/pneu-caminhao-mineracao/sons/musica.py"""
import subprocess
import wave
from pathlib import Path

import numpy as np

PASTA = Path(__file__).parent.parent
SR = 32000
DUR = 50.4
TRILHA = PASTA.parent.parent / "trilhas" / "curiosidade-1.mp3"


def uniform_filter1d(x, k):
    c = np.cumsum(np.pad(x, (k // 2 + 1, k // 2)))
    return (c[k:] - c[:-k])[: len(x)] / k


def ler(arq, sr):
    cmd = ["ffmpeg", "-v", "error", "-i", str(arq), "-ac", "1", "-ar", str(sr), "-f", "f32le", "-"]
    return np.frombuffer(subprocess.run(cmd, capture_output=True, check=True).stdout, dtype=np.float32).astype(float)


n = int(SR * DUR)
voz = ler(PASTA / "public" / "narracao.wav", SR)
voz = np.pad(voz, (0, max(0, n - len(voz))))[:n]
janela = int(0.1 * SR)
rms = np.sqrt(uniform_filter1d(voz ** 2, janela))
fala = rms > 0.35 * np.percentile(rms[rms > 0.01], 60)
nivel_voz = float(np.sqrt((voz[fala] ** 2).mean()))
suave = uniform_filter1d(fala.astype(float), int(0.4 * SR))
mus = ler(TRILHA, SR)
mus = np.tile(mus, int(np.ceil(n / len(mus))))[:n]
mus /= float(np.sqrt((mus ** 2).mean())) + 1e-9
t = np.arange(n) / SR
# 20 dB abaixo da voz falando; nas pausas, +6 dB; cresce um pouco nos degraus (26 a 44 s)
ganho = nivel_voz * 0.1 * (1 + 1.0 * (1 - suave)) * (1 + 0.35 * np.clip((t - 22) / 8, 0, 1) * (t < 44))
fade = np.minimum(1, t / 1.2) * np.minimum(1, (DUR - t) / 2.5)
saida = mus * ganho * fade
with wave.open(str(PASTA / "public" / "musica.wav"), "wb") as w:
    w.setnchannels(1)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((np.clip(saida, -1, 1) * 32767).astype(np.int16).tobytes())
print("ok música; rms voz", round(nivel_voz, 4), "rms música", round(float(np.sqrt((saida ** 2).mean())), 4))
