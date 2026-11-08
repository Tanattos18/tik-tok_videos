"""Gera 30 s da música "pula" no modo de canto de CANTO. Uso: CANTO=leve python audio/amostra_canto.py ep2 saida.wav"""
import asyncio
import subprocess
import sys
import wave

import numpy as np

saida = sys.argv.pop()
import gerar  # noqa: E402

m, _, abre, _ = asyncio.run(gerar.musica("pula"))
m = m[: int((abre + 30) * gerar.SR)]
m = m / np.abs(m).max() * 0.9
with wave.open(saida + ".tmp.wav", "wb") as w:
    w.setnchannels(1)
    w.setsampwidth(2)
    w.setframerate(gerar.SR)
    w.writeframes((m * 32767).astype(np.int16).tobytes())
subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", saida + ".tmp.wav", "-af", "loudnorm=I=-15:TP=-1.5", "-ar", "44100", "-b:a", "160k", saida], check=True)
