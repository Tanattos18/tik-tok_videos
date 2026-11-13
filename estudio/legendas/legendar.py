"""Transcreve narração em PT-BR com tempo por palavra (faster-whisper, local, grátis).

Uso:
    legendas/.venv/Scripts/python legendas/legendar.py narracao.wav transcript.json [--roteiro roteiro.txt] [--modelo small]

Gera:
    transcript.json  -> [{"id": "w0", "text": "Olá", "start": 0.0, "end": 0.4}, ...]  (formato HyperFrames)
    transcript.srt   -> legenda comum, para YouTube/Instagram/editores

--roteiro passa o texto original ao Whisper como dica, o que melhora nomes e grafia.
Na primeira execução o modelo é baixado do HuggingFace (small ≈ 480 MB).
"""

import argparse
import json
from pathlib import Path

from faster_whisper import WhisperModel


def tempo_srt(s: float) -> str:
    ms = round(s * 1000)
    h, ms = divmod(ms, 3_600_000)
    m, ms = divmod(ms, 60_000)
    seg, ms = divmod(ms, 1000)
    return f"{h:02}:{m:02}:{seg:02},{ms:03}"


def main() -> None:
    p = argparse.ArgumentParser(description="Legendas palavra a palavra em PT-BR")
    p.add_argument("audio", type=Path)
    p.add_argument("saida", type=Path, help="transcript.json")
    p.add_argument("--roteiro", type=Path, help="texto original da narração (opcional)")
    p.add_argument("--modelo", default="small", help="tiny | base | small | medium | large-v3")
    a = p.parse_args()

    dica = a.roteiro.read_text(encoding="utf-8")[:800] if a.roteiro else None
    modelo = WhisperModel(a.modelo, device="cpu", compute_type="int8")
    segmentos, _ = modelo.transcribe(
        str(a.audio), language="pt", word_timestamps=True, initial_prompt=dica, vad_filter=True
    )

    palavras, blocos = [], []
    for seg in segmentos:
        blocos.append((seg.start, seg.end, seg.text.strip()))
        for w in seg.words or []:
            palavras.append({
                "id": f"w{len(palavras)}",
                "text": w.word.strip(),
                "start": round(w.start, 3),
                "end": round(w.end, 3),
            })

    a.saida.parent.mkdir(parents=True, exist_ok=True)
    a.saida.write_text(json.dumps(palavras, ensure_ascii=False, indent=1), encoding="utf-8")
    srt = "\n".join(
        f"{i}\n{tempo_srt(ini)} --> {tempo_srt(fim)}\n{txt}\n" for i, (ini, fim, txt) in enumerate(blocos, 1)
    )
    a.saida.with_suffix(".srt").write_text(srt, encoding="utf-8")
    print(f"ok: {len(palavras)} palavras -> {a.saida}")


if __name__ == "__main__":
    main()
