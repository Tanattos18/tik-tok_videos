"""Vozes do piloto (Edge TTS, grátis) com afinação por personagem (rubberband, igual à Lumi).
Uso (na pasta do vídeo): ../../../../programas/voz/.venv/Scripts/python sons/vozes.py
Saída: public/vozes.wav (48 kHz mono) e public/falas.json (início/fim de cada fala e de cada palavra)."""
import asyncio, json, subprocess, tempfile
from pathlib import Path

import edge_tts
import numpy as np

AQUI = Path(__file__).resolve().parent.parent
SR = 48000
NOMES = {"antonio": "pt-BR-AntonioNeural", "francisca": "pt-BR-FranciscaNeural", "thalita": "pt-BR-ThalitaMultilingualNeural"}


async def sintetizar(texto, voz, rate):
    com = edge_tts.Communicate(texto, NOMES[voz], rate=rate, boundary="WordBoundary")
    mp3, pal = bytearray(), []
    async for p in com.stream():
        if p["type"] == "audio":
            mp3 += p["data"]
        elif p["type"] == "WordBoundary":
            ini = p["offset"] / 1e7
            pal.append({"text": p["text"], "start": ini, "end": ini + p["duration"] / 1e7})
    return bytes(mp3), pal


def decodificar(mp3, afin):
    with tempfile.NamedTemporaryFile(suffix=".mp3", delete=False) as f:
        f.write(mp3)
    filtro = f"aresample={SR}" + (f",rubberband=pitch={afin:.4f}:pitchq=quality:formant=shifted" if abs(afin - 1) > 1e-3 else "")
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", f.name, "-af", filtro, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    Path(f.name).unlink()
    return np.frombuffer(raw, dtype=np.float32).copy()


def aparar(x, limiar=0.004):
    """Tira o silêncio do começo e do fim; devolve o áudio e quantos segundos saíram do começo."""
    idx = np.where(np.abs(x) > limiar)[0]
    if len(idx) == 0:
        return x, 0.0
    a, b = max(0, idx[0] - int(0.02 * SR)), min(len(x), idx[-1] + int(0.06 * SR))
    return x[a:b], a / SR


async def main():
    r = json.loads((AQUI / "roteiro.json").read_text(encoding="utf-8"))
    pista, t, saida = [], 0.25, []
    for i, f in enumerate(r["falas"]):
        v = r["vozes"][f["quem"]]
        vozes = v["edge"] if isinstance(v["edge"], list) else [v["edge"]]
        afins = v["afinacao"] if isinstance(v["afinacao"], list) else [v["afinacao"]]
        camadas, palavras, corte = [], None, 0.0
        for k, (voz, af) in enumerate(zip(vozes, afins)):
            mp3, pal = await sintetizar(f["texto"], voz, v["velocidade"])
            x, c = aparar(decodificar(mp3, af))
            if k:  # galera: vozes levemente defasadas
                x = np.concatenate([np.zeros(int(0.035 * k * SR), np.float32), x])
            camadas.append(x)
            if palavras is None:
                palavras, corte = pal, c
        n = max(len(c) for c in camadas)
        x = sum(np.pad(c, (0, n - len(c))) for c in camadas) / (1 if len(camadas) == 1 else len(camadas) ** 0.6)
        dur = len(x) / SR
        pal = [{"text": p["text"], "start": round(t + max(0, p["start"] - corte), 3), "end": round(t + max(0, p["end"] - corte), 3)} for p in palavras]
        saida.append({"i": i, "quem": f["quem"], "texto": f["texto"], "ini": round(t, 3), "fim": round(t + dur, 3), "palavras": pal})
        pista.append((t, x))
        t += dur + f.get("depois", 0.2)
    total = t + 0.2
    y = np.zeros(int(total * SR) + SR, np.float32)
    for t0, x in pista:
        a = int(t0 * SR)
        y[a:a + len(x)] += x
    y = y[: int(total * SR)]
    y *= 0.89 / max(1e-6, np.abs(y).max())
    pcm = (y * 32767).astype(np.int16).tobytes()
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", str(SR), "-ac", "1", "-i", "-", str(AQUI / "public" / "vozes.wav")], input=pcm, check=True)
    (AQUI / "public" / "falas.json").write_text(json.dumps({"duracao": round(total, 3), "falas": saida}, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"vozes prontas: {total:.1f} s, {len(saida)} falas")
    for s in saida:
        print(f"{s['ini']:6.2f}-{s['fim']:6.2f} {s['quem']:7} {s['texto']}")


asyncio.run(main())
