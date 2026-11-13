"""Narração com voz neural natural (as vozes do "Ler em voz alta" do Microsoft Edge), igual ao Akylla Shop.

Uso:
    voz/.venv/Scripts/python voz/falar_natural.py NARRACAO.txt SAIDA.wav [--voz antonio|francisca|thalita]
        [--velocidade +8%] [--pausa 0.3]

Gera SAIDA.wav e, ao lado, transcript.json com o tempo exato de cada palavra (formato HyperFrames),
pronto para o legendas/gerar_html.py. Cada linha do arquivo vira uma frase, com --pausa entre elas.
Para dueto, comece a linha com a voz entre colchetes: "[francisca] Bom dia!" / "[antonio] Boa noite!".

Grátis e sem chave, mas é um serviço NÃO oficial da Microsoft: precisa de internet e pode mudar.
Se parar de funcionar, a alternativa local é o voz/falar.py (Piper).
"""

import argparse
import asyncio
import json
import subprocess
import tempfile
import wave
from pathlib import Path

import edge_tts

VOZES = {"antonio": "pt-BR-AntonioNeural", "francisca": "pt-BR-FranciscaNeural", "thalita": "pt-BR-ThalitaMultilingualNeural"}
TAXA = 24000


async def sintetizar(texto: str, voz: str, velocidade: str) -> tuple[bytes, list[dict]]:
    com = edge_tts.Communicate(texto, voz, rate=velocidade, boundary="WordBoundary")
    mp3, palavras = bytearray(), []
    async for parte in com.stream():
        if parte["type"] == "audio":
            mp3 += parte["data"]
        elif parte["type"] == "WordBoundary":
            ini = parte["offset"] / 1e7
            palavras.append({"text": parte["text"], "start": ini, "end": ini + parte["duration"] / 1e7})
    return bytes(mp3), palavras


def mp3_para_pcm(mp3: bytes) -> bytes:
    with tempfile.NamedTemporaryFile(suffix=".mp3", delete=False) as f:
        f.write(mp3)
    try:
        return subprocess.run(
            ["ffmpeg", "-v", "error", "-i", f.name, "-ac", "1", "-ar", str(TAXA), "-f", "s16le", "-"],
            capture_output=True,
            check=True,
        ).stdout
    finally:
        Path(f.name).unlink(missing_ok=True)


async def main() -> None:
    a = argparse.ArgumentParser(description="Voz neural natural (Edge) com tempo por palavra")
    a.add_argument("narracao", type=Path)
    a.add_argument("saida", type=Path)
    a.add_argument("--voz", default="antonio", choices=list(VOZES))
    a.add_argument("--velocidade", default="+8%", help="ex.: +0%%, +8%%, +15%%, -5%%")
    a.add_argument("--pausa", type=float, default=0.3, help="segundos de silêncio entre frases")
    args = a.parse_args()

    silencio = b"\x00\x00" * int(TAXA * args.pausa)
    pcm, todas = bytearray(silencio[: len(silencio) // 4 * 2]), []
    linhas = [l.strip() for l in args.narracao.read_text(encoding="utf-8").splitlines() if l.strip()]
    for linha in linhas:
        # Dueto: uma linha pode começar com [antonio], [francisca] ou [thalita] para trocar a voz só nela.
        voz = args.voz
        if linha.startswith("[") and "]" in linha:
            marca, linha = linha[1 : linha.index("]")].strip().lower(), linha[linha.index("]") + 1 :].strip()
            voz = marca if marca in VOZES else voz
        # O serviço às vezes não devolve áudio numa linha: tenta de novo algumas vezes antes de desistir.
        for tentativa in range(5):
            try:
                mp3, palavras = await sintetizar(linha, VOZES[voz], args.velocidade)
                break
            except edge_tts.exceptions.NoAudioReceived:
                if tentativa == 4:
                    raise
                await asyncio.sleep(2 + 3 * tentativa)
        audio = mp3_para_pcm(mp3)
        # O serviço deixa silêncio antes e depois da frase: corta pelo tempo da 1ª e da última palavra.
        corte_ini = max(0.0, palavras[0]["start"] - 0.05) if palavras else 0.0
        corte_fim = palavras[-1]["end"] + 0.18 if palavras else len(audio) / 2 / TAXA
        audio = audio[int(corte_ini * TAXA) * 2 : int(corte_fim * TAXA) * 2]
        inicio = len(pcm) / 2 / TAXA - corte_ini
        todas += [{**p, "start": round(p["start"] + inicio, 3), "end": round(p["end"] + inicio, 3)} for p in palavras]
        pcm += audio + silencio
        print(f"  ok: {linha}")

    args.saida.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(args.saida), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(TAXA)
        w.writeframes(bytes(pcm))
    transcript = [{"id": f"w{i}", **p} for i, p in enumerate(todas)]
    (args.saida.parent / "transcript.json").write_text(json.dumps(transcript, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"ok: {args.saida} ({len(pcm) / 2 / TAXA:.1f} s, {len(todas)} palavras)")


if __name__ == "__main__":
    asyncio.run(main())
