"""Gera narração em PT-BR com Piper (local, grátis).

Uso:
    voz/.venv/Scripts/python voz/falar.py roteiro.txt saida.wav [--voz faber|cadu|jeff] [--velocidade 1.0] [--pausa 0.45]

O espeak-ng (usado pelo Piper para pronúncia) não abre caminhos com acentos,
como o "Ç" do OneDrive. Por isso os dados dele são copiados uma vez para uma
pasta só com ASCII em %LOCALAPPDATA%.
"""

import argparse
import os
import shutil
import wave
from pathlib import Path

import piper
from piper import PiperVoice, SynthesisConfig

AQUI = Path(__file__).resolve().parent
VOZES = AQUI / "vozes"
ESPEAK_ASCII = Path(os.environ.get("LOCALAPPDATA", "C:/")) / "estudio-video" / "espeak-ng-data"


def preparar_espeak() -> Path:
    if not (ESPEAK_ASCII / "phontab").exists():
        origem = Path(piper.__file__).parent / "espeak-ng-data"
        shutil.copytree(origem, ESPEAK_ASCII, dirs_exist_ok=True)
    return ESPEAK_ASCII


def main() -> None:
    p = argparse.ArgumentParser(description="Narração PT-BR com Piper")
    p.add_argument("roteiro", type=Path, help="arquivo .txt com o texto")
    p.add_argument("saida", type=Path, help="arquivo .wav de saída")
    p.add_argument("--voz", default="faber", choices=["faber", "cadu", "jeff"])
    p.add_argument("--velocidade", type=float, default=1.0, help=">1 mais rápido, <1 mais lento")
    p.add_argument("--pausa", type=float, default=0.45, help="segundos de silêncio entre frases")
    a = p.parse_args()

    voz = PiperVoice.load(VOZES / f"pt_BR-{a.voz}-medium.onnx", espeak_data_dir=preparar_espeak())
    config = SynthesisConfig(length_scale=1.0 / a.velocidade)
    texto = a.roteiro.read_text(encoding="utf-8")

    a.saida.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(a.saida), "wb") as wav:
        primeiro = True
        for trecho in voz.synthesize(texto, syn_config=config):
            if primeiro:
                wav.setframerate(trecho.sample_rate)
                wav.setsampwidth(trecho.sample_width)
                wav.setnchannels(trecho.sample_channels)
                bytes_por_amostra = trecho.sample_width * trecho.sample_channels
                silencio = b"\x00" * int(trecho.sample_rate * a.pausa) * bytes_por_amostra
                wav.writeframes(b"\x00" * int(trecho.sample_rate * a.pausa / 2) * bytes_por_amostra)  # respiro inicial
                primeiro = False
            wav.writeframes(trecho.audio_int16_bytes)
            wav.writeframes(silencio)
    print(f"ok: {a.saida}")


if __name__ == "__main__":
    main()
