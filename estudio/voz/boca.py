"""Sincroniza a boca de um boneco HyperFrames com a narração (lip-sync por volume).

Uso:
    python -I voz/boca.py narracao.wav compositions/boneco.html [--offset 0.3] [--fps 20] [--alvo "#bn-boca"] [--modo boca|pulso]

Lê o volume do áudio a cada 1/fps segundo e escreve, entre os marcadores
/*BOCA-INICIO*/ e /*BOCA-FIM*/ do arquivo, tweens de scaleY da boca
(0.12 = fechada, 1 = bem aberta). Usa só a biblioteca padrão + ffmpeg.
"""

import argparse
import math
import re
import struct
import subprocess
from pathlib import Path

TAXA = 16000


def volumes(wav: Path, fps: int) -> list[float]:
    pcm = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", str(wav), "-ac", "1", "-ar", str(TAXA), "-f", "s16le", "-"],
        capture_output=True,
        check=True,
    ).stdout
    amostras = struct.unpack(f"<{len(pcm) // 2}h", pcm[: len(pcm) // 2 * 2])
    passo = TAXA // fps
    rms = []
    for i in range(0, len(amostras), passo):
        bloco = amostras[i : i + passo]
        rms.append(math.sqrt(sum(s * s for s in bloco) / max(1, len(bloco))) / 32768)
    return rms


def main() -> None:
    a = argparse.ArgumentParser(description="Lip-sync por volume para bonecos HyperFrames")
    a.add_argument("audio", type=Path)
    a.add_argument("html", type=Path)
    a.add_argument("--offset", type=float, default=0.0, help="data-start do <audio> no index.html")
    a.add_argument("--fps", type=int, default=20)
    a.add_argument("--alvo", default="#bn-boca")
    a.add_argument(
        "--modo",
        choices=["boca", "pulso"],
        default="boca",
        help="boca: abre/fecha uma boca vetorial; pulso: o personagem (imagem) sobe e cresce levemente ao falar",
    )
    args = a.parse_args()

    rms = volumes(args.audio, args.fps)
    pico = sorted(rms)[int(len(rms) * 0.95)] or 1.0  # ignora picos isolados
    linhas, anterior = [], None
    for i, v in enumerate(rms):
        nivel = min(1.0, v / pico)
        abertura = 0.12 if nivel < 0.12 else round(0.12 + 0.88 * nivel**0.7, 2)
        # Arredonda em degraus para a boca "mastigar" como desenho animado, sem tremer.
        abertura = round(abertura * 5) / 5 or 0.12
        if abertura == anterior:
            continue
        t = args.offset + i / args.fps
        if args.modo == "boca":
            props = f"scaleY: {abertura}"
        else:
            forca = (abertura - 0.12) / 0.88
            props = f"scale: {1 + 0.025 * forca:.4f}, y: {-10 * forca:.1f}"
        linhas.append(f'    tl.to("{args.alvo}", {{ {props}, duration: 0.05, ease: "none" }}, {t:.3f});')
        anterior = abertura
    repouso = "scaleY: 0.12" if args.modo == "boca" else "scale: 1, y: 0"
    linhas.append(f'    tl.to("{args.alvo}", {{ {repouso}, duration: 0.08 }}, {args.offset + len(rms) / args.fps:.3f});')

    texto = args.html.read_text(encoding="utf-8")
    novo, n = re.subn(
        r"/\*BOCA-INICIO\*/.*?/\*BOCA-FIM\*/",
        lambda _: "/*BOCA-INICIO*/\n" + "\n".join(linhas) + "\n    /*BOCA-FIM*/",
        texto,
        flags=re.S,
    )
    if n != 1:
        raise SystemExit("marcadores /*BOCA-INICIO*/ e /*BOCA-FIM*/ não encontrados no html")
    args.html.write_text(novo, encoding="utf-8")
    print(f"ok: {len(linhas)} movimentos de boca -> {args.html}")


if __name__ == "__main__":
    main()
