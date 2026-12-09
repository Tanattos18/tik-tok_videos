"""Narração do Arquivo Sombrio com uma voz por personagem (vozes neurais do Edge, grátis, sem chave).

Uso (da raiz do estúdio):
  programas/voz/.venv/Scripts/python -I canais/arquivo-sombrio/scripts/vozes.py PASTA_DO_EPISODIO
Lê PASTA/narracao.txt (cada linha: "[personagem] fala", sem ponto final, ou "[pausa 1.5]") e grava PASTA/public/narracao.wav
e PASTA/public/transcript.json (tempo de cada palavra + quem fala + número da linha).
O timbre de cada personagem vem da própria síntese (voz, velocidade, tom); só o Vulto ganha eco e grave depois.
"""
import asyncio
import json
import re
import subprocess
import sys
import wave
from pathlib import Path

import edge_tts

RAIZ = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(RAIZ / "programas/voz"))
from falar_natural import TAXA, mp3_para_pcm  # noqa: E402  (mesma conversão do estúdio)

PERSONAGENS = {  # voz do Edge, velocidade, tom
    "clara": ("pt-BR-FranciscaNeural", "+4%", "+0Hz"),
    "arquivista": ("pt-BR-AntonioNeural", "-10%", "-8Hz"),
    "rafael": ("pt-BR-AntonioNeural", "+8%", "+6Hz"),
    "odete": ("pt-BR-ThalitaMultilingualNeural", "-16%", "-14Hz"),
    "lia": ("pt-BR-ThalitaMultilingualNeural", "+4%", "+28Hz"),
    "vulto": ("pt-BR-AntonioNeural", "-45%", "-30Hz"),
}
PAUSA = 0.32           # silêncio entre falas
PAUSA_DRAMA = 0.9      # antes e depois do Vulto e do Arquivista
EFEITO_VULTO = "lowpass=f=2600,aecho=0.8:0.7:90|160:0.35|0.25,volume=1.6"


async def sintetizar(texto: str, voz: str, vel: str, tom: str):
    com = edge_tts.Communicate(texto, voz, rate=vel, pitch=tom, boundary="WordBoundary")
    mp3, palavras = bytearray(), []
    async for parte in com.stream():
        if parte["type"] == "audio":
            mp3 += parte["data"]
        elif parte["type"] == "WordBoundary":
            ini = parte["offset"] / 1e7
            palavras.append({"text": parte["text"], "start": ini, "end": ini + parte["duration"] / 1e7})
    return bytes(mp3), palavras


def efeito(pcm: bytes, filtro: str) -> bytes:
    return subprocess.run(
        ["ffmpeg", "-v", "error", "-f", "s16le", "-ar", str(TAXA), "-ac", "1", "-i", "-", "-af", filtro, "-f", "s16le", "-"],
        input=pcm, capture_output=True, check=True,
    ).stdout


async def main() -> None:
    pasta = Path(sys.argv[1]).resolve()
    linhas = [l.strip() for l in (pasta / "narracao.txt").read_text(encoding="utf-8").splitlines() if l.strip()]
    audio, palavras, t = bytearray(), [], 0.0
    silencio = lambda s: b"\0\0" * int(TAXA * s)
    for n, linha in enumerate(linhas):
        p = re.match(r"\[pausa ([\d.]+)\]$", linha)  # silêncio para um efeito sonoro (telefone, rangido...)
        if p:
            audio += silencio(float(p.group(1)))
            t += float(p.group(1))
            print(f"{n + 1:02d} {'pausa':<10} {float(p.group(1)):5.1f}s  fim {t:6.1f}s")
            continue
        m = re.match(r"\[(\w+)\]\s*(.+)", linha)
        assert m and m.group(1) in PERSONAGENS, f"linha {n + 1} sem personagem conhecido: {linha}"
        quem, texto = m.group(1), m.group(2)
        voz, vel, tom = PERSONAGENS[quem]
        mp3, pal = await sintetizar(texto, voz, vel, tom)
        pcm = mp3_para_pcm(mp3)
        if quem == "vulto":
            pcm = efeito(pcm + silencio(0.6), EFEITO_VULTO)  # cauda do eco
        drama = quem in ("vulto", "arquivista")
        if n and drama:
            audio += silencio(PAUSA_DRAMA - PAUSA)
            t += PAUSA_DRAMA - PAUSA
        for p in pal:
            palavras.append({"text": p["text"], "start": round(t + p["start"], 3), "end": round(t + p["end"], 3), "quem": quem, "linha": n})
        dur = len(pcm) / 2 / TAXA
        audio += pcm + silencio(PAUSA_DRAMA if drama else PAUSA)
        t += dur + (PAUSA_DRAMA if drama else PAUSA)
        print(f"{n + 1:02d} {quem:<10} {dur:5.1f}s  fim {t:6.1f}s")
    saida = pasta / "public"
    saida.mkdir(exist_ok=True)
    with wave.open(str(saida / "narracao.wav"), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(TAXA)
        w.writeframes(bytes(audio))
    (saida / "transcript.json").write_text(json.dumps(palavras, ensure_ascii=False, indent=1), encoding="utf-8")
    assert palavras and palavras[-1]["end"] < t, "transcript fora do áudio"
    print(f"ok: {t:.1f} s, {len(palavras)} palavras")


asyncio.run(main())
