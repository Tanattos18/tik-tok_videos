"""Peças de sintetizar som e de misturar amostras reais (CC0 da Openverse, ver scripts/sons_openverse.py).
Use com: from sons import Mix (PYTHONPATH=base)."""
import subprocess
import wave
from pathlib import Path

import numpy as np


class Mix:
    def __init__(self, dur, semente=1, sr=32000):
        self.sr, self.dur = sr, dur
        self.n = int(sr * dur)
        self.tt = np.arange(self.n) / sr
        self.rng = np.random.default_rng(semente)
        self.x = np.zeros(self.n)

    def faixa(self, f0, f1, n=None):
        n = n or self.n
        sp = np.fft.rfft(self.rng.standard_normal(n))
        f = np.fft.rfftfreq(n, 1 / self.sr)
        sp *= ((f >= f0) & (f <= f1)).astype(float) * (1 / np.maximum(f, 40) ** 0.35)
        x = np.fft.irfft(sp, n)
        return x / (np.abs(x).max() + 1e-9)

    def env(self, pts):
        a, b = zip(*pts)
        return np.interp(self.tt, a, b)

    def ruido(self, f0, f1, pts):
        self.x += self.faixa(f0, f1) * self.env(pts)

    def tom(self, fr, pts):
        fr = np.full(self.n, float(fr)) if np.isscalar(fr) else fr
        self.x += np.sin(2 * np.pi * np.cumsum(fr) / self.sr) * self.env(pts)

    def tiro(self, dur, f, dec, ruido=0.2, fim=None):
        n = int(dur * self.sr)
        q = np.arange(n) / self.sr
        fr = np.full(n, float(f)) if fim is None else np.linspace(f, fim, n)
        return (np.sin(2 * np.pi * np.cumsum(fr) / self.sr) * (1 - ruido) + self.rng.standard_normal(n) * ruido) * np.exp(-q * dec)

    def bate(self, t, som, g=1.0):
        i = int(t * self.sr)
        if 0 <= i < self.n:
            fim = min(self.n, i + len(som))
            self.x[i:fim] += som[: fim - i] * g

    def sopro(self, t, g=0.18, d=0.7):
        n = int(d * self.sr)
        self.bate(t, self.faixa(200, 3500, n) * np.hanning(n), g)

    def amostra(self, arquivo, ini=0.0, dur=None, fade=0.05):
        """Lê um áudio (mp3/wav) da biblioteca como mono na taxa da mixagem, normalizado; use com bate()."""
        caminho = Path(arquivo)
        if not caminho.is_absolute() and not caminho.exists():
            caminho = Path(__file__).resolve().parent.parent / "sons" / "biblioteca" / arquivo
        cmd = ["ffmpeg", "-v", "error", "-ss", str(ini), "-i", str(caminho)] + (["-t", str(dur)] if dur else []) + ["-ac", "1", "-ar", str(self.sr), "-f", "f32le", "-"]
        x = np.frombuffer(subprocess.run(cmd, capture_output=True, check=True).stdout, dtype=np.float32).astype(float)
        x = x / (np.abs(x).max() + 1e-9)
        nf = min(len(x) // 2, int(fade * self.sr))
        if nf > 0:
            x[:nf] *= np.linspace(0, 1, nf)
            x[-nf:] *= np.linspace(1, 0, nf)
        return x

    def fundo(self, arquivo, pts, ini=0.0):
        """Ambiente contínuo (rio, vento, obra): repete a amostra até o fim, com volume pela envoltória pts."""
        x = self.amostra(arquivo, ini, fade=0.5)
        x = np.tile(x, int(np.ceil(self.n / len(x))))[: self.n]
        self.x += x * self.env(pts)

    def salvar(self, pasta):
        m = np.tanh(self.x * 1.2)
        m = m / np.abs(m).max() * 0.9
        with wave.open(str(Path(pasta) / "public" / "sons.wav"), "wb") as w:
            w.setnchannels(1)
            w.setsampwidth(2)
            w.setframerate(self.sr)
            w.writeframes((m * 32767).astype(np.int16).tobytes())
        print("ok", round(self.n / self.sr, 1), "s; rms", round(float(np.sqrt((m ** 2).mean())), 3))
